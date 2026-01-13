import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface PublishAdRequest {
  campaignId: string;
  adAccountId: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { campaignId, adAccountId }: PublishAdRequest = await req.json();

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    // Get campaign details
    const { data: campaign, error: campaignError } = await supabase
      .from('social_ad_campaigns')
      .select('*')
      .eq('id', campaignId)
      .single();

    if (campaignError || !campaign) {
      throw new Error('Campaign not found');
    }

    // Get ad account with access token
    const { data: adAccount, error: accountError } = await supabase
      .from('social_ad_accounts')
      .select('*')
      .eq('id', adAccountId)
      .single();

    if (accountError || !adAccount) {
      throw new Error('Ad account not found');
    }

    const accessToken = adAccount.access_token;
    const metaAdAccountId = adAccount.account_id;

    // Map objectives to Meta format
    const objectiveMap: Record<string, string> = {
      awareness: 'OUTCOME_AWARENESS',
      traffic: 'OUTCOME_TRAFFIC',
      engagement: 'OUTCOME_ENGAGEMENT',
      leads: 'OUTCOME_LEADS',
      sales: 'OUTCOME_SALES',
    };

    // Step 1: Create Campaign
    const campaignResponse = await fetch(
      `https://graph.facebook.com/v18.0/${metaAdAccountId}/campaigns`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          access_token: accessToken,
          name: campaign.name,
          objective: objectiveMap[campaign.objective] || 'OUTCOME_TRAFFIC',
          status: 'PAUSED', // Start paused for review
          special_ad_categories: [],
        }),
      }
    );

    if (!campaignResponse.ok) {
      const error = await campaignResponse.json();
      console.error('Campaign creation failed:', error);
      throw new Error(error.error?.message || 'Failed to create campaign');
    }

    const campaignResult = await campaignResponse.json();
    const metaCampaignId = campaignResult.id;

    // Step 2: Create Ad Set
    const targeting = campaign.targeting || {};
    const adSetResponse = await fetch(
      `https://graph.facebook.com/v18.0/${metaAdAccountId}/adsets`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          access_token: accessToken,
          campaign_id: metaCampaignId,
          name: `${campaign.name} - Ad Set`,
          optimization_goal: 'LINK_CLICKS',
          billing_event: 'IMPRESSIONS',
          bid_strategy: 'LOWEST_COST_WITHOUT_CAP',
          daily_budget: Math.round((campaign.budget_amount || 20) * 100), // Convert to cents
          targeting: {
            geo_locations: { countries: ['US'] },
            age_min: targeting.ageRange?.min || 18,
            age_max: targeting.ageRange?.max || 65,
            interests: targeting.interests?.map((i: string) => ({ name: i })) || [],
          },
          status: 'PAUSED',
          start_time: campaign.start_date || new Date().toISOString(),
        }),
      }
    );

    if (!adSetResponse.ok) {
      const error = await adSetResponse.json();
      console.error('Ad set creation failed:', error);
      throw new Error(error.error?.message || 'Failed to create ad set');
    }

    const adSetResult = await adSetResponse.json();
    const metaAdSetId = adSetResult.id;

    // Step 3: Create Ad Creative (if we have creative content)
    const creative = campaign.ad_creative || {};
    let metaCreativeId = null;

    if (creative.primaryText || creative.headline) {
      // Note: In production, you'd need to upload the image first and get an image hash
      // For now, we'll create a link ad creative
      const creativeResponse = await fetch(
        `https://graph.facebook.com/v18.0/${metaAdAccountId}/adcreatives`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            access_token: accessToken,
            name: `${campaign.name} - Creative`,
            object_story_spec: {
              page_id: creative.pageId, // Would need user's page ID
              link_data: {
                message: creative.primaryText || campaign.name,
                link: creative.destinationUrl || 'https://example.com',
                name: creative.headline || campaign.name,
                description: creative.description || '',
                call_to_action: {
                  type: creative.callToAction || 'LEARN_MORE',
                },
              },
            },
          }),
        }
      );

      if (creativeResponse.ok) {
        const creativeResult = await creativeResponse.json();
        metaCreativeId = creativeResult.id;
      }
    }

    // Update campaign with Meta IDs
    await supabase
      .from('social_ad_campaigns')
      .update({
        platform_campaign_id: metaCampaignId,
        platform_adset_id: metaAdSetId,
        platform_ad_id: metaCreativeId,
        status: 'pending',
        updated_at: new Date().toISOString(),
      })
      .eq('id', campaignId);

    return new Response(JSON.stringify({
      success: true,
      metaCampaignId,
      metaAdSetId,
      metaCreativeId,
      message: 'Campaign created successfully and is pending review',
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error publishing ad:', error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : 'Failed to publish ad' 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
