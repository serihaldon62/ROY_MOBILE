-- Add product_ids array to store_reels for product tagging
ALTER TABLE public.store_reels 
ADD COLUMN product_ids UUID[] DEFAULT '{}';

-- Create index for faster product lookups
CREATE INDEX idx_store_reels_product_ids ON public.store_reels USING GIN(product_ids);