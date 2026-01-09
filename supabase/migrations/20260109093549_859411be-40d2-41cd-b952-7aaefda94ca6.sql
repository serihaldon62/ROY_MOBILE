-- Create leads table to store discovered leads
CREATE TABLE public.leads (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  title TEXT,
  company TEXT,
  email TEXT,
  linkedin_url TEXT,
  source TEXT,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'new',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

-- Policies for store owners
CREATE POLICY "Store owners can view leads"
  ON public.leads FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM stores WHERE stores.id = leads.store_id AND stores.user_id = auth.uid()
  ));

CREATE POLICY "Store owners can insert leads"
  ON public.leads FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM stores WHERE stores.id = leads.store_id AND stores.user_id = auth.uid()
  ));

CREATE POLICY "Store owners can update leads"
  ON public.leads FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM stores WHERE stores.id = leads.store_id AND stores.user_id = auth.uid()
  ));

CREATE POLICY "Store owners can delete leads"
  ON public.leads FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM stores WHERE stores.id = leads.store_id AND stores.user_id = auth.uid()
  ));

-- Trigger for updated_at
CREATE TRIGGER update_leads_updated_at
  BEFORE UPDATE ON public.leads
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();