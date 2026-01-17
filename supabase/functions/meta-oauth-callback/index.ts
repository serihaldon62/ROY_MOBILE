import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const code = url.searchParams.get('code');
    const state = url.searchParams.get('state');
    const error = url.searchParams.get('error');

    if (error) {
      console.error('OAuth error:', error);
      return Response.redirect(`${Deno.env.get('SITE_URL') || 'https://growglobal.cloud'}/social-ads?error=${encodeURIComponent(error)}`);
    }

    if (!code || !state) {
      return Response.redirect(`${Deno.env.get('SITE_URL') || 'https://growglobal.cloud'}/social-ads?error=missing_params`);
    }

    // Parse state (contains user_id, store_id, and optional redirect)
    let stateData;
    try {
      stateData = JSON.parse(atob(state));
    } catch {
      return Response.redirect(`${Deno.env.get('SITE_URL') || 'https://growglobal.cloud'}/social-ads?error=invalid_state`);
    }

    const { user_id, store_id, redirect_to } = stateData;
    const redirectPath = redirect_to === 'migrate' ? '/migrate?meta_connected=true' : '/social-ads?success=true';

    // Exchange code for access token
    const META_APP_ID = Deno.env.get('META_APP_ID');
    const META_APP_SECRET = Deno.env.get('META_APP_SECRET');
    const redirectUri = `${Deno.env.get('SUPABASE_URL')}/functions/v1/meta-oauth-callback`;

    const tokenResponse = await fetch(
      `https://graph.facebook.com/v18.0/oauth/access_token?` +
      `client_id=${META_APP_ID}&` +
      `redirect_uri=${encodeURIComponent(redirectUri)}&` +
      `client_secret=${META_APP_SECRET}&` +
      `code=${code}`
    );

    if (!tokenResponse.ok) {
      const error = await tokenResponse.text();
      console.error('Token exchange failed:', error);
      return Response.redirect(`${Deno.env.get('SITE_URL') || 'https://growglobal.cloud'}/social-ads?error=token_exchange_failed`);
    }

    const tokenData = await tokenResponse.json();
    const accessToken = tokenData.access_token;

    // Get long-lived token
    const longLivedResponse = await fetch(
      `https://graph.facebook.com/v18.0/oauth/access_token?` +
      `grant_type=fb_exchange_token&` +
      `client_id=${META_APP_ID}&` +
      `client_secret=${META_APP_SECRET}&` +
      `fb_exchange_token=${accessToken}`
    );

    let longLivedToken = accessToken;
    let expiresIn = 3600;
    if (longLivedResponse.ok) {
      const longLivedData = await longLivedResponse.json();
      longLivedToken = longLivedData.access_token;
      expiresIn = longLivedData.expires_in || 5184000; // 60 days default
    }

    // Get ad accounts
    const adAccountsResponse = await fetch(
      `https://graph.facebook.com/v18.0/me/adaccounts?access_token=${longLivedToken}&fields=id,name,account_status`
    );

    if (!adAccountsResponse.ok) {
      console.error('Failed to get ad accounts');
      return Response.redirect(`${Deno.env.get('SITE_URL') || 'https://growglobal.cloud'}/social-ads?error=no_ad_accounts`);
    }

    const adAccountsData = await adAccountsResponse.json();
    const adAccounts = adAccountsData.data || [];

    if (adAccounts.length === 0) {
      return Response.redirect(`${Deno.env.get('SITE_URL') || 'https://growglobal.cloud'}/social-ads?error=no_ad_accounts`);
    }

    // Store ad account connection
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    // Store first ad account (or all if needed)
    const primaryAccount = adAccounts[0];
    const tokenExpiresAt = new Date(Date.now() + expiresIn * 1000).toISOString();

    const { error: insertError } = await supabase
      .from('social_ad_accounts')
      .upsert({
        user_id,
        store_id,
        platform: 'meta',
        account_id: primaryAccount.id,
        account_name: primaryAccount.name,
        access_token: longLivedToken,
        token_expires_at: tokenExpiresAt,
        permissions: ['ads_management', 'ads_read', 'business_management'],
        is_active: true,
      }, {
        onConflict: 'user_id,platform,account_id',
      });

    if (insertError) {
      console.error('Failed to store ad account:', insertError);
      return Response.redirect(`${Deno.env.get('SITE_URL') || 'https://growglobal.cloud'}/social-ads?error=storage_failed`);
    }

    return Response.redirect(`${Deno.env.get('SITE_URL') || 'https://growglobal.cloud'}${redirectPath}&account=${encodeURIComponent(primaryAccount.name)}`);
  } catch (error) {
    console.error('OAuth callback error:', error);
    return Response.redirect(`${Deno.env.get('SITE_URL') || 'https://growglobal.cloud'}/social-ads?error=unknown`);
  }
});
