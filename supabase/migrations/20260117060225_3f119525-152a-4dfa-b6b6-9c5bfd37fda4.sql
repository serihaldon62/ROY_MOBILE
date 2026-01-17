-- Add runway_api_key column to user_settings table
ALTER TABLE public.user_settings 
ADD COLUMN IF NOT EXISTS runway_api_key TEXT;