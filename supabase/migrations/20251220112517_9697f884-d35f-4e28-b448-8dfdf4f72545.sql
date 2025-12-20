-- Drop the existing policy and create explicit separate policies for better security clarity
DROP POLICY IF EXISTS "Store owners can manage customers" ON public.customers;

-- Create explicit PERMISSIVE policies for each operation (only for authenticated store owners)
CREATE POLICY "Store owners can view customers"
ON public.customers
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM stores
    WHERE stores.id = customers.store_id
    AND stores.user_id = auth.uid()
  )
);

CREATE POLICY "Store owners can insert customers"
ON public.customers
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM stores
    WHERE stores.id = customers.store_id
    AND stores.user_id = auth.uid()
  )
);

CREATE POLICY "Store owners can update customers"
ON public.customers
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM stores
    WHERE stores.id = customers.store_id
    AND stores.user_id = auth.uid()
  )
);

CREATE POLICY "Store owners can delete customers"
ON public.customers
FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM stores
    WHERE stores.id = customers.store_id
    AND stores.user_id = auth.uid()
  )
);