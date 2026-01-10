-- Create live_streams table to track active streams
CREATE TABLE public.live_streams (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT 'Live Shopping Session',
  status TEXT NOT NULL DEFAULT 'live' CHECK (status IN ('live', 'ended')),
  viewer_count INTEGER DEFAULT 0,
  started_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  ended_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create live_stream_messages table for chat
CREATE TABLE public.live_stream_messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  stream_id UUID NOT NULL REFERENCES public.live_streams(id) ON DELETE CASCADE,
  sender_name TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.live_streams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.live_stream_messages ENABLE ROW LEVEL SECURITY;

-- RLS Policies for live_streams
-- Store owners can manage their streams
CREATE POLICY "Store owners can manage their streams"
ON public.live_streams
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.stores
    WHERE stores.id = live_streams.store_id
    AND stores.user_id = auth.uid()
  )
);

-- Anyone can view live streams (for storefront)
CREATE POLICY "Anyone can view live streams"
ON public.live_streams
FOR SELECT
USING (true);

-- RLS Policies for live_stream_messages
-- Anyone can send messages (viewers can chat)
CREATE POLICY "Anyone can insert messages"
ON public.live_stream_messages
FOR INSERT
WITH CHECK (true);

-- Anyone can view messages
CREATE POLICY "Anyone can view messages"
ON public.live_stream_messages
FOR SELECT
USING (true);

-- Enable realtime for live chat
ALTER PUBLICATION supabase_realtime ADD TABLE public.live_streams;
ALTER PUBLICATION supabase_realtime ADD TABLE public.live_stream_messages;

-- Create trigger for updated_at
CREATE TRIGGER update_live_streams_updated_at
BEFORE UPDATE ON public.live_streams
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();