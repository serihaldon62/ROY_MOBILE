-- Create storage bucket for store reels
INSERT INTO storage.buckets (id, name, public) 
VALUES ('store-reels', 'store-reels', true)
ON CONFLICT (id) DO NOTHING;

-- Create storage policies for store-reels bucket
CREATE POLICY "Store owners can upload reels" 
ON storage.objects 
FOR INSERT 
WITH CHECK (bucket_id = 'store-reels' AND auth.uid() IS NOT NULL);

CREATE POLICY "Reels are publicly viewable" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'store-reels');

CREATE POLICY "Store owners can delete their reels" 
ON storage.objects 
FOR DELETE 
USING (bucket_id = 'store-reels' AND auth.uid()::text = (storage.foldername(name))[1]);