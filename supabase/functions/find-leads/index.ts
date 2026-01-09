import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { storeName, storeDescription, niches, countries, jobTitles, industries } = await req.json();

    const apiKey = Deno.env.get('PERPLEXITY_API_KEY');
    if (!apiKey) {
      console.error('PERPLEXITY_API_KEY not configured');
      return new Response(
        JSON.stringify({ success: false, error: 'Perplexity connector not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Build search query based on parameters
    const nicheList = niches?.join(', ') || 'general business';
    const countryList = countries?.join(', ') || 'worldwide';
    const jobTitleList = jobTitles?.join(', ') || 'business owners, entrepreneurs';
    const industryList = industries?.join(', ') || 'various industries';

    const searchQuery = `Find potential business leads and customers for a ${nicheList} business called "${storeName}". 
    Looking for: ${jobTitleList} in ${industryList} industries, located in ${countryList}.
    ${storeDescription ? `Business description: ${storeDescription}` : ''}
    
    Provide a list of 10 potential leads with:
    - Name (company or individual if publicly available)
    - Title/Role
    - Company
    - Industry
    - Location
    - Why they're a good fit
    - Public contact info if available (LinkedIn profile URL, company website, or public email)
    
    Focus on finding real, publicly available information from business directories, company websites, and professional networks.`;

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
    const content = data.choices?.[0]?.message?.content;
    const citations = data.citations || [];

    let parsedLeads;
    try {
      // Try to parse the JSON response
      parsedLeads = JSON.parse(content);
    } catch (e) {
      // If parsing fails, return raw content
      console.log('Could not parse leads as JSON, returning raw content');
      parsedLeads = { 
        rawContent: content,
        idealCustomerProfile: "Unable to parse structured data",
        leads: [],
        searchSummary: { totalFound: 0, countries: [], industries: [], jobTitles: [] }
      };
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
