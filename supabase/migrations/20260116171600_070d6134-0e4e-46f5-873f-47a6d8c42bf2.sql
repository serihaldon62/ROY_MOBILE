-- Add video_credits column to wallets table
ALTER TABLE public.wallets ADD COLUMN IF NOT EXISTS video_credits integer DEFAULT 5 NOT NULL;

-- Create table for generated social content videos
CREATE TABLE public.social_content_videos (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  store_id UUID REFERENCES public.stores(id) ON DELETE CASCADE,
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  video_url TEXT,
  thumbnail_url TEXT,
  duration_seconds INTEGER DEFAULT 15,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'generating', 'completed', 'failed')),
  credits_used INTEGER DEFAULT 20,
  prompt_text TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create table for scheduled social media posts
CREATE TABLE public.scheduled_posts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  store_id UUID REFERENCES public.stores(id) ON DELETE CASCADE,
  video_id UUID REFERENCES public.social_content_videos(id) ON DELETE CASCADE,
  platform TEXT NOT NULL CHECK (platform IN ('facebook', 'instagram')),
  ad_account_id UUID REFERENCES public.social_ad_accounts(id) ON DELETE SET NULL,
  scheduled_for TIMESTAMP WITH TIME ZONE NOT NULL,
  caption TEXT,
  hashtags TEXT[],
  status TEXT DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'posting', 'posted', 'failed', 'cancelled')),
  platform_post_id TEXT,
  error_message TEXT,
  posted_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create video credit usage tracking table
CREATE TABLE public.video_credit_usage (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  video_id UUID REFERENCES public.social_content_videos(id) ON DELETE SET NULL,
  credits_used INTEGER DEFAULT 20,
  action TEXT DEFAULT 'video_generation',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.social_content_videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scheduled_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.video_credit_usage ENABLE ROW LEVEL SECURITY;

-- RLS policies for social_content_videos
CREATE POLICY "Users can view their own videos" ON public.social_content_videos
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own videos" ON public.social_content_videos
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own videos" ON public.social_content_videos
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own videos" ON public.social_content_videos
  FOR DELETE USING (auth.uid() = user_id);

-- RLS policies for scheduled_posts
CREATE POLICY "Users can view their own scheduled posts" ON public.scheduled_posts
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own scheduled posts" ON public.scheduled_posts
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own scheduled posts" ON public.scheduled_posts
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own scheduled posts" ON public.scheduled_posts
  FOR DELETE USING (auth.uid() = user_id);

-- RLS policies for video_credit_usage
CREATE POLICY "Users can view their own credit usage" ON public.video_credit_usage
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own credit usage" ON public.video_credit_usage
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Create function to use video credits
CREATE OR REPLACE FUNCTION public.use_video_credits(
  p_user_id UUID,
  p_credits INTEGER DEFAULT 20,
  p_video_id UUID DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_wallet_id UUID;
  v_current_credits INTEGER;
  v_usage_id UUID;
BEGIN
  -- Get wallet and current video credits
  SELECT id, video_credits INTO v_wallet_id, v_current_credits
  FROM public.wallets
  WHERE user_id = p_user_id;

  -- Create wallet if doesn't exist
  IF v_wallet_id IS NULL THEN
    INSERT INTO public.wallets (user_id, gll_balance, total_earned, ai_credits, video_credits)
    VALUES (p_user_id, 0, 0, 10, 5)
    RETURNING id, video_credits INTO v_wallet_id, v_current_credits;
  END IF;

  -- Check if user has enough credits
  IF v_current_credits < p_credits THEN
    RETURN jsonb_build_object(
      'success', false,
      'reason', 'insufficient_credits',
      'current_credits', v_current_credits,
      'required_credits', p_credits
    );
  END IF;

  -- Deduct credits
  UPDATE public.wallets
  SET video_credits = video_credits - p_credits, updated_at = now()
  WHERE id = v_wallet_id;

  -- Log usage
  INSERT INTO public.video_credit_usage (user_id, video_id, credits_used, action)
  VALUES (p_user_id, p_video_id, p_credits, 'video_generation')
  RETURNING id INTO v_usage_id;

  RETURN jsonb_build_object(
    'success', true,
    'usage_id', v_usage_id,
    'credits_remaining', v_current_credits - p_credits
  );
END;
$$;

-- Create function to add video credits
CREATE OR REPLACE FUNCTION public.add_video_credits(
  p_user_id UUID,
  p_credits INTEGER,
  p_source TEXT DEFAULT 'purchase'
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_wallet_id UUID;
  v_new_credits INTEGER;
BEGIN
  -- Get or create wallet
  SELECT id INTO v_wallet_id
  FROM public.wallets
  WHERE user_id = p_user_id;

  IF v_wallet_id IS NULL THEN
    INSERT INTO public.wallets (user_id, gll_balance, total_earned, ai_credits, video_credits)
    VALUES (p_user_id, 0, 0, 10, p_credits)
    RETURNING video_credits INTO v_new_credits;
  ELSE
    UPDATE public.wallets
    SET video_credits = video_credits + p_credits, updated_at = now()
    WHERE id = v_wallet_id
    RETURNING video_credits INTO v_new_credits;
  END IF;

  RETURN jsonb_build_object(
    'success', true,
    'credits_added', p_credits,
    'new_balance', v_new_credits,
    'source', p_source
  );
END;
$$;

-- Add updated_at triggers
CREATE TRIGGER update_social_content_videos_updated_at
  BEFORE UPDATE ON public.social_content_videos
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_scheduled_posts_updated_at
  BEFORE UPDATE ON public.scheduled_posts
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();