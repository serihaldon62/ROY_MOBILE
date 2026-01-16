-- Create giveaway entries table
CREATE TABLE public.giveaway_entries (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  business_name TEXT NOT NULL,
  social_post_link TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  admin_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.giveaway_entries ENABLE ROW LEVEL SECURITY;

-- Policy for public insertions (anyone can submit)
CREATE POLICY "Anyone can submit giveaway entries"
ON public.giveaway_entries
FOR INSERT
WITH CHECK (true);

-- Policy for admin viewing (store owners can view all entries)
CREATE POLICY "Store owners can view all giveaway entries"
ON public.giveaway_entries
FOR SELECT
USING (EXISTS (
  SELECT 1 FROM stores WHERE stores.user_id = auth.uid()
));

-- Policy for admin updates
CREATE POLICY "Store owners can update giveaway entries"
ON public.giveaway_entries
FOR UPDATE
USING (EXISTS (
  SELECT 1 FROM stores WHERE stores.user_id = auth.uid()
));

-- Add updated_at trigger
CREATE TRIGGER update_giveaway_entries_updated_at
BEFORE UPDATE ON public.giveaway_entries
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();