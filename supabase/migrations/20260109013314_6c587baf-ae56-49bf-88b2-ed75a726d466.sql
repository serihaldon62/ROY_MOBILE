-- Drop the restrictive "Store owners can view products" policy  
DROP POLICY IF EXISTS "Store owners can view products" ON public.products;

-- Recreate it as PERMISSIVE
CREATE POLICY "Store owners can view products" 
ON public.products 
FOR SELECT 
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM stores 
    WHERE stores.id = products.store_id 
    AND stores.user_id = auth.uid()
  )
);