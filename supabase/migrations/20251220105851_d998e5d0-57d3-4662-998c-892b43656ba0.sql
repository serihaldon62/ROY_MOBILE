-- Add procurement_price (cost price) column to products table for profit/loss tracking
ALTER TABLE public.products 
ADD COLUMN procurement_price numeric DEFAULT 0;

-- Add comment explaining the column purpose
COMMENT ON COLUMN public.products.procurement_price IS 'Cost price of the product for calculating profit margins in ledger reports';