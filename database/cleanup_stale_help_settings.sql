-- ==============================================================================
-- MANGAL SETU — CLEAR STALE CACHED FAQS & GUIDE STEPS IN APP_SETTINGS
-- Run this in Supabase SQL Editor if your live Help / Guide screens still display
-- old FAQs or Guide steps (e.g. Father's Mobile, Education, Biodata) from before.
-- ==============================================================================

DELETE FROM public.app_settings
WHERE key IN ('faqs', 'guide_steps');

-- Verify remaining keys in app_settings
SELECT key, updated_at FROM public.app_settings ORDER BY key;
