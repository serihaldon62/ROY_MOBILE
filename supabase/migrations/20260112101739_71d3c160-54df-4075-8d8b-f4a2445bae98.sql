-- Drop the overly permissive public SELECT policy that exposes ALL fields
DROP POLICY IF EXISTS "Public can view seller whatsapp for store enquiries" ON public.user_settings;

-- Create a security definer function that ONLY returns the whatsapp_phone_number
-- This function safely exposes ONLY the phone number, not API keys or other secrets
CREATE OR REPLACE FUNCTION public.get_seller_whatsapp(seller_user_id uuid)
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT us.whatsapp_phone_number
  FROM public.user_settings us
  INNER JOIN public.stores s ON s.user_id = us.user_id
  WHERE us.user_id = seller_user_id
    AND s.is_published = true
  LIMIT 1;
$$;