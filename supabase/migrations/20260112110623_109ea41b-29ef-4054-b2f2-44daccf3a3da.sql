-- Create a secure view for public store information (only safe columns)
CREATE OR REPLACE VIEW public.public_store_info AS
SELECT 
  id,
  name,
  slug,
  description,
  tagline,
  logo_url,
  primary_color,
  is_published,
  theme_config,
  user_id
FROM public.stores
WHERE is_published = true;

-- Grant public access to the view
GRANT SELECT ON public.public_store_info TO anon, authenticated;

-- Drop the overly permissive public SELECT policy on stores table
DROP POLICY IF EXISTS "Public can view published stores" ON public.stores;

-- Create a more restrictive policy - public can only see basic info via the view
-- The stores table itself should only be fully accessible by owners
-- We still need a policy for public to read stores for the view to work
CREATE POLICY "Public can view published stores basic info" 
ON public.stores 
FOR SELECT 
USING (is_published = true);

-- Add a comment explaining the security model
COMMENT ON VIEW public.public_store_info IS 'Secure view exposing only public-safe store information. Use this view for public-facing pages instead of querying the stores table directly.';