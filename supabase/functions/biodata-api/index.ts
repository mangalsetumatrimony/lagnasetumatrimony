// @ts-nocheck
// ==============================================================================
// MANGAL SETU — SUPABASE EDGE FUNCTION: BIODATA API (Cloudinary + Supabase)
// Location: supabase/functions/biodata-api/index.ts
// Runtime: Deno / TypeScript (Supabase Edge Functions)
//
// Endpoints:
//   GET  /biodata-api?id=<uuid>          (or /biodata-api/get?id=<uuid>)
//   POST /biodata-api  { action: "publish",   L, data, photos, ownerToken }
//   POST /biodata-api  { action: "unpublish", id, ownerToken }
//   (Also supports POST /biodata-api/publish and POST /biodata-api/unpublish)
//
// Required Secrets (already configured in your Supabase Dashboard):
//   - CLOUDINARY_CLOUD_NAME
//   - CLOUDINARY_API_KEY
//   - CLOUDINARY_API_SECRET
// Auto-provided by Supabase:
//   - SUPABASE_URL
//   - SUPABASE_SERVICE_ROLE_KEY
//
// IMPORTANT: Deploy with JWT verification OFF (--no-verify-jwt) so public
//            biodata creators and relatives can publish/view without login.
//            Security is enforced via SHA-256 owner_token_hash verification.
// ==============================================================================

declare const Deno: any;

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SAFE_PHOTO_KEY_REGEX = /^[a-zA-Z0-9_-]{1,40}$/;
const ALLOWED_DATA_URL_PREFIX = /^data:image\/(jpeg|jpg|png|webp);base64,/i;
const MAX_PHOTOS = 16;
const MAX_PHOTO_DATA_URL_LEN = 3_500_000; // ~2.5 MB decoded JPEG
const MAX_DATA_JSON_LEN = 50_000;
const DEFAULT_ADMIN_HASH = "bc78e58d55cde1346e68f8e5fe588dedf62fa457aa646a500a53347faff6ee24";
const ADMIN_SESSION_SALT = "ls_sec_salt_2026";

async function verifyAdminToken(supabase: any, incomingToken: string): Promise<boolean> {
  const token = String(incomingToken || "").trim().toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(token)) return false;

  let email = "admin@mangalsetu.in";
  let passHash = DEFAULT_ADMIN_HASH;

  try {
    const { data: row } = await supabase
      .from("app_settings")
      .select("value")
      .eq("key", "admin_credentials")
      .maybeSingle();

    if (row && row.value && typeof row.value === "object") {
      if (row.value.email) email = String(row.value.email).trim();
      if (row.value.passHash) passHash = String(row.value.passHash).trim();
    }
  } catch (err) {
    console.warn("[biodata-api] admin_credentials read note:", err);
  }

  const expected = await shaHex(
    "SHA-256",
    `${email.toLowerCase()}::${passHash}::${ADMIN_SESSION_SALT}`,
  );
  return timingSafeEqual(token, expected.toLowerCase());
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

function jsonResponse(body: unknown, status = 200, extraHeaders: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
      "Cache-Control": "no-store, no-cache, must-revalidate",
      ...extraHeaders,
    },
  });
}

async function shaHex(algorithm: "SHA-1" | "SHA-256", input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest(algorithm, bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function uploadToCloudinary(
  dataUrl: string,
  folder: string,
  publicIdName: string,
  cloudName: string,
  apiKey: string,
  apiSecret: string,
  uploadPreset: string,
): Promise<{ secureUrl: string; publicId: string }> {
  // Primary: unsigned upload preset (same preset Mangal Setu uses — works even if API key has destroy-only scope)
  if (uploadPreset) {
    const presetForm = new FormData();
    presetForm.append("file", dataUrl);
    presetForm.append("upload_preset", uploadPreset);
    presetForm.append("folder", folder);

    const presetRes = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
      method: "POST",
      body: presetForm,
    });
    const presetJson = await presetRes.json();
    if (presetRes.ok && presetJson.secure_url && presetJson.public_id) {
      return {
        secureUrl: String(presetJson.secure_url),
        publicId: String(presetJson.public_id),
      };
    }
    console.warn("[biodata-api] Upload preset failed, trying signed upload:", presetJson?.error?.message || presetRes.status);
  }

  // Fallback: signed upload using API key + secret
  const timestamp = Math.floor(Date.now() / 1000);
  const toSign = `folder=${folder}&public_id=${publicIdName}&timestamp=${timestamp}${apiSecret}`;
  const signature = await shaHex("SHA-1", toSign);

  const formData = new FormData();
  formData.append("file", dataUrl);
  formData.append("folder", folder);
  formData.append("public_id", publicIdName);
  formData.append("api_key", apiKey);
  formData.append("timestamp", String(timestamp));
  formData.append("signature", signature);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: "POST",
    body: formData,
  });
  const json = await res.json();
  if (!res.ok || !json.secure_url || !json.public_id) {
    throw new Error(json?.error?.message || "Cloudinary upload failed");
  }
  return {
    secureUrl: String(json.secure_url),
    publicId: String(json.public_id),
  };
}

async function destroyCloudinaryImages(
  publicIds: string[],
  cloudName: string,
  apiKey: string,
  apiSecret: string,
): Promise<void> {
  if (!publicIds.length || !apiKey || !apiSecret) return;
  for (const pid of publicIds) {
    if (!pid || typeof pid !== "string") continue;
    try {
      const timestamp = Math.floor(Date.now() / 1000);
      const toSign = `public_id=${pid}&timestamp=${timestamp}${apiSecret}`;
      const signature = await shaHex("SHA-1", toSign);

      const formData = new FormData();
      formData.append("public_id", pid);
      formData.append("api_key", apiKey);
      formData.append("timestamp", String(timestamp));
      formData.append("signature", signature);

      const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`, {
        method: "POST",
        body: formData,
      });
      const json = await res.json().catch(() => ({}));
      console.info("[biodata-api] Cloudinary destroy:", pid, res.status, json);
    } catch (err) {
      console.warn("[biodata-api] Cloudinary destroy warning:", pid, err);
    }
  }
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  const cloudName = Deno.env.get("CLOUDINARY_CLOUD_NAME") || "yohel4bd";
  const apiKey = Deno.env.get("CLOUDINARY_API_KEY") || "756338361798223";
  const apiSecret = Deno.env.get("CLOUDINARY_API_SECRET") || "";
  const uploadPreset = Deno.env.get("CLOUDINARY_UPLOAD_PRESET") || "mangal_setu_profiles";

  if (!supabaseUrl || !serviceRoleKey) {
    return jsonResponse({ error: "Supabase service credentials missing" }, 500);
  }
  if (!apiKey || !apiSecret) {
    return jsonResponse({ error: "Cloudinary API Secret not configured in Supabase Secrets" }, 500);
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const url = new URL(req.url);
  const path = url.pathname.replace(/\/+$/, "");

  try {
    // ── GET: Fetch single biodata for ad-free view.html ────────────────────
    if (req.method === "GET") {
      const id = String(url.searchParams.get("id") || "").trim();
      if (!UUID_REGEX.test(id)) {
        return jsonResponse({ error: "Invalid biodata ID" }, 400);
      }

      const { data: row, error } = await supabase
        .from("biodatas")
        .select("lang, data, photos")
        .eq("id", id)
        .maybeSingle();

      if (error) {
        console.error("[biodata-api] GET error:", error);
        return jsonResponse({ error: "Database error" }, 500);
      }
      if (!row) {
        return jsonResponse({ error: "Biodata not found" }, 404);
      }

      return jsonResponse({
        L: row.lang,
        data: row.data || {},
        photos: row.photos || {},
      });
    }

    // ── POST: Publish or Unpublish ─────────────────────────────────────────
    if (req.method !== "POST") {
      return jsonResponse({ error: "Method not allowed" }, 405);
    }

    const body = await req.json();
    let action = String(body?.action || "").toLowerCase();
    if (!action) {
      if (path.endsWith("/publish")) action = "publish";
      else if (path.endsWith("/unpublish")) action = "unpublish";
    }

    // ── ACTION: PUBLISH ────────────────────────────────────────────────────
    if (action === "publish") {
      const lang = [0, 1, 2].includes(Number(body?.L)) ? Number(body.L) : 2;
      const ownerToken = String(body?.ownerToken || "").trim();
      const rawData = body?.data && typeof body.data === "object" && !Array.isArray(body.data) ? body.data : {};
      const rawPhotos = body?.photos && typeof body.photos === "object" && !Array.isArray(body.photos) ? body.photos : {};

      if (ownerToken.length < 16 || ownerToken.length > 200) {
        return jsonResponse({ error: "Invalid ownerToken" }, 400);
      }

      const serializedData = JSON.stringify(rawData);
      if (serializedData.length > MAX_DATA_JSON_LEN) {
        return jsonResponse({ error: "Biodata text payload too large" }, 400);
      }

      const photoEntries = Object.entries(rawPhotos).filter(([k, v]) =>
        SAFE_PHOTO_KEY_REGEX.test(k) &&
        typeof v === "string" &&
        ALLOWED_DATA_URL_PREFIX.test(v) &&
        v.length <= MAX_PHOTO_DATA_URL_LEN
      );

      if (photoEntries.length > MAX_PHOTOS) {
        return jsonResponse({ error: `Maximum ${MAX_PHOTOS} photos allowed` }, 400);
      }

      const id = crypto.randomUUID();
      const ownerTokenHash = await shaHex("SHA-256", ownerToken);
      const folder = `mangalsetu-biodata/${id}`;
      const uploadedPhotos: Record<string, string> = {};
      const uploadedPublicIds: string[] = [];

      try {
        // Upload all valid photos to Cloudinary in parallel (isolated folder per biodata)
        const results = await Promise.all(
          photoEntries.map(async ([key, dataUrl]) => {
            const uploaded = await uploadToCloudinary(
              dataUrl as string,
              folder,
              key,
              cloudName,
              apiKey,
              apiSecret,
              uploadPreset,
            );
            return { key, ...uploaded };
          })
        );

        for (const r of results) {
          uploadedPhotos[r.key] = r.secureUrl;
          uploadedPublicIds.push(r.publicId);
        }

        const { error: insertError } = await supabase
          .from("biodatas")
          .insert({
            id,
            lang,
            data: rawData,
            photos: uploadedPhotos,
            cloudinary_public_ids: uploadedPublicIds,
            owner_token_hash: ownerTokenHash,
          });

        if (insertError) {
          throw insertError;
        }

        return jsonResponse({ id }, 201);
      } catch (err: any) {
        // Roll back any Cloudinary uploads if publish fails midway
        if (uploadedPublicIds.length > 0) {
          await destroyCloudinaryImages(uploadedPublicIds, cloudName, apiKey, apiSecret);
        }
        console.error("[biodata-api] PUBLISH error:", err);
        return jsonResponse({ error: err?.message || "Publish failed" }, 500);
      }
    }

    // ── ACTION: UNPUBLISH (Verified Owner Only + Zero-Trace Cloudinary Wipe) ─
    if (action === "unpublish") {
      const id = String(body?.id || "").trim();
      const ownerToken = String(body?.ownerToken || "").trim();

      if (!UUID_REGEX.test(id)) {
        return jsonResponse({ error: "Invalid biodata ID" }, 400);
      }
      if (ownerToken.length < 16 || ownerToken.length > 200) {
        return jsonResponse({ error: "Missing or invalid ownerToken" }, 400);
      }

      const { data: row, error: fetchErr } = await supabase
        .from("biodatas")
        .select("id, owner_token_hash, cloudinary_public_ids")
        .eq("id", id)
        .maybeSingle();

      if (fetchErr) {
        console.error("[biodata-api] UNPUBLISH fetch error:", fetchErr);
        return jsonResponse({ error: "Database error" }, 500);
      }
      if (!row) {
        return jsonResponse({ success: true, alreadyDeleted: true }, 200);
      }

      const incomingHash = await shaHex("SHA-256", ownerToken);
      if (!timingSafeEqual(incomingHash, String(row.owner_token_hash || ""))) {
        return jsonResponse({ error: "Unauthorized: invalid owner token" }, 403);
      }

      const publicIds: string[] = Array.isArray(row.cloudinary_public_ids)
        ? row.cloudinary_public_ids
        : [];

      // 1. Permanently wipe all photos from Cloudinary
      await destroyCloudinaryImages(publicIds, cloudName, apiKey, apiSecret);

      // 2. Permanently delete row from Supabase
      const { error: delErr } = await supabase
        .from("biodatas")
        .delete()
        .eq("id", id);

      if (delErr) {
        console.error("[biodata-api] UNPUBLISH delete error:", delErr);
        return jsonResponse({ error: "Failed deleting record" }, 500);
      }

      return jsonResponse({ success: true, deletedPhotos: publicIds.length }, 200);
    }

    // ── ACTION: ADMIN LIST (Protected by Admin Session Token) ──────────────
    if (action === "admin_list") {
      const ok = await verifyAdminToken(supabase, String(body?.adminToken || ""));
      if (!ok) {
        return jsonResponse({ error: "Unauthorized admin access" }, 403);
      }

      const { data: rows, error: listErr } = await supabase
        .from("biodatas")
        .select("id, lang, data, photos, cloudinary_public_ids, created_at")
        .order("created_at", { ascending: false })
        .limit(500);

      if (listErr) {
        console.error("[biodata-api] ADMIN_LIST error:", listErr);
        return jsonResponse({ error: "Failed loading biodatas" }, 500);
      }

      const now = new Date();
      const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
      const startWeek = startToday - 6 * 24 * 60 * 60 * 1000;

      let todayCount = 0;
      let weekCount = 0;
      let totalPhotos = 0;

      const items = (rows || []).map((r: any) => {
        const ts = r.created_at ? new Date(r.created_at).getTime() : 0;
        if (ts >= startToday) todayCount++;
        if (ts >= startWeek) weekCount++;
        const photoObj = r.photos && typeof r.photos === "object" ? r.photos : {};
        const photoCount = Object.values(photoObj).filter(Boolean).length;
        totalPhotos += photoCount;
        const d = r.data && typeof r.data === "object" ? r.data : {};
        const thumb = photoObj.me1 || photoObj.me2 || Object.values(photoObj).find(Boolean) || "";
        return {
          id: r.id,
          lang: r.lang,
          name: d.name || "",
          caste: d.caste || "",
          native: d.native || "",
          job: d.job || "",
          mobile: d.mobile || "",
          person: d.person || "",
          address: d.address || "",
          dob: d.dob || "",
          edu: d.edu || "",
          photoCount,
          thumb,
          photos: photoObj,
          data: d,
          created_at: r.created_at,
        };
      });

      return jsonResponse({
        total: items.length,
        todayCount,
        weekCount,
        totalPhotos,
        items,
      });
    }

    // ── ACTION: ADMIN DELETE (Protected + Zero-Trace Cloudinary Wipe) ──────
    if (action === "admin_delete") {
      const ok = await verifyAdminToken(supabase, String(body?.adminToken || ""));
      if (!ok) {
        return jsonResponse({ error: "Unauthorized admin access" }, 403);
      }

      const id = String(body?.id || "").trim();
      if (!UUID_REGEX.test(id)) {
        return jsonResponse({ error: "Invalid biodata ID" }, 400);
      }

      const { data: row, error: fetchErr } = await supabase
        .from("biodatas")
        .select("id, cloudinary_public_ids")
        .eq("id", id)
        .maybeSingle();

      if (fetchErr) {
        console.error("[biodata-api] ADMIN_DELETE fetch error:", fetchErr);
        return jsonResponse({ error: "Database error" }, 500);
      }
      if (!row) {
        return jsonResponse({ success: true, alreadyDeleted: true }, 200);
      }

      const publicIds: string[] = Array.isArray(row.cloudinary_public_ids)
        ? row.cloudinary_public_ids
        : [];
      await destroyCloudinaryImages(publicIds, cloudName, apiKey, apiSecret);

      const { error: delErr } = await supabase
        .from("biodatas")
        .delete()
        .eq("id", id);

      if (delErr) {
        console.error("[biodata-api] ADMIN_DELETE error:", delErr);
        return jsonResponse({ error: "Failed deleting record" }, 500);
      }

      return jsonResponse({ success: true, deletedPhotos: publicIds.length }, 200);
    }

    return jsonResponse({ error: "Unknown action" }, 400);
  } catch (err: any) {
    console.error("[biodata-api] Unhandled error:", err);
    return jsonResponse({ error: err?.message || "Internal server error" }, 500);
  }
});
