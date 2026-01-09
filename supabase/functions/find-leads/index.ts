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
    const { storeName, storeDescription, storeId, niches, countries, jobTitles, industries } = await req.json();

    const apiKey = Deno.env.get('PERPLEXITY_API_KEY');
    if (!apiKey) {
      console.error('PERPLEXITY_API_KEY not configured');
      return new Response(
        JSON.stringify({ success: false, error: 'Perplexity connector not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Create Supabase client for saving leads
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Build search query based on parameters
    const nicheList = niches?.join(', ') || 'general business';
    const countryList = countries?.join(', ') || 'worldwide';
    const jobTitleList = jobTitles?.join(', ') || 'business owners, entrepreneurs';
    const industryList = industries?.join(', ') || 'various industries';

    const searchQuery = `Find potential business leads and customers for a ${nicheList} business called "${storeName}". 
    Looking for: ${jobTitleList} in ${industryList} industries, located in ${countryList}.
    ${storeDescription ? `Business description: ${storeDescription}` : ''}
    
    IMPORTANT: Only include leads where you can find at least ONE of these contact methods:
    - Public email address (strongly preferred)
    - LinkedIn profile URL
    - Company website with contact form
    
    Provide a list of 10 potential leads with VERIFIED contact information:
    - Name (real person or company name that is publicly available)
    - Title/Role (their actual job title)
    - Company (company they work for or own)
    - Industry
    - Location (City, Country)
    - Why they're a good fit for ${storeName}
    - Contact info: MUST include at least one of: email address, LinkedIn URL, or company website
    
    Search business directories, company About Us pages, LinkedIn public profiles, Crunchbase, and professional networks. 
    Prioritize leads with publicly listed email addresses.`;

    console.log('Searching for leads with query:', searchQuery.substring(0, 200));

    const response = await fetch('https://api.perplexity.ai/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'sonar',
        messages: [
          { 
            role: 'system', 
            content: `You are a B2B lead research assistant. Your job is to find potential business leads and customers based on the criteria provided. Always provide real, publicly available information. Format your response as a JSON array of leads with the following structure:
{
  "idealCustomerProfile": "A brief description of the ideal customer for this business",
  "leads": [
    {
      "name": "Company or Person Name",
      "title": "Job Title or Role",
      "company": "Company Name",
      "industry": "Industry",
      "location": "City, Country",
      "fitReason": "Why they're a good fit",
      "contactInfo": {
        "linkedin": "LinkedIn URL if available",
        "website": "Company website if available",
        "email": "Public email if available"
      }
    }
  ],
  "searchSummary": {
    "totalFound": 10,
    "countries": ["list of countries"],
    "industries": ["list of industries"],
    "jobTitles": ["list of job titles"]
  }
}
Only return valid JSON, no markdown or other text.`
          },
          { role: 'user', content: searchQuery }
        ],
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Perplexity API error:', data);
      return new Response(
        JSON.stringify({ success: false, error: data.error || `Request failed with status ${response.status}` }),
        { status: response.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Extract the content from Perplexity response
    let content = data.choices?.[0]?.message?.content || '';
    const citations = data.citations || [];

    // Strip markdown code blocks if present
    content = content.trim();
    if (content.startsWith('```json')) {
      content = content.slice(7);
    } else if (content.startsWith('```')) {
      content = content.slice(3);
    }
    if (content.endsWith('```')) {
      content = content.slice(0, -3);
    }
    content = content.trim();

    let parsedLeads;
    try {
      // Try to parse the JSON response
      parsedLeads = JSON.parse(content);
      console.log('Successfully parsed leads JSON');
    } catch (e) {
      console.log('Could not parse leads as JSON:', e);
      // Try to extract JSON from the content
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        try {
          parsedLeads = JSON.parse(jsonMatch[0]);
          console.log('Successfully extracted and parsed JSON from content');
        } catch (e2) {
          console.log('Failed to extract JSON:', e2);
          parsedLeads = { 
            rawContent: content,
            idealCustomerProfile: "Unable to parse structured data",
            leads: [],
            searchSummary: { totalFound: 0, countries: [], industries: [], jobTitles: [] }
          };
        }
      } else {
        parsedLeads = { 
          rawContent: content,
          idealCustomerProfile: "Unable to parse structured data",
          leads: [],
          searchSummary: { totalFound: 0, countries: [], industries: [], jobTitles: [] }
        };
      }
    }

    // Save leads to database if storeId is provided
    if (storeId && parsedLeads.leads && parsedLeads.leads.length > 0) {
      // Helper function to check if a value is a real contact (not placeholder text)
      const isValidContact = (value: string | undefined | null): string | null => {
        if (!value) return null;
        const lowerVal = value.toLowerCase().trim();
        // Check for common placeholder phrases
        if (
          lowerVal.includes('not publicly available') ||
          lowerVal.includes('not available') ||
          lowerVal.includes('n/a') ||
          lowerVal.includes('unavailable') ||
          lowerVal.includes('not found') ||
          lowerVal.includes('no email') ||
          lowerVal.includes('no linkedin') ||
          lowerVal === '-' ||
          lowerVal === ''
        ) {
          return null;
        }
        return value;
      };

      // Helper to validate URLs
      const isValidUrl = (url: string | null): string | null => {
        if (!url) return null;
        try {
          // Check if it starts with http/https or is a valid domain pattern
          if (url.startsWith('http://') || url.startsWith('https://')) {
            new URL(url);
            return url;
          }
          // Try adding https
          if (url.includes('.')) {
            new URL('https://' + url);
            return 'https://' + url;
          }
          return null;
        } catch {
          return null;
        }
      };

      // Helper to validate email
      const isValidEmail = (email: string | null): string | null => {
        if (!email) return null;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email) ? email : null;
      };

      const leadsToInsert = parsedLeads.leads.map((lead: any) => {
        const rawEmail = isValidContact(lead.contactInfo?.email);
        const rawLinkedin = isValidContact(lead.contactInfo?.linkedin);
        const rawWebsite = isValidContact(lead.contactInfo?.website);

        return {
          store_id: storeId,
          name: lead.name || 'Unknown',
          title: lead.title || null,
          company: lead.company || null,
          email: isValidEmail(rawEmail),
          linkedin_url: isValidUrl(rawLinkedin),
          website_url: isValidUrl(rawWebsite),
          source: 'AI Search',
          notes: lead.fitReason || null,
          status: 'new',
        };
      });

      const { data: insertedLeads, error: insertError } = await supabase
        .from('leads')
        .insert(leadsToInsert)
        .select();

      if (insertError) {
        console.error('Error saving leads to database:', insertError);
      } else {
        console.log(`Saved ${insertedLeads?.length || 0} leads to database`);
        // Include saved lead IDs in response
        parsedLeads.savedLeads = insertedLeads;
      }
    }

    console.log('Lead search successful');
    return new Response(
      JSON.stringify({ 
        success: true, 
        data: parsedLeads,
        citations 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error finding leads:', error);
    const errorMessage = error instanceof Error ? error.message : 'Failed to find leads';
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
