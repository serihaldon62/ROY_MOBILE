import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { DashboardSidebar } from "@/components/layout/DashboardSidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useStoreData } from "@/hooks/useStoreData";
import { supabase } from "@/integrations/supabase/client";
import { 
  Users, 
  Search, 
  MapPin, 
  Briefcase, 
  Building2, 
  Globe, 
  Linkedin, 
  Mail, 
  ExternalLink,
  Sparkles,
  Target,
  X,
  Plus
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface Lead {
  name: string;
  title: string;
  company: string;
  industry: string;
  location: string;
  fitReason: string;
  contactInfo: {
    linkedin?: string;
    website?: string;
    email?: string;
  };
}

interface LeadSearchResult {
  idealCustomerProfile: string;
  leads: Lead[];
  searchSummary: {
    totalFound: number;
    countries: string[];
    industries: string[];
    jobTitles: string[];
  };
  rawContent?: string;
}

const defaultCountries = ["India", "United States", "United Kingdom"];
const defaultJobTitles = ["Business Owner", "Entrepreneur", "CEO", "Founder"];
const defaultIndustries = ["E-commerce", "Retail", "Technology", "Fashion"];

export default function Leads() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { store, loading: storeLoading } = useStoreData();
  
  const [isSearching, setIsSearching] = useState(false);
  const [showDialog, setShowDialog] = useState(false);
  const [searchResults, setSearchResults] = useState<LeadSearchResult | null>(null);
  
  // Search parameters
  const [countries, setCountries] = useState<string[]>(defaultCountries);
  const [jobTitles, setJobTitles] = useState<string[]>(defaultJobTitles);
  const [industries, setIndustries] = useState<string[]>(defaultIndustries);
  const [newCountry, setNewCountry] = useState("");
  const [newJobTitle, setNewJobTitle] = useState("");
  const [newIndustry, setNewIndustry] = useState("");

  useEffect(() => {
    // Pre-populate based on store niches if available
    if (store?.niches && store.niches.length > 0) {
      setIndustries(store.niches);
    }
  }, [store]);

  const handleSearch = async () => {
    if (!store) {
      toast({
        title: "No store found",
        description: "Please create a store first to find leads.",
        variant: "destructive",
      });
      return;
    }

    setIsSearching(true);
    setShowDialog(false);

    try {
      const { data, error } = await supabase.functions.invoke('find-leads', {
        body: {
          storeName: store.name,
          storeDescription: store.description || store.ai_generated_description,
          niches: store.niches,
          countries,
          jobTitles,
          industries,
        },
      });

      if (error) throw error;

      if (data.success) {
        setSearchResults(data.data);
        toast({
          title: "Leads found!",
          description: `Found ${data.data.leads?.length || 0} potential leads for your business.`,
        });
      } else {
        throw new Error(data.error || "Failed to find leads");
      }
    } catch (error) {
      console.error('Error finding leads:', error);
      toast({
        title: "Search failed",
        description: error instanceof Error ? error.message : "Failed to search for leads",
        variant: "destructive",
      });
    } finally {
      setIsSearching(false);
    }
  };

  const addTag = (type: 'country' | 'jobTitle' | 'industry', value: string) => {
    if (!value.trim()) return;
    
    switch (type) {
      case 'country':
        if (!countries.includes(value)) setCountries([...countries, value]);
        setNewCountry("");
        break;
      case 'jobTitle':
        if (!jobTitles.includes(value)) setJobTitles([...jobTitles, value]);
        setNewJobTitle("");
        break;
      case 'industry':
        if (!industries.includes(value)) setIndustries([...industries, value]);
        setNewIndustry("");
        break;
    }
  };

  const removeTag = (type: 'country' | 'jobTitle' | 'industry', value: string) => {
    switch (type) {
      case 'country':
        setCountries(countries.filter(c => c !== value));
        break;
      case 'jobTitle':
        setJobTitles(jobTitles.filter(j => j !== value));
        break;
      case 'industry':
        setIndustries(industries.filter(i => i !== value));
        break;
    }
  };

  if (storeLoading) {
    return (
      <div className="flex min-h-screen bg-background">
        <DashboardSidebar />
        <main className="flex-1 p-6">
          <Skeleton className="h-8 w-48 mb-6" />
          <Skeleton className="h-64 w-full" />
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background">
      <DashboardSidebar 
        onboardingCompleted={store?.onboarding_completed || false}
        onboardingPercentage={0}
        storeName={store?.name}
        storeSlug={store?.slug}
        store={store}
      />
      
      <main className="flex-1 p-6 overflow-auto">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-display font-bold text-foreground flex items-center gap-3">
                <Users className="w-8 h-8 text-primary" />
                Find Leads
              </h1>
              <p className="text-muted-foreground mt-1">
                AI-powered lead discovery for your business
              </p>
            </div>

            <Dialog open={showDialog} onOpenChange={setShowDialog}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <Sparkles className="w-4 h-4" />
                  Generate Leads
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <Target className="w-5 h-5 text-primary" />
                    Ideal Customer Profile
                  </DialogTitle>
                  <DialogDescription>
                    Define your ideal customer to find the best leads for {store?.name || 'your business'}
                  </DialogDescription>
                </DialogHeader>

                {/* Store Info */}
                {store && (
                  <div className="bg-muted/50 rounded-lg p-4 mb-4">
                    <p className="text-sm text-muted-foreground">
                      {store.description || store.ai_generated_description || `Finding leads for ${store.name}`}
                    </p>
                  </div>
                )}

                {/* Search Parameters */}
                <div className="space-y-6">
                  {/* Countries */}
                  <div>
                    <Label className="flex items-center gap-2 mb-2">
                      <MapPin className="w-4 h-4" />
                      Countries
                    </Label>
                    <div className="flex flex-wrap gap-2 mb-2">
                      {countries.map(country => (
                        <Badge key={country} variant="secondary" className="gap-1">
                          {country}
                          <X 
                            className="w-3 h-3 cursor-pointer hover:text-destructive" 
                            onClick={() => removeTag('country', country)}
                          />
                        </Badge>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <Input 
                        placeholder="Add country..." 
                        value={newCountry}
                        onChange={(e) => setNewCountry(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && addTag('country', newCountry)}
                      />
                      <Button 
                        type="button" 
                        variant="outline" 
                        size="icon"
                        onClick={() => addTag('country', newCountry)}
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Job Titles */}
                  <div>
                    <Label className="flex items-center gap-2 mb-2">
                      <Briefcase className="w-4 h-4" />
                      Job Titles
                    </Label>
                    <div className="flex flex-wrap gap-2 mb-2">
                      {jobTitles.map(title => (
                        <Badge key={title} variant="secondary" className="gap-1">
                          {title}
                          <X 
                            className="w-3 h-3 cursor-pointer hover:text-destructive" 
                            onClick={() => removeTag('jobTitle', title)}
                          />
                        </Badge>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <Input 
                        placeholder="Add job title..." 
                        value={newJobTitle}
                        onChange={(e) => setNewJobTitle(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && addTag('jobTitle', newJobTitle)}
                      />
                      <Button 
                        type="button" 
                        variant="outline" 
                        size="icon"
                        onClick={() => addTag('jobTitle', newJobTitle)}
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Industries */}
                  <div>
                    <Label className="flex items-center gap-2 mb-2">
                      <Building2 className="w-4 h-4" />
                      Industries
                    </Label>
                    <div className="flex flex-wrap gap-2 mb-2">
                      {industries.map(industry => (
                        <Badge key={industry} variant="secondary" className="gap-1">
                          {industry}
                          <X 
                            className="w-3 h-3 cursor-pointer hover:text-destructive" 
                            onClick={() => removeTag('industry', industry)}
                          />
                        </Badge>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <Input 
                        placeholder="Add industry..." 
                        value={newIndustry}
                        onChange={(e) => setNewIndustry(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && addTag('industry', newIndustry)}
                      />
                      <Button 
                        type="button" 
                        variant="outline" 
                        size="icon"
                        onClick={() => addTag('industry', newIndustry)}
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Summary */}
                  <div className="flex items-center gap-4 text-sm text-muted-foreground border-t pt-4">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      {countries.length} countries
                    </span>
                    <span className="flex items-center gap-1">
                      <Briefcase className="w-4 h-4" />
                      {jobTitles.length} job titles
                    </span>
                    <span className="flex items-center gap-1">
                      <Building2 className="w-4 h-4" />
                      {industries.length} industries
                    </span>
                  </div>

                  <Button 
                    className="w-full gap-2" 
                    size="lg"
                    onClick={handleSearch}
                    disabled={isSearching}
                  >
                    {isSearching ? (
                      <>
                        <Search className="w-4 h-4 animate-spin" />
                        Searching...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        Generate Leads
                      </>
                    )}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {/* Loading State */}
          {isSearching && (
            <div className="grid gap-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <Card key={i}>
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <Skeleton className="w-12 h-12 rounded-full" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-5 w-48" />
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-4 w-full" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Results */}
          {!isSearching && searchResults && (
            <div className="space-y-6">
              {/* Ideal Customer Profile */}
              {searchResults.idealCustomerProfile && (
                <Card className="bg-primary/5 border-primary/20">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <Target className="w-5 h-5 text-primary" />
                      Ideal Customer Profile
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">{searchResults.idealCustomerProfile}</p>
                    
                    {searchResults.searchSummary && (
                      <div className="flex flex-wrap gap-4 mt-4 text-sm">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-4 h-4 text-primary" />
                          {searchResults.searchSummary.countries?.length || 0} countries
                        </span>
                        <span className="flex items-center gap-1">
                          <Briefcase className="w-4 h-4 text-primary" />
                          {searchResults.searchSummary.jobTitles?.length || 0} job titles
                        </span>
                        <span className="flex items-center gap-1">
                          <Building2 className="w-4 h-4 text-primary" />
                          {searchResults.searchSummary.industries?.length || 0} industries
                        </span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Lead Cards */}
              {searchResults.leads && searchResults.leads.length > 0 ? (
                <div className="grid gap-4">
                  {searchResults.leads.map((lead, index) => (
                    <Card key={index} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-start gap-4">
                            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                              <Users className="w-6 h-6 text-primary" />
                            </div>
                            <div>
                              <h3 className="font-semibold text-foreground">{lead.name}</h3>
                              <p className="text-sm text-muted-foreground">
                                {lead.title} at {lead.company}
                              </p>
                              <div className="flex flex-wrap gap-2 mt-2">
                                <Badge variant="outline" className="gap-1">
                                  <Building2 className="w-3 h-3" />
                                  {lead.industry}
                                </Badge>
                                <Badge variant="outline" className="gap-1">
                                  <MapPin className="w-3 h-3" />
                                  {lead.location}
                                </Badge>
                              </div>
                              <p className="text-sm text-muted-foreground mt-3">
                                {lead.fitReason}
                              </p>
                            </div>
                          </div>
                          
                          {/* Contact Links */}
                          <div className="flex gap-2">
                            {lead.contactInfo?.linkedin && (
                              <a 
                                href={lead.contactInfo.linkedin} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="p-2 rounded-lg bg-[#0077B5]/10 text-[#0077B5] hover:bg-[#0077B5]/20 transition-colors"
                              >
                                <Linkedin className="w-5 h-5" />
                              </a>
                            )}
                            {lead.contactInfo?.website && (
                              <a 
                                href={lead.contactInfo.website} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="p-2 rounded-lg bg-muted hover:bg-muted/80 transition-colors"
                              >
                                <Globe className="w-5 h-5" />
                              </a>
                            )}
                            {lead.contactInfo?.email && (
                              <a 
                                href={`mailto:${lead.contactInfo.email}`}
                                className="p-2 rounded-lg bg-muted hover:bg-muted/80 transition-colors"
                              >
                                <Mail className="w-5 h-5" />
                              </a>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : searchResults.rawContent ? (
                <Card>
                  <CardHeader>
                    <CardTitle>Search Results</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="whitespace-pre-wrap text-muted-foreground">{searchResults.rawContent}</p>
                  </CardContent>
                </Card>
              ) : null}
            </div>
          )}

          {/* Empty State */}
          {!isSearching && !searchResults && (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-16">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                  <Search className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-2">
                  Find Your Ideal Customers
                </h3>
                <p className="text-muted-foreground text-center max-w-md mb-6">
                  Use AI-powered search to discover potential leads based on your business profile and target audience.
                </p>
                <Button onClick={() => setShowDialog(true)} className="gap-2">
                  <Sparkles className="w-4 h-4" />
                  Get Started
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
