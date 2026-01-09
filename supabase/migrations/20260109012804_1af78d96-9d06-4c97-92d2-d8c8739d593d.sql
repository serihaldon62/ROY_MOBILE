-- Drop the restrictive policies that are causing issues
DROP POLICY IF EXISTS "Anyone can view products in preview mode" ON public.products;
DROP POLICY IF EXISTS "Public can view active products in published stores" ON public.products;

-- Create a single PERMISSIVE policy for public product viewing
CREATE POLICY "Public can view active products" 
ON public.products 
FOR SELECT 
TO public
USING (
  is_active = true 
  AND EXISTS (
    SELECT 1 FROM stores 
    WHERE stores.id = products.store_id 
    AND stores.is_published = true
  )
);