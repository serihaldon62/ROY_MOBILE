-- Add AI credits column to wallets table
ALTER TABLE public.wallets 
ADD COLUMN IF NOT EXISTS ai_credits integer DEFAULT 10 NOT NULL;

-- Create AI usage tracking table
CREATE TABLE public.ai_usage (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  feature text NOT NULL DEFAULT 'business_helper',
  credits_used integer NOT NULL DEFAULT 1,
  message_preview text,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);

-- Enable RLS
ALTER TABLE public.ai_usage ENABLE ROW LEVEL SECURITY;

-- RLS policies for ai_usage
CREATE POLICY "Users can view their own AI usage"
ON public.ai_usage FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own AI usage"
ON public.ai_usage FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Create index for faster queries
CREATE INDEX idx_ai_usage_user_id ON public.ai_usage(user_id);
CREATE INDEX idx_ai_usage_created_at ON public.ai_usage(created_at DESC);

-- Function to check and deduct AI credits
CREATE OR REPLACE FUNCTION public.use_ai_credit(
  p_user_id uuid,
  p_feature text DEFAULT 'business_helper',
  p_message_preview text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_wallet_id uuid;
  v_current_credits integer;
  v_usage_id uuid;
BEGIN
  -- Get wallet and current credits
  SELECT id, ai_credits INTO v_wallet_id, v_current_credits
  FROM public.wallets
  WHERE user_id = p_user_id;

  -- Create wallet if doesn't exist
  IF v_wallet_id IS NULL THEN
    INSERT INTO public.wallets (user_id, gll_balance, total_earned, ai_credits)
    VALUES (p_user_id, 0, 0, 10)
    RETURNING id, ai_credits INTO v_wallet_id, v_current_credits;
  END IF;

  -- Check if user has credits
  IF v_current_credits < 1 THEN
    RETURN jsonb_build_object(
      'success', false,
      'reason', 'insufficient_credits',
      'current_credits', v_current_credits
    );
  END IF;

  -- Deduct credit
  UPDATE public.wallets
  SET ai_credits = ai_credits - 1, updated_at = now()
  WHERE id = v_wallet_id;

  -- Log usage
  INSERT INTO public.ai_usage (user_id, feature, credits_used, message_preview)
  VALUES (p_user_id, p_feature, 1, LEFT(p_message_preview, 100))
  RETURNING id INTO v_usage_id;

  RETURN jsonb_build_object(
    'success', true,
    'usage_id', v_usage_id,
    'credits_remaining', v_current_credits - 1
  );
END;
$$;

-- Function to add AI credits (for purchases)
CREATE OR REPLACE FUNCTION public.add_ai_credits(
  p_user_id uuid,
  p_credits integer,
  p_source text DEFAULT 'purchase'
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_wallet_id uuid;
  v_new_credits integer;
BEGIN
  -- Get or create wallet
  SELECT id INTO v_wallet_id
  FROM public.wallets
  WHERE user_id = p_user_id;

  IF v_wallet_id IS NULL THEN
    INSERT INTO public.wallets (user_id, gll_balance, total_earned, ai_credits)
    VALUES (p_user_id, 0, 0, p_credits)
    RETURNING ai_credits INTO v_new_credits;
  ELSE
    UPDATE public.wallets
    SET ai_credits = ai_credits + p_credits, updated_at = now()
    WHERE id = v_wallet_id
    RETURNING ai_credits INTO v_new_credits;
  END IF;

  RETURN jsonb_build_object(
    'success', true,
    'credits_added', p_credits,
    'new_balance', v_new_credits
  );
END;
$$;