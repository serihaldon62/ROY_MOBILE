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
    const state = url.searchParams.get('state'); // This contains the user_id

    if (!code || !state) {
      throw new Error('Missing code or state parameter');
    }

    console.log('Salesforce OAuth callback received:', { code: code.slice(0, 10) + '...', state });

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get user's Salesforce client credentials
    const { data: settings, error: settingsError } = await supabase
      .from('user_settings')
      .select('salesforce_client_id, salesforce_client_secret')
      .eq('user_id', state)
      .single();

    if (settingsError || !settings?.salesforce_client_id || !settings?.salesforce_client_secret) {
      throw new Error('Salesforce credentials not found. Please save your Client ID and Secret first.');
    }

    // Exchange code for tokens
    const redirectUri = `${supabaseUrl}/functions/v1/salesforce-oauth-callback`;
    
    const tokenResponse = await fetch('https://login.salesforce.com/services/oauth2/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: settings.salesforce_client_id,
        client_secret: settings.salesforce_client_secret,
        redirect_uri: redirectUri,
        code: code,
      }),
    });

    if (!tokenResponse.ok) {
      const error = await tokenResponse.text();
      console.error('Salesforce token exchange error:', error);
      throw new Error('Failed to exchange code for tokens');
    }

    const tokenData = await tokenResponse.json();
    console.log('Salesforce token received:', { 
      instance_url: tokenData.instance_url,
      has_refresh_token: !!tokenData.refresh_token 
    });

    // Save the tokens
    const { error: updateError } = await supabase
      .from('user_settings')
      .update({
        salesforce_refresh_token: tokenData.refresh_token,
        salesforce_instance_url: tokenData.instance_url,
        salesforce_connected: true,
      })
      .eq('user_id', state);

    if (updateError) {
      console.error('Error saving Salesforce tokens:', updateError);
      throw new Error('Failed to save Salesforce tokens');
    }

    // Redirect back to settings page with success message
    const appUrl = Deno.env.get('SUPABASE_URL')?.replace('.supabase.co', '.lovable.app') || 'http://localhost:5173';
    const successUrl = `${appUrl}/settings?salesforce=connected`;
    
    return new Response(null, {
      status: 302,
      headers: {
        ...corsHeaders,
        'Location': successUrl,
      },
    });
  } catch (error: unknown) {
    console.error('Salesforce OAuth callback error:', error);
    
    // Redirect to settings with error
    const appUrl = Deno.env.get('SUPABASE_URL')?.replace('.supabase.co', '.lovable.app') || 'http://localhost:5173';
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    const errorUrl = `${appUrl}/settings?salesforce=error&message=${encodeURIComponent(errorMessage)}`;
    
    return new Response(null, {
      status: 302,
      headers: {
        ...corsHeaders,
        'Location': errorUrl,
      },
    });
  }
});
