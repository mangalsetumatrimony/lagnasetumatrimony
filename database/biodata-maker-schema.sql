-- ==============================================================================
-- MANGAL SETU — FREE MARRIAGE BIODATA MAKER DATABASE SCHEMA
-- Isolated table for private shared biodata links (does NOT touch public.profiles)
-- Storage: Photos are stored in Cloudinary (mangalsetu-biodata/<id>/).
--          Only text data, Cloudinary HTTPS URLs, public_ids, and SHA-256
--          owner_token_hash are stored here.
-- Security: RLS enabled with NO public SELECT/INSERT/UPDATE/DELETE policies.
--           All access goes exclusively through the `biodata-api` Edge Function
--           using the server-side SUPABASE_SERVICE_ROLE_KEY.
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.biodatas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lang SMALLINT NOT NULL DEFAULT 2 CHECK (lang IN (0, 1, 2)),
    data JSONB NOT NULL DEFAULT '{}'::jsonb,
    photos JSONB NOT NULL DEFAULT '{}'::jsonb,
    cloudinary_public_ids TEXT[] NOT NULL DEFAULT '{}',
    owner_token_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable Row-Level Security (zero anonymous access allowed directly)
ALTER TABLE public.biodatas ENABLE ROW LEVEL SECURITY;

-- Optional index for cleanup/analytics by creation time
CREATE INDEX IF NOT EXISTS idx_biodatas_created_at ON public.biodatas (created_at DESC);

-- Explicitly revoke direct access from anon & authenticated roles (Edge Function uses service_role)
REVOKE ALL ON TABLE public.biodatas FROM anon, authenticated;
