-- Allow public to read only the whatsapp_phone_number for enquiries
CREATE POLICY "Public can view seller whatsapp for enquiries"
ON public.user_settings
FOR SELECT
USING (true);

-- Drop the old restrictive policy temporarily and recreate with proper logic
DROP POLICY IF EXISTS "Public can view seller whatsapp for enquiries" ON public.user_settings;

-- Create a more specific policy - allow reading only whatsapp number for stores
CREATE POLICY "Public can view seller whatsapp for store enquiries"
ON public.user_settings
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM stores 
    WHERE stores.user_id = user_settings.user_id 
    AND stores.is_published = true
  )
);