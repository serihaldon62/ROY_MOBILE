-- Create settlements table for platform payment orders
CREATE TABLE public.settlements (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  order_total NUMERIC NOT NULL,
  platform_commission_rate NUMERIC NOT NULL DEFAULT 0.08,
  platform_commission NUMERIC NOT NULL,
  seller_amount NUMERIC NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  settled_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT settlements_order_unique UNIQUE (order_id)
);

-- Create withdrawal_requests table
CREATE TABLE public.withdrawal_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  amount NUMERIC NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  bank_account_name TEXT,
  bank_account_number TEXT,
  bank_ifsc_code TEXT,
  bank_name TEXT,
  notes TEXT,
  processed_at TIMESTAMP WITH TIME ZONE,
  processed_by TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.settlements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.withdrawal_requests ENABLE ROW LEVEL SECURITY;

-- RLS policies for settlements
CREATE POLICY "Store owners can view their settlements"
ON public.settlements
FOR SELECT
USING (EXISTS (
  SELECT 1 FROM stores 
  WHERE stores.id = settlements.store_id 
  AND stores.user_id = auth.uid()
));

-- System can insert settlements (via edge function or trigger)
CREATE POLICY "System can insert settlements"
ON public.settlements
FOR INSERT
WITH CHECK (true);

-- RLS policies for withdrawal_requests
CREATE POLICY "Store owners can view their withdrawal requests"
ON public.withdrawal_requests
FOR SELECT
USING (EXISTS (
  SELECT 1 FROM stores 
  WHERE stores.id = withdrawal_requests.store_id 
  AND stores.user_id = auth.uid()
));

CREATE POLICY "Store owners can create withdrawal requests"
ON public.withdrawal_requests
FOR INSERT
WITH CHECK (EXISTS (
  SELECT 1 FROM stores 
  WHERE stores.id = withdrawal_requests.store_id 
  AND stores.user_id = auth.uid()
));

CREATE POLICY "Store owners can update their withdrawal requests"
ON public.withdrawal_requests
FOR UPDATE
USING (EXISTS (
  SELECT 1 FROM stores 
  WHERE stores.id = withdrawal_requests.store_id 
  AND stores.user_id = auth.uid()
) AND status = 'pending');

-- Create updated_at trigger for both tables
CREATE TRIGGER update_settlements_updated_at
BEFORE UPDATE ON public.settlements
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_withdrawal_requests_updated_at
BEFORE UPDATE ON public.withdrawal_requests
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();