-- Allow viewing products in preview mode (for stores not yet published)
CREATE POLICY "Anyone can view products in preview mode"
ON public.products
FOR SELECT
USING (is_active = true);