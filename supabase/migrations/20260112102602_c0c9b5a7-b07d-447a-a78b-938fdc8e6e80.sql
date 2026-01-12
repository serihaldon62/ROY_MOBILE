-- Create reward_actions table to track earning activities (blockchain-ready)
CREATE TABLE public.reward_actions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  action_type TEXT NOT NULL, -- 'onboarding', 'sale', 'product_added', 'store_live', 'referral', etc.
  action_reference_id TEXT, -- Reference to order_id, product_id, store_id, etc.
  points_earned INTEGER NOT NULL,
  metadata JSONB DEFAULT '{}', -- Store additional data for blockchain sync
  blockchain_tx_hash TEXT, -- Future: blockchain transaction hash
  blockchain_synced BOOLEAN DEFAULT false, -- Future: sync status
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create index for efficient queries
CREATE INDEX idx_reward_actions_user_id ON public.reward_actions(user_id);
CREATE INDEX idx_reward_actions_type ON public.reward_actions(action_type);
CREATE INDEX idx_reward_actions_blockchain ON public.reward_actions(blockchain_synced) WHERE blockchain_synced = false;

-- Enable RLS
ALTER TABLE public.reward_actions ENABLE ROW LEVEL SECURITY;

-- Users can view their own reward actions
CREATE POLICY "Users can view own reward actions" 
ON public.reward_actions 
FOR SELECT 
USING (auth.uid() = user_id);

-- System can insert reward actions (via edge function or triggers)
CREATE POLICY "System can insert reward actions" 
ON public.reward_actions 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Create a secure function to award points (prevents duplicate rewards)
CREATE OR REPLACE FUNCTION public.award_gll_points(
  p_user_id UUID,
  p_action_type TEXT,
  p_points INTEGER,
  p_reference_id TEXT DEFAULT NULL,
  p_metadata JSONB DEFAULT '{}'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_wallet_id UUID;
  v_action_id UUID;
  v_existing_action UUID;
  v_new_balance INTEGER;
BEGIN
  -- Check if this action already rewarded (prevent duplicates)
  SELECT id INTO v_existing_action
  FROM public.reward_actions
  WHERE user_id = p_user_id 
    AND action_type = p_action_type 
    AND (action_reference_id = p_reference_id OR (action_reference_id IS NULL AND p_reference_id IS NULL))
  LIMIT 1;

  IF v_existing_action IS NOT NULL THEN
    RETURN jsonb_build_object('success', false, 'reason', 'already_rewarded');
  END IF;

  -- Get or create wallet
  SELECT id INTO v_wallet_id
  FROM public.wallets
  WHERE user_id = p_user_id;

  IF v_wallet_id IS NULL THEN
    INSERT INTO public.wallets (user_id, gll_balance, total_earned)
    VALUES (p_user_id, 0, 0)
    RETURNING id INTO v_wallet_id;
  END IF;

  -- Create reward action record
  INSERT INTO public.reward_actions (user_id, action_type, action_reference_id, points_earned, metadata)
  VALUES (p_user_id, p_action_type, p_reference_id, p_points, p_metadata)
  RETURNING id INTO v_action_id;

  -- Create wallet transaction
  INSERT INTO public.wallet_transactions (wallet_id, amount, transaction_type, description, reference_id)
  VALUES (
    v_wallet_id, 
    p_points, 
    'reward',
    CASE p_action_type
      WHEN 'onboarding' THEN 'Onboarding completion bonus'
      WHEN 'sale' THEN 'Sale reward'
      WHEN 'product_added' THEN 'New product added'
      WHEN 'store_live' THEN 'Store went live'
      WHEN 'first_sale' THEN 'First sale celebration'
      WHEN 'referral' THEN 'Referral bonus'
      ELSE 'Reward earned'
    END,
    v_action_id::TEXT
  );

  -- Update wallet balance
  UPDATE public.wallets
  SET 
    gll_balance = gll_balance + p_points,
    total_earned = total_earned + p_points,
    updated_at = now()
  WHERE id = v_wallet_id
  RETURNING gll_balance INTO v_new_balance;

  RETURN jsonb_build_object(
    'success', true, 
    'action_id', v_action_id,
    'points_earned', p_points,
    'new_balance', v_new_balance
  );
END;
$$;

-- Create trigger function to award points on store publish
CREATE OR REPLACE FUNCTION public.award_store_live_points()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Check if store just became published (was false, now true)
  IF OLD.is_published = false AND NEW.is_published = true THEN
    PERFORM public.award_gll_points(
      NEW.user_id,
      'store_live',
      50,
      NEW.id::TEXT,
      jsonb_build_object('store_name', NEW.name, 'store_slug', NEW.slug)
    );
  END IF;
  RETURN NEW;
END;
$$;

-- Create trigger for store going live
CREATE TRIGGER trigger_store_live_reward
AFTER UPDATE ON public.stores
FOR EACH ROW
WHEN (OLD.is_published IS DISTINCT FROM NEW.is_published)
EXECUTE FUNCTION public.award_store_live_points();

-- Create trigger function to award points on product creation
CREATE OR REPLACE FUNCTION public.award_product_added_points()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_store_owner_id UUID;
BEGIN
  -- Get store owner
  SELECT user_id INTO v_store_owner_id
  FROM public.stores
  WHERE id = NEW.store_id;

  IF v_store_owner_id IS NOT NULL THEN
    PERFORM public.award_gll_points(
      v_store_owner_id,
      'product_added',
      5,
      NEW.id::TEXT,
      jsonb_build_object('product_name', NEW.name)
    );
  END IF;
  RETURN NEW;
END;
$$;

-- Create trigger for product creation
CREATE TRIGGER trigger_product_added_reward
AFTER INSERT ON public.products
FOR EACH ROW
EXECUTE FUNCTION public.award_product_added_points();