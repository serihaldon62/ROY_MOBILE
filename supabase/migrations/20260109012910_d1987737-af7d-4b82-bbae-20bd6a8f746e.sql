-- Drop the restrictive policy for public store viewing
DROP POLICY IF EXISTS "Public can view published stores" ON public.stores;

-- Create a PERMISSIVE policy for public store viewing (default is PERMISSIVE when not specified as RESTRICTIVE)
CREATE POLICY "Public can view published stores" 
ON public.stores 
FOR SELECT 
TO anon, authenticated
USING (is_published = true);