-- Create table for connected social ad accounts
CREATE TABLE public.social_ad_accounts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  store_id UUID REFERENCES public.stores(id) ON DELETE CASCADE,
  platform TEXT NOT NULL CHECK (platform IN ('meta', 'google', 'twitter')),
  account_id TEXT NOT NULL,
  account_name TEXT,
  access_token TEXT NOT NULL,
  refresh_token TEXT,
  token_expires_at TIMESTAMP WITH TIME ZONE,
  permissions TEXT[],
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, platform, account_id)
);

-- Create table for ad campaigns
CREATE TABLE public.social_ad_campaigns (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  store_id UUID REFERENCES public.stores(id) ON DELETE CASCADE,
  ad_account_id UUID REFERENCES public.social_ad_accounts(id) ON DELETE CASCADE,
  platform TEXT NOT NULL,
  name TEXT NOT NULL,
  objective TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'pending', 'active', 'paused', 'completed', 'failed')),
  budget_amount NUMERIC(10,2),
  budget_type TEXT CHECK (budget_type IN ('daily', 'lifetime')),
  currency TEXT DEFAULT 'USD',
  start_date DATE,
  end_date DATE,
  targeting JSONB DEFAULT '{}',
  ad_creative JSONB DEFAULT '{}',
  platform_campaign_id TEXT,
  platform_adset_id TEXT,
  platform_ad_id TEXT,
  performance_metrics JSONB DEFAULT '{}',
  ai_generated_content JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.social_ad_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_ad_campaigns ENABLE ROW LEVEL SECURITY;

-- RLS policies for social_ad_accounts
CREATE POLICY "Users can view their own ad accounts"
ON public.social_ad_accounts FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own ad accounts"
ON public.social_ad_accounts FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own ad accounts"
ON public.social_ad_accounts FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own ad accounts"
ON public.social_ad_accounts FOR DELETE
USING (auth.uid() = user_id);

-- RLS policies for social_ad_campaigns
CREATE POLICY "Users can view their own campaigns"
ON public.social_ad_campaigns FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own campaigns"
ON public.social_ad_campaigns FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own campaigns"
ON public.social_ad_campaigns FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own campaigns"
ON public.social_ad_campaigns FOR DELETE
USING (auth.uid() = user_id);

-- Create indexes for performance
CREATE INDEX idx_social_ad_accounts_user_id ON public.social_ad_accounts(user_id);
CREATE INDEX idx_social_ad_accounts_platform ON public.social_ad_accounts(platform);
CREATE INDEX idx_social_ad_campaigns_user_id ON public.social_ad_campaigns(user_id);
CREATE INDEX idx_social_ad_campaigns_status ON public.social_ad_campaigns(status);

-- Update timestamp triggers
CREATE TRIGGER update_social_ad_accounts_updated_at
BEFORE UPDATE ON public.social_ad_accounts
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_social_ad_campaigns_updated_at
BEFORE UPDATE ON public.social_ad_campaigns
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();