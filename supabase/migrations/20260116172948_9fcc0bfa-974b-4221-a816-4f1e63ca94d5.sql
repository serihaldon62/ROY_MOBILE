-- Update the wallet default video credits to 100 for new users
-- And update handle_new_user to create wallet with 100 video credits

-- First, modify the handle_new_user function to also create a wallet with 100 video credits
CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  INSERT INTO public.profiles (user_id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data ->> 'full_name',
    NEW.raw_user_meta_data ->> 'avatar_url'
  );
  
  INSERT INTO public.subscriptions (user_id, plan, product_limit, status)
  VALUES (NEW.id, 'free', 2, 'active');
  
  -- Create wallet with 100 video credits for new users
  INSERT INTO public.wallets (user_id, gll_balance, total_earned, ai_credits, video_credits)
  VALUES (NEW.id, 0, 0, 10, 100)
  ON CONFLICT (user_id) DO NOTHING;
  
  RETURN NEW;
END;
$function$;

-- Update the add_video_credits function to give 100 as default for new wallets
CREATE OR REPLACE FUNCTION public.add_video_credits(p_user_id uuid, p_credits integer, p_source text DEFAULT 'purchase'::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_wallet_id UUID;
  v_new_credits INTEGER;
BEGIN
  -- Get or create wallet with 100 default video credits
  SELECT id INTO v_wallet_id
  FROM public.wallets
  WHERE user_id = p_user_id;

  IF v_wallet_id IS NULL THEN
    INSERT INTO public.wallets (user_id, gll_balance, total_earned, ai_credits, video_credits)
    VALUES (p_user_id, 0, 0, 10, 100 + p_credits)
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
$function$;

-- Update use_video_credits to create wallet with 100 credits if not exists
CREATE OR REPLACE FUNCTION public.use_video_credits(p_user_id uuid, p_credits integer DEFAULT 20, p_video_id uuid DEFAULT NULL::uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_wallet_id UUID;
  v_current_credits INTEGER;
  v_usage_id UUID;
BEGIN
  -- Get wallet and current video credits
  SELECT id, video_credits INTO v_wallet_id, v_current_credits
  FROM public.wallets
  WHERE user_id = p_user_id;

  -- Create wallet if doesn't exist with 100 free credits
  IF v_wallet_id IS NULL THEN
    INSERT INTO public.wallets (user_id, gll_balance, total_earned, ai_credits, video_credits)
    VALUES (p_user_id, 0, 0, 10, 100)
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
$function$;