-- Add social connections columns to stores table
ALTER TABLE public.stores 
ADD COLUMN IF NOT EXISTS whatsapp_community_link text,
ADD COLUMN IF NOT EXISTS instagram_handle text,
ADD COLUMN IF NOT EXISTS facebook_page_id text,
ADD COLUMN IF NOT EXISTS webhook_url text,
ADD COLUMN IF NOT EXISTS ai_generated_description text,
ADD COLUMN IF NOT EXISTS social_connections_configured boolean DEFAULT false;

-- Add AI-generated content tracking
ALTER TABLE public.stores
ADD COLUMN IF NOT EXISTS ai_setup_completed boolean DEFAULT false;