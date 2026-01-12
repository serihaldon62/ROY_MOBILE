-- Create a table for migration requests (for admin panel)
CREATE TABLE public.migration_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  store_id UUID REFERENCES public.stores(id),
  request_type TEXT NOT NULL, -- 'holvi', 'custom_store', 'excel'
  source_url TEXT, -- For Holvi/custom store imports
  file_url TEXT, -- For Excel uploads stored in storage
  file_name TEXT, -- Original filename
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'processing', 'completed', 'failed'
  admin_notes TEXT,
  payment_status TEXT DEFAULT 'unpaid', -- For Excel: 'unpaid', 'paid'
  payment_amount NUMERIC DEFAULT 100, -- Setup fee amount
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.migration_requests ENABLE ROW LEVEL SECURITY;

-- Users can view their own migration requests
CREATE POLICY "Users can view their own migration requests" 
ON public.migration_requests 
FOR SELECT 
USING (auth.uid() = user_id);

-- Users can create their own migration requests
CREATE POLICY "Users can create their own migration requests" 
ON public.migration_requests 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Users can update their own pending migration requests
CREATE POLICY "Users can update their own pending requests" 
ON public.migration_requests 
FOR UPDATE 
USING (auth.uid() = user_id AND status = 'pending');

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_migration_requests_updated_at
BEFORE UPDATE ON public.migration_requests
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create storage bucket for Excel uploads
INSERT INTO storage.buckets (id, name, public)
VALUES ('migration-files', 'migration-files', false);

-- Create policies for migration files bucket
CREATE POLICY "Users can upload migration files"
ON storage.objects
FOR INSERT
WITH CHECK (bucket_id = 'migration-files' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can view their own migration files"
ON storage.objects
FOR SELECT
USING (bucket_id = 'migration-files' AND auth.uid()::text = (storage.foldername(name))[1]);