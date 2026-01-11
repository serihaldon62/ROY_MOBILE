-- Create affiliate status enum
CREATE TYPE public.affiliate_status AS ENUM ('pending', 'approved', 'rejected', 'suspended');

-- Create affiliates table
CREATE TABLE public.affiliates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  referral_code TEXT NOT NULL UNIQUE,
  commission_rate NUMERIC NOT NULL DEFAULT 10,
  status affiliate_status NOT NULL DEFAULT 'pending',
  total_earnings NUMERIC NOT NULL DEFAULT 0,
  total_clicks INTEGER NOT NULL DEFAULT 0,
  total_orders INTEGER NOT NULL DEFAULT 0,
  payout_threshold NUMERIC NOT NULL DEFAULT 100,
  bank_details JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create affiliate_links table (tracks unique product links)
CREATE TABLE public.affiliate_links (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  affiliate_id UUID NOT NULL REFERENCES public.affiliates(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  link_code TEXT NOT NULL UNIQUE,
  clicks INTEGER NOT NULL DEFAULT 0,
  conversions INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(affiliate_id, product_id)
);

-- Create affiliate_clicks table (tracks individual clicks)
CREATE TABLE public.affiliate_clicks (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  affiliate_link_id UUID NOT NULL REFERENCES public.affiliate_links(id) ON DELETE CASCADE,
  ip_address TEXT,
  user_agent TEXT,
  referrer TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create affiliate_commissions table
CREATE TABLE public.affiliate_commissions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  affiliate_id UUID NOT NULL REFERENCES public.affiliates(id) ON DELETE CASCADE,
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  affiliate_link_id UUID REFERENCES public.affiliate_links(id) ON DELETE SET NULL,
  order_total NUMERIC NOT NULL,
  commission_rate NUMERIC NOT NULL,
  commission_amount NUMERIC NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  paid_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add affiliate tracking to orders
ALTER TABLE public.orders ADD COLUMN affiliate_id UUID REFERENCES public.affiliates(id) ON DELETE SET NULL;
ALTER TABLE public.orders ADD COLUMN affiliate_link_id UUID REFERENCES public.affiliate_links(id) ON DELETE SET NULL;

-- Enable RLS
ALTER TABLE public.affiliates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_clicks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_commissions ENABLE ROW LEVEL SECURITY;

-- Affiliates policies
CREATE POLICY "Users can view own affiliate profile"
ON public.affiliates FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create affiliate profile"
ON public.affiliates FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own affiliate profile"
ON public.affiliates FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Admin can view all affiliates"
ON public.affiliates FOR SELECT
USING (EXISTS (SELECT 1 FROM public.stores WHERE user_id = auth.uid()));

-- Affiliate links policies
CREATE POLICY "Affiliates can view own links"
ON public.affiliate_links FOR SELECT
USING (EXISTS (SELECT 1 FROM public.affiliates WHERE id = affiliate_links.affiliate_id AND user_id = auth.uid()));

CREATE POLICY "Affiliates can create links"
ON public.affiliate_links FOR INSERT
WITH CHECK (EXISTS (SELECT 1 FROM public.affiliates WHERE id = affiliate_links.affiliate_id AND user_id = auth.uid() AND status = 'approved'));

CREATE POLICY "Public can view links for tracking"
ON public.affiliate_links FOR SELECT
USING (true);

-- Affiliate clicks policies (public for tracking)
CREATE POLICY "Anyone can insert clicks"
ON public.affiliate_clicks FOR INSERT
WITH CHECK (true);

CREATE POLICY "Affiliates can view own clicks"
ON public.affiliate_clicks FOR SELECT
USING (EXISTS (
  SELECT 1 FROM public.affiliate_links al
  JOIN public.affiliates a ON a.id = al.affiliate_id
  WHERE al.id = affiliate_clicks.affiliate_link_id AND a.user_id = auth.uid()
));

-- Commissions policies
CREATE POLICY "Affiliates can view own commissions"
ON public.affiliate_commissions FOR SELECT
USING (EXISTS (SELECT 1 FROM public.affiliates WHERE id = affiliate_commissions.affiliate_id AND user_id = auth.uid()));

CREATE POLICY "Store owners can view commissions on their orders"
ON public.affiliate_commissions FOR SELECT
USING (EXISTS (
  SELECT 1 FROM public.orders o
  JOIN public.stores s ON s.id = o.store_id
  WHERE o.id = affiliate_commissions.order_id AND s.user_id = auth.uid()
));

CREATE POLICY "System can insert commissions"
ON public.affiliate_commissions FOR INSERT
WITH CHECK (true);

-- Create updated_at triggers
CREATE TRIGGER update_affiliates_updated_at
BEFORE UPDATE ON public.affiliates
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_affiliate_commissions_updated_at
BEFORE UPDATE ON public.affiliate_commissions
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Enable realtime for affiliate updates
ALTER PUBLICATION supabase_realtime ADD TABLE public.affiliate_commissions;