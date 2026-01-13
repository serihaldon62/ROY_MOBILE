-- Drop the old constraint and add a new one that includes 'join'
ALTER TABLE public.live_stream_signals
DROP CONSTRAINT live_stream_signals_signal_type_check;

ALTER TABLE public.live_stream_signals
ADD CONSTRAINT live_stream_signals_signal_type_check 
CHECK (signal_type = ANY (ARRAY['offer', 'answer', 'ice-candidate', 'join']));