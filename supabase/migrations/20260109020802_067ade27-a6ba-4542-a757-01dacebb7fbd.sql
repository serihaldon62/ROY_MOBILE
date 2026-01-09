-- Add payment collection preference to stores table
ALTER TABLE public.stores 
ADD COLUMN IF NOT EXISTS use_platform_payments boolean DEFAULT false;

-- Add comment explaining the column
COMMENT ON COLUMN public.stores.use_platform_payments IS 'If true, GrowGlobal collects payments on behalf of the merchant and settles later';