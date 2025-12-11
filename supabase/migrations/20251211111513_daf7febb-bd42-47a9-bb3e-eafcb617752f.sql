-- Add onboarding/settings columns to stores table
ALTER TABLE public.stores
ADD COLUMN IF NOT EXISTS business_type text,
ADD COLUMN IF NOT EXISTS niches text[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS catalog_method text,
ADD COLUMN IF NOT EXISTS payment_methods text[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS stripe_connected boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS cod_enabled boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS delivery_partners text[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS self_delivery boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS delivery_zones text[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS invoice_auto_generate boolean DEFAULT true,
ADD COLUMN IF NOT EXISTS invoice_prefix text DEFAULT 'INV-',
ADD COLUMN IF NOT EXISTS invoice_footer text,
ADD COLUMN IF NOT EXISTS gst_registered boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS gst_number text,
ADD COLUMN IF NOT EXISTS hsn_codes boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS primary_color text DEFAULT '#8B5CF6',
ADD COLUMN IF NOT EXISTS tagline text,
ADD COLUMN IF NOT EXISTS onboarding_completed boolean DEFAULT false;

-- Create delivery_zones table for detailed zone management
CREATE TABLE IF NOT EXISTS public.delivery_zones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id uuid NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  name text NOT NULL,
  pincode_ranges text[],
  delivery_fee numeric DEFAULT 0,
  min_order_amount numeric DEFAULT 0,
  estimated_days integer DEFAULT 3,
  is_active boolean DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS on delivery_zones
ALTER TABLE public.delivery_zones ENABLE ROW LEVEL SECURITY;

-- RLS policies for delivery_zones
CREATE POLICY "Store owners can manage delivery zones"
ON public.delivery_zones
FOR ALL
USING (EXISTS (
  SELECT 1 FROM stores WHERE stores.id = delivery_zones.store_id AND stores.user_id = auth.uid()
));

CREATE POLICY "Public can view delivery zones for published stores"
ON public.delivery_zones
FOR SELECT
USING (EXISTS (
  SELECT 1 FROM stores WHERE stores.id = delivery_zones.store_id AND stores.is_published = true
));

-- Create customers table for customer management
CREATE TABLE IF NOT EXISTS public.customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id uuid NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  email text NOT NULL,
  name text NOT NULL,
  phone text,
  address jsonb,
  total_orders integer DEFAULT 0,
  total_spent numeric DEFAULT 0,
  last_order_at timestamptz,
  notes text,
  tags text[],
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(store_id, email)
);

-- Enable RLS on customers
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;

-- RLS policies for customers
CREATE POLICY "Store owners can manage customers"
ON public.customers
FOR ALL
USING (EXISTS (
  SELECT 1 FROM stores WHERE stores.id = customers.store_id AND stores.user_id = auth.uid()
));

-- Add delivery tracking columns to orders
ALTER TABLE public.orders
ADD COLUMN IF NOT EXISTS delivery_partner text,
ADD COLUMN IF NOT EXISTS tracking_number text,
ADD COLUMN IF NOT EXISTS shipped_at timestamptz,
ADD COLUMN IF NOT EXISTS delivered_at timestamptz,
ADD COLUMN IF NOT EXISTS customer_id uuid REFERENCES public.customers(id),
ADD COLUMN IF NOT EXISTS shipping_address jsonb,
ADD COLUMN IF NOT EXISTS billing_address jsonb,
ADD COLUMN IF NOT EXISTS delivery_notes text,
ADD COLUMN IF NOT EXISTS invoice_number text,
ADD COLUMN IF NOT EXISTS invoice_generated_at timestamptz;

-- Create triggers for updated_at
CREATE TRIGGER update_delivery_zones_updated_at
  BEFORE UPDATE ON public.delivery_zones
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_customers_updated_at
  BEFORE UPDATE ON public.customers
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();