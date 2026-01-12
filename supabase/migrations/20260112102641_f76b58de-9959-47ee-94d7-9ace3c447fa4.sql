-- Create trigger function to award points on order completion (sale)
CREATE OR REPLACE FUNCTION public.award_sale_points()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_store_owner_id UUID;
  v_is_first_sale BOOLEAN;
  v_order_total NUMERIC;
BEGIN
  -- Only trigger when status changes to 'completed' or payment_status to 'paid'
  IF (NEW.status = 'completed' AND OLD.status != 'completed') OR 
     (NEW.payment_status = 'paid' AND OLD.payment_status != 'paid') THEN
    
    -- Get store owner
    SELECT user_id INTO v_store_owner_id
    FROM public.stores
    WHERE id = NEW.store_id;

    IF v_store_owner_id IS NOT NULL THEN
      -- Check if this is first sale for bonus
      SELECT NOT EXISTS (
        SELECT 1 FROM public.reward_actions 
        WHERE user_id = v_store_owner_id 
        AND action_type IN ('sale', 'first_sale')
      ) INTO v_is_first_sale;

      -- Award first sale bonus (25 GLL) if applicable
      IF v_is_first_sale THEN
        PERFORM public.award_gll_points(
          v_store_owner_id,
          'first_sale',
          25,
          NEW.id::TEXT,
          jsonb_build_object('order_total', NEW.total)
        );
      END IF;

      -- Award regular sale points (10 GLL per sale)
      PERFORM public.award_gll_points(
        v_store_owner_id,
        'sale',
        10,
        NEW.id::TEXT,
        jsonb_build_object('order_total', NEW.total, 'customer_name', NEW.customer_name)
      );
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create trigger for order completion
CREATE TRIGGER trigger_sale_reward
AFTER UPDATE ON public.orders
FOR EACH ROW
WHEN (
  (OLD.status IS DISTINCT FROM NEW.status) OR 
  (OLD.payment_status IS DISTINCT FROM NEW.payment_status)
)
EXECUTE FUNCTION public.award_sale_points();