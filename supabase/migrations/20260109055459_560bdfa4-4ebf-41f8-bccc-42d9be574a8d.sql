-- Add SMTP configuration fields to user_settings
ALTER TABLE public.user_settings 
ADD COLUMN IF NOT EXISTS smtp_host text,
ADD COLUMN IF NOT EXISTS smtp_port integer DEFAULT 587,
ADD COLUMN IF NOT EXISTS smtp_username text,
ADD COLUMN IF NOT EXISTS smtp_password text,
ADD COLUMN IF NOT EXISTS smtp_from_email text,
ADD COLUMN IF NOT EXISTS smtp_from_name text,
ADD COLUMN IF NOT EXISTS smtp_enabled boolean DEFAULT false;