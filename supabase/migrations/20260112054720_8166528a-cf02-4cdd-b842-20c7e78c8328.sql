-- Create table for WebRTC signaling (SDP offers/answers and ICE candidates)
CREATE TABLE public.live_stream_signals (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  stream_id UUID NOT NULL REFERENCES public.live_streams(id) ON DELETE CASCADE,
  viewer_id TEXT NOT NULL,
  signal_type TEXT NOT NULL CHECK (signal_type IN ('offer', 'answer', 'ice-candidate')),
  signal_data JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Index for fast lookups by stream and viewer
CREATE INDEX idx_live_stream_signals_stream_viewer ON public.live_stream_signals(stream_id, viewer_id);
CREATE INDEX idx_live_stream_signals_stream_type ON public.live_stream_signals(stream_id, signal_type);

-- Enable RLS
ALTER TABLE public.live_stream_signals ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read signals (needed for WebRTC)
CREATE POLICY "Anyone can read signals"
ON public.live_stream_signals
FOR SELECT
USING (true);

-- Allow anyone to insert signals (viewers send answers/candidates)
CREATE POLICY "Anyone can insert signals"
ON public.live_stream_signals
FOR INSERT
WITH CHECK (true);

-- Allow anyone to delete their own signals
CREATE POLICY "Anyone can delete signals"
ON public.live_stream_signals
FOR DELETE
USING (true);

-- Enable realtime for signaling
ALTER PUBLICATION supabase_realtime ADD TABLE public.live_stream_signals;

-- Add cleanup trigger to remove old signals after stream ends
CREATE OR REPLACE FUNCTION public.cleanup_stream_signals()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'ended' AND OLD.status = 'live' THEN
    DELETE FROM public.live_stream_signals WHERE stream_id = NEW.id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER cleanup_signals_on_stream_end
AFTER UPDATE ON public.live_streams
FOR EACH ROW
EXECUTE FUNCTION public.cleanup_stream_signals();