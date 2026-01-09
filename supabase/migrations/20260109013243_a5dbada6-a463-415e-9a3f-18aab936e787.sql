-- Drop the restrictive "Users can view own stores" policy
DROP POLICY IF EXISTS "Users can view own stores" ON public.stores;

-- Recreate it as PERMISSIVE (allows OR logic with other policies)
CREATE POLICY "Users can view own stores" 
ON public.stores 
FOR SELECT 
TO authenticated
USING (auth.uid() = user_id);