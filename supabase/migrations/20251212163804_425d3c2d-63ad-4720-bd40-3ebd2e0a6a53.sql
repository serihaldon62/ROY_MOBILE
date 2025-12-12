-- Add Salesforce integration fields to user_settings
ALTER TABLE public.user_settings 
ADD COLUMN IF NOT EXISTS salesforce_client_id text,
ADD COLUMN IF NOT EXISTS salesforce_client_secret text,
ADD COLUMN IF NOT EXISTS salesforce_refresh_token text,
ADD COLUMN IF NOT EXISTS salesforce_instance_url text,
ADD COLUMN IF NOT EXISTS salesforce_connected boolean DEFAULT false;