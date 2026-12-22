-- Add private date-of-birth storage to the existing owner-scoped account profile.
-- Existing profiles remain NULL until their owners complete the updated profile flow.
ALTER TABLE public.dfm_account_profiles
  ADD COLUMN date_of_birth date;

ALTER TABLE public.dfm_account_profiles
  ADD CONSTRAINT dfm_account_profiles_date_of_birth_valid
  CHECK (date_of_birth IS NULL OR date_of_birth >= DATE '1900-01-01');

COMMENT ON COLUMN public.dfm_account_profiles.date_of_birth
  IS 'Private account-holder date of birth; protected by the table existing owner-scoped RLS policies.';
