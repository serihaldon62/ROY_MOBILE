-- Drop the current policy
DROP POLICY IF EXISTS "Public can view active products" ON public.products;

-- Create a PERMISSIVE policy for public product viewing
CREATE POLICY "Public can view active products" 
ON public.products 
FOR SELECT 
TO anon, authenticated
USING (
  is_active = true 
  AND EXISTS (
    SELECT 1 FROM stores 
    WHERE stores.id = products.store_id 
    AND stores.is_published = true
  )
);