-- Create store_reels table for video uploads
CREATE TABLE public.store_reels (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  title TEXT,
  description TEXT,
  video_url TEXT NOT NULL,
  thumbnail_url TEXT,
  duration_seconds INTEGER,
  view_count INTEGER DEFAULT 0,
  like_count INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.store_reels ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can view active reels (public storefront)
CREATE POLICY "Anyone can view active reels"
ON public.store_reels
FOR SELECT
USING (is_active = true);

-- Policy: Store owners can manage their own reels
CREATE POLICY "Store owners can insert their reels"
ON public.store_reels
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.stores
    WHERE stores.id = store_id
    AND stores.user_id = auth.uid()
  )
);

CREATE POLICY "Store owners can update their reels"
ON public.store_reels
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.stores
    WHERE stores.id = store_id
    AND stores.user_id = auth.uid()
  )
);

CREATE POLICY "Store owners can delete their reels"
ON public.store_reels
FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM public.stores
    WHERE stores.id = store_id
    AND stores.user_id = auth.uid()
  )
);

-- Create trigger for updated_at
CREATE TRIGGER update_store_reels_updated_at
BEFORE UPDATE ON public.store_reels
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create storage bucket for reel videos
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('reel-videos', 'reel-videos', true, 104857600);

-- Storage policies for reel videos
CREATE POLICY "Anyone can view reel videos"
ON storage.objects
FOR SELECT
USING (bucket_id = 'reel-videos');

CREATE POLICY "Authenticated users can upload reel videos"
ON storage.objects
FOR INSERT
WITH CHECK (bucket_id = 'reel-videos' AND auth.role() = 'authenticated');

CREATE POLICY "Users can update their reel videos"
ON storage.objects
FOR UPDATE
USING (bucket_id = 'reel-videos' AND auth.role() = 'authenticated');

CREATE POLICY "Users can delete their reel videos"
ON storage.objects
FOR DELETE
USING (bucket_id = 'reel-videos' AND auth.role() = 'authenticated');

-- Enable realtime for reels
ALTER PUBLICATION supabase_realtime ADD TABLE public.store_reels;