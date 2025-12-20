-- Add Razorpay fields to user_settings table
ALTER TABLE public.user_settings
ADD COLUMN IF NOT EXISTS razorpay_key_id text,
ADD COLUMN IF NOT EXISTS razorpay_key_secret text,
ADD COLUMN IF NOT EXISTS preferred_payment_gateway text DEFAULT 'stripe';