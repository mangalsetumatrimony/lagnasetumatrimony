-- ==============================================================================
-- MANGAL SETU — PROFILE SIMPLIFICATION & EXISTING DATA CLEANUP MIGRATION
-- Run this once in Supabase SQL Editor (https://supabase.com/dashboard -> SQL Editor)
--
-- What this script does:
--   1. Drops legacy dependent view (community_profiles) & RPC (get_authorized_contact)
--   2. Drops removed columns from public.profiles and public.users
--      (mobile, own_mobile, father_*, mother_*, sister, brother, height, weight,
--       education, occupation, occ, income, hobbies, address, full_address)
--   3. Cleans ALL existing user profiles in public.profiles (strips removed keys
--      from raw_data JSONB so only kept fields remain)
--   4. Recreates public.community_profiles view with security_invoker = true
--      containing only kept safe fields
--   5. Reloads PostgREST schema cache (NOTIFY pgrst, 'reload schema')
--
-- Kept profile fields:
--   community/caste, photos (up to 3), gender, name, dob/age, physical, marital,
--   village (city), taluka, district, email (Google Auth), and pass/status metadata.
-- ==============================================================================

BEGIN;

-- 1. Drop legacy view & RPC that depended on removed columns
DROP VIEW IF EXISTS public.community_profiles CASCADE;
DROP FUNCTION IF EXISTS public.get_authorized_contact(BIGINT, TEXT);
DROP FUNCTION IF EXISTS public.get_authorized_contact;

-- 2. Drop removed columns from public.users
ALTER TABLE public.users
    DROP COLUMN IF EXISTS mobile;

-- 3. Drop removed columns from public.profiles
ALTER TABLE public.profiles
    DROP COLUMN IF EXISTS height,
    DROP COLUMN IF EXISTS weight,
    DROP COLUMN IF EXISTS education,
    DROP COLUMN IF EXISTS occupation,
    DROP COLUMN IF EXISTS occ,
    DROP COLUMN IF EXISTS income,
    DROP COLUMN IF EXISTS hobbies,
    DROP COLUMN IF EXISTS father,
    DROP COLUMN IF EXISTS father_name,
    DROP COLUMN IF EXISTS father_occ,
    DROP COLUMN IF EXISTS father_mobile,
    DROP COLUMN IF EXISTS father_whatsapp,
    DROP COLUMN IF EXISTS mother,
    DROP COLUMN IF EXISTS mother_name,
    DROP COLUMN IF EXISTS mother_occ,
    DROP COLUMN IF EXISTS sister,
    DROP COLUMN IF EXISTS brother,
    DROP COLUMN IF EXISTS address,
    DROP COLUMN IF EXISTS full_address,
    DROP COLUMN IF EXISTS mobile,
    DROP COLUMN IF EXISTS own_mobile;

-- 4. Clean ALL currently existing user profiles inside public.profiles.raw_data JSONB
UPDATE public.profiles
SET raw_data = (
    COALESCE(raw_data, '{}'::jsonb)
        - 'height'
        - 'weight'
        - 'education'
        - 'occupation'
        - 'occ'
        - 'income'
        - 'hobbies'
        - 'father'
        - 'fatherName'
        - 'father_name'
        - 'fatherOcc'
        - 'father_occ'
        - 'fatherMobile'
        - 'rawFatherMobile'
        - 'father_mobile'
        - 'fatherWhatsapp'
        - 'father_whatsapp'
        - 'mother'
        - 'motherName'
        - 'mother_name'
        - 'motherOcc'
        - 'mother_occ'
        - 'sister'
        - 'brother'
        - 'address'
        - 'fullAddress'
        - 'full_address'
        - 'mobile'
        - 'ownMobile'
        - 'rawOwnMobile'
        - 'own_mobile'
        - 'profileCreatedBy'
        - 'profile_created_by'
        - 'familyDetailsEnabled'
        - 'family_details_enabled'
),
updated_at = NOW();

-- 5. Recreate public.community_profiles view with ONLY kept safe columns (Security Invoker)
CREATE OR REPLACE VIEW public.community_profiles WITH (security_invoker = true) AS
SELECT
    p.id,
    p.user_id,
    p.gender,
    p.name,
    p.age,
    p.dob,
    p.marital,
    p.physical,
    p.community,
    p.village,
    p.taluka,
    p.district,
    p.img,
    p.avatar_url,
    p.photos,
    p.verify_status,
    p.account_status,
    p.payment_status,
    p.visible,
    p.featured,
    p.created_at,
    p.updated_at,
    CASE
        WHEN p.email IS NOT NULL AND POSITION('@' IN p.email) > 2 THEN
            SUBSTRING(TRIM(p.email), 1, 2) || '•••••@' || SPLIT_PART(TRIM(p.email), '@', 2)
        ELSE '••••••@gmail.com'
    END AS email
FROM public.profiles p
WHERE COALESCE(p.account_status, 'active') NOT IN ('deleted', 'suspended')
  AND COALESCE(p.visible, true) = true
  AND COALESCE(p.verify_status, 'approved') <> 'rejected';

GRANT SELECT ON public.community_profiles TO anon, authenticated, service_role;

COMMIT;

-- 6. Refresh Supabase PostgREST API schema cache
NOTIFY pgrst, 'reload schema';

-- Verification query: check remaining columns & count of existing profiles
SELECT
    COUNT(*) AS total_profiles,
    COUNT(*) FILTER (WHERE raw_data ? 'mobile' OR raw_data ? 'education' OR raw_data ? 'fatherMobile') AS remaining_stale_profiles
FROM public.profiles;
