# Production Launch & Google AdSense Guide

This guide explains how to take **Marriage Biodata Maker** live for many users with proper storage, security, live links, and Google AdSense readiness.

## 1. Hosting & Live Domain
1. Buy a clean custom domain (required for Google AdSense approval — e.g. `yourbiodata.in`).
2. Deploy this static site on **Cloudflare Pages**, **Netlify**, or **Vercel** (free tier, global CDN, automatic HTTPS).
3. Connect your custom domain and force HTTPS.

## 2. Scalable Data Storage (Supabase)
Right now, `js/services/api.js` stores each biodata as a single `{id}.json` file in Supabase Storage — that works great for early testing and small launches.

When **many users** start publishing, upgrade to this production architecture:
- **Database table (`biodatas`):** store structured text fields, `id`, `slug` (for clean short links like `?id=amit-patel`), `lang`, `created_at`, `is_published`, and an **`owner_token_hash`** (secret edit/unpublish token kept on the creator's device or via email OTP login).
- **Storage bucket (`biodata-photos`):** upload images as separate `.jpg`/`.webp` files instead of base64 inside JSON. That keeps pages super fast, saves bandwidth, and enables CDN caching.
- **Security (CRITICAL before public launch):** Never allow an anonymous public `DELETE` policy on the whole Storage bucket — otherwise anyone could guess/read a URL and delete another user's biodata. Route **Publish**, **Update**, and **Unpublish** through a **Supabase Edge Function** that verifies the user's `owner_token` (or Supabase Auth session).
- **Privacy for AdSense:** Keep ads **OFF** on individual user biodata share pages (`?id=...`) if you want them to look clean and respectful for families — place ads mainly on the Landing page and Guide page!

## 3. Before Applying to Google AdSense
- Replace `contact@yourdomain.com` in [`about.html`](about.html) with your real support email.
- Configure `SB_URL`, `SB_KEY`, and `STORAGE_BUCKET` in [`js/config.js`](js/config.js).
- Submit your site to **Google Search Console** with a `sitemap.xml` listing:
  - `/` (`index.html`)
  - `/guide.html`
  - `/about.html`
  - `/privacy.html`
  - `/terms.html`
- Make sure your site is live on your custom domain for a few weeks and has real organic traffic before applying.
- Optional content boost: add 3–5 genuinely useful original articles (e.g., *Gujarati Marriage Biodata Format Guide*, *Best Photo Tips for Biodata*, *What to Write in Family Details*, *Common Mistakes to Avoid*) so AdSense sees deep, helpful content instead of just a tool.
- After approval, add your real `ads.txt` file at the root and paste your Google AdSense script tag in `<head>` (do not add fake/placeholder ad units before approval).
