import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface SocialAdAccount {
  id: string;
  user_id: string;
  store_id: string | null;
  platform: 'meta' | 'google' | 'twitter';
  account_id: string;
  account_name: string | null;
  access_token: string;
  token_expires_at: string | null;
  permissions: string[] | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface SocialAdCampaign {
  id: string;
  user_id: string;
  store_id: string | null;
  ad_account_id: string | null;
  platform: string;
  name: string;
  objective: string;
  status: 'draft' | 'pending' | 'active' | 'paused' | 'completed' | 'failed';
  budget_amount: number | null;
  budget_type: 'daily' | 'lifetime' | null;
  currency: string;
  start_date: string | null;
  end_date: string | null;
  targeting: Record<string, any>;
  ad_creative: Record<string, any>;
  platform_campaign_id: string | null;
  platform_adset_id: string | null;
  platform_ad_id: string | null;
  performance_metrics: Record<string, any>;
  ai_generated_content: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export function useSocialAds(storeId?: string) {
  const [adAccounts, setAdAccounts] = useState<SocialAdAccount[]>([]);
  const [campaigns, setCampaigns] = useState<SocialAdCampaign[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchAdAccounts = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('social_ad_accounts')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setAdAccounts((data || []) as SocialAdAccount[]);
    } catch (error) {
      console.error('Error fetching ad accounts:', error);
    }
  }, []);

  const fetchCampaigns = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('social_ad_campaigns')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setCampaigns((data || []) as SocialAdCampaign[]);
    } catch (error) {
      console.error('Error fetching campaigns:', error);
    }
  }, []);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      await Promise.all([fetchAdAccounts(), fetchCampaigns()]);
      setIsLoading(false);
    };
    loadData();
  }, [fetchAdAccounts, fetchCampaigns]);

  const connectMetaAccount = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error('Please sign in first');
        return;
      }

      // For now, show a message that Meta connection requires setup
      toast.info('Meta Business account connection requires additional setup. You can still generate and download videos to post manually.', {
        duration: 5000,
      });
      
      // Note: Full Meta OAuth requires:
      // 1. A registered Meta App with proper permissions
      // 2. VITE_META_APP_ID environment variable
      // 3. Proper redirect URI configuration
      
      // For production, uncomment and configure:
      /*
      const state = btoa(JSON.stringify({
        user_id: user.id,
        store_id: storeId || null,
      }));

      const META_APP_ID = import.meta.env.VITE_META_APP_ID;
      if (!META_APP_ID) {
        toast.error('Meta App not configured');
        return;
      }

      const redirectUri = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/meta-oauth-callback`;
      
      const scopes = [
        'ads_management',
        'ads_read',
        'business_management',
        'pages_read_engagement',
        'pages_show_list',
        'instagram_basic',
        'instagram_content_publish',
      ].join(',');

      const authUrl = `https://www.facebook.com/v18.0/dialog/oauth?` +
        `client_id=${META_APP_ID}&` +
        `redirect_uri=${encodeURIComponent(redirectUri)}&` +
        `scope=${scopes}&` +
        `state=${state}&` +
        `response_type=code`;

      window.location.href = authUrl;
      */
    } catch (error) {
      console.error('Error connecting Meta account:', error);
      toast.error('Failed to connect Meta account');
    }
  };

  const disconnectAdAccount = async (accountId: string) => {
    try {
      const { error } = await supabase
        .from('social_ad_accounts')
        .delete()
        .eq('id', accountId);

      if (error) throw error;
      toast.success('Account disconnected');
      fetchAdAccounts();
    } catch (error) {
      console.error('Error disconnecting account:', error);
      toast.error('Failed to disconnect account');
    }
  };

  const createCampaign = async (campaignData: Partial<SocialAdCampaign>) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error('Please sign in first');
        return null;
      }

      const { data, error } = await supabase
        .from('social_ad_campaigns')
        .insert({
          platform: campaignData.platform || 'meta',
          name: campaignData.name || 'Untitled Campaign',
          objective: campaignData.objective || 'traffic',
          budget_amount: campaignData.budget_amount,
          budget_type: campaignData.budget_type,
          start_date: campaignData.start_date,
          end_date: campaignData.end_date,
          targeting: campaignData.targeting || {},
          ad_creative: campaignData.ad_creative || {},
          ai_generated_content: campaignData.ai_generated_content || {},
          user_id: user.id,
          store_id: storeId || null,
        })
        .select()
        .single();

      if (error) throw error;
      toast.success('Campaign created');
      fetchCampaigns();
      return data as SocialAdCampaign;
    } catch (error) {
      console.error('Error creating campaign:', error);
      toast.error('Failed to create campaign');
      return null;
    }
  };

  const updateCampaign = async (campaignId: string, updates: Partial<SocialAdCampaign>) => {
    try {
      const { data, error } = await supabase
        .from('social_ad_campaigns')
        .update(updates)
        .eq('id', campaignId)
        .select()
        .single();

      if (error) throw error;
      toast.success('Campaign updated');
      fetchCampaigns();
      return data as SocialAdCampaign;
    } catch (error) {
      console.error('Error updating campaign:', error);
      toast.error('Failed to update campaign');
      return null;
    }
  };

  const deleteCampaign = async (campaignId: string) => {
    try {
      const { error } = await supabase
        .from('social_ad_campaigns')
        .delete()
        .eq('id', campaignId);

      if (error) throw error;
      toast.success('Campaign deleted');
      fetchCampaigns();
    } catch (error) {
      console.error('Error deleting campaign:', error);
      toast.error('Failed to delete campaign');
    }
  };

  const generateAdContent = async (params: {
    productName: string;
    productDescription?: string;
    productPrice?: number;
    storeName: string;
    objective: string;
    targetAudience?: string;
    tone?: string;
  }) => {
    try {
      const { data, error } = await supabase.functions.invoke('generate-ad-content', {
        body: params,
      });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error generating ad content:', error);
      toast.error('Failed to generate ad content');
      return null;
    }
  };

  const generateAdImage = async (params: {
    productName: string;
    productDescription?: string;
    storeName: string;
    style: string;
    format: string;
    overlayText?: string;
  }) => {
    try {
      const { data, error } = await supabase.functions.invoke('generate-ad-image', {
        body: params,
      });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error generating ad image:', error);
      toast.error('Failed to generate ad image');
      return null;
    }
  };

  const publishCampaign = async (campaignId: string, adAccountId: string) => {
    try {
      const { data, error } = await supabase.functions.invoke('publish-meta-ad', {
        body: { campaignId, adAccountId },
      });

      if (error) throw error;
      toast.success('Campaign published to Meta');
      fetchCampaigns();
      return data;
    } catch (error) {
      console.error('Error publishing campaign:', error);
      toast.error('Failed to publish campaign');
      return null;
    }
  };

  return {
    adAccounts,
    campaigns,
    isLoading,
    connectMetaAccount,
    disconnectAdAccount,
    createCampaign,
    updateCampaign,
    deleteCampaign,
    generateAdContent,
    generateAdImage,
    publishCampaign,
    refetch: () => Promise.all([fetchAdAccounts(), fetchCampaigns()]),
  };
}
