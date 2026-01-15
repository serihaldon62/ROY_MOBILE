-- Add location and marketplace fields to stores table
ALTER TABLE public.stores
ADD COLUMN IF NOT EXISTS city text,
ADD COLUMN IF NOT EXISTS country text,
ADD COLUMN IF NOT EXISTS latitude numeric,
ADD COLUMN IF NOT EXISTS longitude numeric,
ADD COLUMN IF NOT EXISTS marketplace_visible boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS average_rating numeric DEFAULT 0,
ADD COLUMN IF NOT EXISTS total_reviews integer DEFAULT 0;

-- Create store_reviews table for ratings
CREATE TABLE IF NOT EXISTS public.store_reviews (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  store_id uuid NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  reviewer_name text NOT NULL,
  reviewer_email text,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review_text text,
  is_verified_purchase boolean DEFAULT false,
  order_id uuid REFERENCES public.orders(id),
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS on store_reviews
ALTER TABLE public.store_reviews ENABLE ROW LEVEL SECURITY;

-- Anyone can view reviews for published stores
CREATE POLICY "Anyone can view reviews for published stores"
ON public.store_reviews
FOR SELECT
USING (EXISTS (
  SELECT 1 FROM stores
  WHERE stores.id = store_reviews.store_id
  AND stores.is_published = true
  AND stores.marketplace_visible = true
));

-- Anyone can insert reviews (for customers)
CREATE POLICY "Anyone can insert reviews"
ON public.store_reviews
FOR INSERT
WITH CHECK (EXISTS (
  SELECT 1 FROM stores
  WHERE stores.id = store_reviews.store_id
  AND stores.is_published = true
));

-- Store owners can view all their reviews
CREATE POLICY "Store owners can view their reviews"
ON public.store_reviews
FOR SELECT
USING (EXISTS (
  SELECT 1 FROM stores
  WHERE stores.id = store_reviews.store_id
  AND stores.user_id = auth.uid()
));

-- Store owners can delete reviews on their store
CREATE POLICY "Store owners can delete reviews"
ON public.store_reviews
FOR DELETE
USING (EXISTS (
  SELECT 1 FROM stores
  WHERE stores.id = store_reviews.store_id
  AND stores.user_id = auth.uid()
));

-- Create function to update store average rating
CREATE OR REPLACE FUNCTION public.update_store_rating()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.stores
  SET 
    average_rating = (
      SELECT COALESCE(AVG(rating), 0)
      FROM public.store_reviews
      WHERE store_id = COALESCE(NEW.store_id, OLD.store_id)
    ),
    total_reviews = (
      SELECT COUNT(*)
      FROM public.store_reviews
      WHERE store_id = COALESCE(NEW.store_id, OLD.store_id)
    ),
    updated_at = now()
  WHERE id = COALESCE(NEW.store_id, OLD.store_id);
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create trigger for rating updates
CREATE TRIGGER update_store_rating_trigger
AFTER INSERT OR UPDATE OR DELETE ON public.store_reviews
FOR EACH ROW
EXECUTE FUNCTION public.update_store_rating();

-- Create index for marketplace queries
CREATE INDEX IF NOT EXISTS idx_stores_marketplace ON public.stores(marketplace_visible, is_published, city, country);
CREATE INDEX IF NOT EXISTS idx_stores_location ON public.stores(latitude, longitude) WHERE marketplace_visible = true;
CREATE INDEX IF NOT EXISTS idx_store_reviews_store_id ON public.store_reviews(store_id);