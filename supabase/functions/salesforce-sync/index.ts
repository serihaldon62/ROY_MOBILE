import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface SalesforceTokenResponse {
  access_token: string;
  instance_url: string;
  refresh_token?: string;
}

async function getAccessToken(
  clientId: string,
  clientSecret: string,
  refreshToken: string
): Promise<SalesforceTokenResponse> {
  const response = await fetch('https://login.salesforce.com/services/oauth2/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    console.error('Salesforce token error:', error);
    throw new Error('Failed to get Salesforce access token');
  }

  return response.json();
}

async function syncCustomerToSalesforce(
  accessToken: string,
  instanceUrl: string,
  customer: any
) {
  // Check if contact exists by email
  const searchResponse = await fetch(
    `${instanceUrl}/services/data/v58.0/query?q=SELECT+Id+FROM+Contact+WHERE+Email='${encodeURIComponent(customer.email)}'`,
    {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    }
  );

  const searchResult = await searchResponse.json();
  
  const contactData = {
    FirstName: customer.name.split(' ')[0] || customer.name,
    LastName: customer.name.split(' ').slice(1).join(' ') || 'Unknown',
    Email: customer.email,
    Phone: customer.phone || null,
    MailingStreet: customer.address?.street || null,
    MailingCity: customer.address?.city || null,
    MailingState: customer.address?.state || null,
    MailingPostalCode: customer.address?.pincode || null,
    Description: customer.notes || null,
  };

  if (searchResult.records && searchResult.records.length > 0) {
    // Update existing contact
    const contactId = searchResult.records[0].Id;
    const updateResponse = await fetch(
      `${instanceUrl}/services/data/v58.0/sobjects/Contact/${contactId}`,
      {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(contactData),
      }
    );
    
    if (!updateResponse.ok) {
      const error = await updateResponse.text();
      console.error('Salesforce update error:', error);
      throw new Error('Failed to update contact in Salesforce');
    }
    
    return { action: 'updated', id: contactId };
  } else {
    // Create new contact
    const createResponse = await fetch(
      `${instanceUrl}/services/data/v58.0/sobjects/Contact`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(contactData),
      }
    );
    
    if (!createResponse.ok) {
      const error = await createResponse.text();
      console.error('Salesforce create error:', error);
      throw new Error('Failed to create contact in Salesforce');
    }
    
    const result = await createResponse.json();
    return { action: 'created', id: result.id };
  }
}

async function syncOrderToSalesforce(
  accessToken: string,
  instanceUrl: string,
  order: any,
  contactId: string
) {
  // Create an Opportunity for the order
  const opportunityData = {
    Name: `Order ${order.id.slice(0, 8)} - ${order.customer_name}`,
    StageName: order.status === 'delivered' ? 'Closed Won' : 'Prospecting',
    CloseDate: order.created_at.split('T')[0],
    Amount: order.total,
    Description: `Order ID: ${order.id}\nItems: ${JSON.stringify(order.items)}\nPayment Status: ${order.payment_status}`,
    ContactId: contactId,
  };

  const createResponse = await fetch(
    `${instanceUrl}/services/data/v58.0/sobjects/Opportunity`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(opportunityData),
    }
  );
  
  if (!createResponse.ok) {
    const error = await createResponse.text();
    console.error('Salesforce opportunity error:', error);
    throw new Error('Failed to create opportunity in Salesforce');
  }
  
  const result = await createResponse.json();
  return { action: 'created', id: result.id };
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const authHeader = req.headers.get('authorization');
    if (!authHeader) {
      throw new Error('Missing authorization header');
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(
      authHeader.replace('Bearer ', '')
    );
    if (authError || !user) {
      throw new Error('Unauthorized');
    }

    const { action, data } = await req.json();
    console.log('Salesforce sync request:', { action, userId: user.id });

    // Get user's Salesforce credentials
    const { data: settings, error: settingsError } = await supabase
      .from('user_settings')
      .select('salesforce_client_id, salesforce_client_secret, salesforce_refresh_token, salesforce_instance_url')
      .eq('user_id', user.id)
      .single();

    if (settingsError || !settings) {
      throw new Error('Salesforce settings not found');
    }

    if (!settings.salesforce_client_id || !settings.salesforce_client_secret || !settings.salesforce_refresh_token) {
      throw new Error('Salesforce not configured. Please complete OAuth setup.');
    }

    // Get access token
    const tokenData = await getAccessToken(
      settings.salesforce_client_id,
      settings.salesforce_client_secret,
      settings.salesforce_refresh_token
    );

    const accessToken = tokenData.access_token;
    const instanceUrl = settings.salesforce_instance_url || tokenData.instance_url;

    let result;

    switch (action) {
      case 'sync_customer':
        result = await syncCustomerToSalesforce(accessToken, instanceUrl, data);
        break;

      case 'sync_order':
        // First sync/find the customer
        const customerResult = await syncCustomerToSalesforce(accessToken, instanceUrl, {
          name: data.customer_name,
          email: data.customer_email,
          phone: data.customer_phone,
          address: data.shipping_address,
        });
        // Then create the opportunity
        result = await syncOrderToSalesforce(accessToken, instanceUrl, data, customerResult.id);
        break;

      case 'sync_all_customers':
        // Get all customers for the user's store
        const { data: store } = await supabase
          .from('stores')
          .select('id')
          .eq('user_id', user.id)
          .single();

        if (!store) {
          throw new Error('Store not found');
        }

        const { data: customers } = await supabase
          .from('customers')
          .select('*')
          .eq('store_id', store.id);

        const syncResults = [];
        for (const customer of customers || []) {
          try {
            const res = await syncCustomerToSalesforce(accessToken, instanceUrl, customer);
            syncResults.push({ customer_id: customer.id, ...res });
          } catch (e: unknown) {
            const errorMessage = e instanceof Error ? e.message : 'Unknown error';
            syncResults.push({ customer_id: customer.id, error: errorMessage });
          }
        }
        result = { synced: syncResults.length, results: syncResults };
        break;

      default:
        throw new Error('Invalid action');
    }

    console.log('Salesforce sync result:', result);

    return new Response(JSON.stringify({ success: true, result }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error: unknown) {
    console.error('Salesforce sync error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
