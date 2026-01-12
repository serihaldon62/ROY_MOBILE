-- Fix the security definer view issue by setting it to use invoker's security context
ALTER VIEW public.public_store_info SET (security_invoker = on);

-- Verify the view is properly configured
COMMENT ON VIEW public.public_store_info IS 'Secure view exposing only public-safe store information (security_invoker enabled). Use this view for public-facing pages instead of querying the stores table directly.';