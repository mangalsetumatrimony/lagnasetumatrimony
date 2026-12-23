/* App configuration & constants — Mangal Setu Biodata Maker */
window.Bio = window.Bio || {};

window.Bio.CONFIG = {
  /* Backend setup: Secure Supabase Edge Function (Cloudinary for Photos + Supabase for Text).
   * Publish/Unpublish/View all go through EDGE_FUNCTION_URL with SHA-256 ownerToken check.
   */
  SB_URL: '',
  SB_KEY: '',
  EDGE_FUNCTION_URL: 'https://zlxxegebqyatlpiyvggh.supabase.co/functions/v1/biodata-api',
  STORAGE_BUCKET: 'biodata',

  /* Local draft persistence */
  STORAGE_KEY: 'bio2',
  PUBLISH_KEY: 'bio2_pub',
  LANG_KEY: 'bio2_lang',
  IDB_NAME: 'bio_photos_db',
  IDB_STORE: 'photos',

  /* Image compression settings */
  MAX_PHOTO_DIMENSION: 900,
  JPEG_QUALITY: 0.72,

  /* Supported languages (order matches translation strings: en|hi|gu) */
  LANG_CODES: ['en', 'hi', 'gu'],
  LANG_NAMES: ['English', 'हिन्दी', 'ગુજરાતી'],
  DEFAULT_LANG: 2,

  /* Height dropdown options (2 ft 6 in to 7 ft 6 in) */
  HEIGHTS: Array.from({ length: 61 }, (_, i) => `${Math.floor((i + 30) / 12)} ft ${(i + 30) % 12} in`),
};
