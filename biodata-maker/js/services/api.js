/* Remote persistence service (Mangal Setu Biodata Maker)
 * Option 1: Cloudinary (Photos) + Supabase PostgreSQL (Text) via secure `biodata-api` Edge Function.
 *
 * SECURITY:
 * - Share links always point to ad-free, noindex view.html?id=<uuid> (NEVER index.html).
 * - Unpublish/DELETE requires a secret ownerToken validated via SHA-256 on the server.
 * - Direct anonymous database or Storage bucket writes/deletes are strictly disabled.
 */
window.Bio = window.Bio || {};

function generateOwnerToken() {
  const bytes = new Uint8Array(32);
  if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
    window.crypto.getRandomValues(bytes);
    return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
  }
  return crypto.randomUUID().replace(/-/g, '') + crypto.randomUUID().replace(/-/g, '');
}

function buildShareUrl(id) {
  const basePath = location.pathname.replace(/[^/]*$/, '');
  return `${location.origin}${basePath}view.html?id=${encodeURIComponent(id)}`;
}

function isSafePhotoSrc(src) {
  const val = String(src || '').trim();
  return (
    val.startsWith('https://res.cloudinary.com/') ||
    /^data:image\/(jpeg|jpg|png|webp);base64,/i.test(val)
  );
}

window.Bio.api = {
  isConfigured() {
    const { EDGE_FUNCTION_URL } = window.Bio.CONFIG;
    return Boolean(EDGE_FUNCTION_URL && /^https?:\/\//.test(EDGE_FUNCTION_URL));
  },

  async publish({ lang, data, photos }) {
    const { EDGE_FUNCTION_URL } = window.Bio.CONFIG;
    if (!this.isConfigured()) {
      throw new Error('SECURE_BACKEND_REQUIRED');
    }

    const ownerToken = generateOwnerToken();
    const res = await fetch(EDGE_FUNCTION_URL.replace(/\/$/, ''), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        action: 'publish',
        L: lang,
        data,
        photos,
        ownerToken,
      }),
    });

    if (!res.ok) {
      let msg = 'PUBLISH_FAILED';
      try {
        const errJson = await res.json();
        if (errJson && errJson.error) msg = errJson.error;
      } catch {}
      throw new Error(msg);
    }

    const json = await res.json();
    const id = String(json.id || '');
    if (!/^[\w-]{36}$/.test(id)) throw new Error('INVALID_ID');

    return {
      id,
      ownerToken,
      url: buildShareUrl(id),
    };
  },

  async unpublish(id, ownerToken) {
    const { EDGE_FUNCTION_URL } = window.Bio.CONFIG;
    if (!this.isConfigured()) {
      throw new Error('SECURE_BACKEND_REQUIRED');
    }
    if (!/^[\w-]{36}$/.test(String(id || ''))) {
      throw new Error('INVALID_ID');
    }
    if (!ownerToken || String(ownerToken).length < 16) {
      throw new Error('MISSING_OWNER_TOKEN');
    }

    const res = await fetch(EDGE_FUNCTION_URL.replace(/\/$/, ''), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        action: 'unpublish',
        id,
        ownerToken,
      }),
    });

    if (!res.ok && res.status !== 404) {
      throw new Error('UNPUBLISH_FAILED');
    }
    return true;
  },

  async fetchById(id) {
    if (!/^[\w-]{36}$/.test(String(id || ''))) {
      throw new Error('INVALID_ID');
    }
    if (!this.isConfigured()) {
      throw new Error('NOT_CONFIGURED');
    }

    const { EDGE_FUNCTION_URL } = window.Bio.CONFIG;
    const res = await fetch(`${EDGE_FUNCTION_URL.replace(/\/$/, '')}?id=${encodeURIComponent(id)}`, {
      cache: 'no-store',
    });
    if (!res.ok) throw new Error('NOT_FOUND');

    const json = await res.json();
    const safeLang = [0, 1, 2].includes(json.L) ? json.L : 0;
    const safePhotos = Object.fromEntries(
      Object.entries(json.photos || {}).filter(([, src]) => isSafePhotoSrc(src))
    );

    return {
      lang: safeLang,
      data: json.data || {},
      photos: safePhotos,
    };
  },
};
