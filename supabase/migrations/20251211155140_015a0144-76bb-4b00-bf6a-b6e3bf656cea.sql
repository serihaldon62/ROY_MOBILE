-- Add custom domain support to stores table
ALTER TABLE public.stores 
ADD COLUMN IF NOT EXISTS custom_domain text,
ADD COLUMN IF NOT EXISTS domain_verified boolean DEFAULT false;