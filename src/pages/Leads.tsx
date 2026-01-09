import { useState, useEffect } from "react";
import { DashboardSidebar } from "@/components/layout/DashboardSidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useStoreData } from "@/hooks/useStoreData";
import { supabase } from "@/integrations/supabase/client";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Users, 
  Search, 
  MapPin, 
  Briefcase, 
  Building2, 
  Linkedin, 
  Mail, 
  Sparkles,
  Target,
  X,
  Plus,
  Check,
  Save,
  Send,
  Globe
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface DBLead {
  id: string;
  store_id: string;
  name: string;
  title: string | null;
  company: string | null;
  email: string | null;
  linkedin_url: string | null;
  website_url: string | null;
  source: string | null;
  notes: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}

interface PreviewLead {
  name: string;
  title: string | null;
  company: string | null;
  email: string | null;
  linkedin_url: string | null;
  website_url: string | null;
  source: string | null;
  notes: string | null;
  industry: string | null;
  location: string | null;
  selected: boolean;
}

// Helper to check if a contact value is valid (not placeholder text)
const isValidContact = (value: string | null | undefined): boolean => {
  if (!value) return false;
  const lowerVal = value.toLowerCase().trim();
  if (
    lowerVal.includes('not publicly available') ||
    lowerVal.includes('not available') ||
    lowerVal.includes('n/a') ||
    lowerVal.includes('unavailable') ||
    lowerVal.includes('not found') ||
    lowerVal === '-' ||
    lowerVal === ''
  ) {
    return false;
  }
  return true;
};

// Helper to check if it's a valid URL
const isValidUrl = (url: string | null | undefined): boolean => {
  if (!url || !isValidContact(url)) return false;
  return url.startsWith('http://') || url.startsWith('https://') || url.includes('linkedin.com');
};

// Helper to check if it's a valid email
const isValidEmail = (email: string | null | undefined): boolean => {
  if (!email || !isValidContact(email)) return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Predefined options for dropdowns
const countryOptions = [
  "India", "United States", "United Kingdom", "Canada", "Australia",
  "Germany", "France", "Singapore", "UAE", "Netherlands", "Japan"
];

const jobTitleOptions = [
  "CEO", "Founder", "Co-Founder", "CTO", "CMO", "CFO",
  "Business Owner", "Entrepreneur", "Director", "VP Sales",
  "Marketing Manager", "Head of Operations", "Product Manager"
];

const industryOptions = [
  "E-commerce", "Retail", "Technology", "SaaS", "Fashion", "Food & Beverage",
  "Healthcare", "Education", "Finance", "Real Estate", "Manufacturing",
  "Hospitality", "Consulting", "Marketing & Advertising", "Logistics"
];

export default function Leads() {
  const { toast } = useToast();
  const { store, loading: storeLoading } = useStoreData();
  
  const [isSearching, setIsSearching] = useState(false);
  const [showDialog, setShowDialog] = useState(false);
  const [leads, setLeads] = useState<DBLead[]>([]);
  const [loadingLeads, setLoadingLeads] = useState(true);
  
  // Email drawer state
  const [selectedLead, setSelectedLead] = useState<DBLead | null>(null);
  const [emailSubject, setEmailSubject] = useState("");
  const [emailMessage, setEmailMessage] = useState("");
  const [sendingEmail, setSendingEmail] = useState(false);
  
  // Search parameters
  const [countries, setCountries] = useState<string[]>(["India", "United States"]);
  const [jobTitles, setJobTitles] = useState<string[]>(["CEO", "Founder"]);
  const [industries, setIndustries] = useState<string[]>([]);
  const [customCountry, setCustomCountry] = useState("");
  const [customJobTitle, setCustomJobTitle] = useState("");
  const [customIndustry, setCustomIndustry] = useState("");
  
  // Preview leads state (before saving)
  const [previewLeads, setPreviewLeads] = useState<PreviewLead[]>([]);
  const [showPreview, setShowPreview] = useState(false);
  const [savingLeads, setSavingLeads] = useState(false);

  // Fetch saved leads
  const fetchLeads = async () => {
    if (!store?.id) return;
    
    setLoadingLeads(true);
    try {
      const { data, error } = await supabase
        .from('leads')
        .select('*')
        .eq('store_id', store.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setLeads(data || []);
    } catch (error) {
      console.error('Error fetching leads:', error);
    } finally {
      setLoadingLeads(false);
    }
  };

  useEffect(() => {
    if (store?.niches && store.niches.length > 0) {
      setIndustries(store.niches);
    }
  }, [store]);

  useEffect(() => {
    if (store?.id) {
      fetchLeads();
    }
  }, [store?.id]);

  const handleSearch = async () => {
    if (!store) {
      toast({
        title: "No store found",
        description: "Please create a store first to find leads.",
        variant: "destructive",
      });
      return;
    }

    if (countries.length === 0 || jobTitles.length === 0 || industries.length === 0) {
      toast({
        title: "Missing criteria",
        description: "Please select at least one country, job title, and industry.",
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
          storeId: store.id,
          niches: store.niches,
          countries,
          jobTitles,
          industries,
        },
      });

      if (error) throw error;

      if (data.success && data.data.processedLeads) {
        const leadsWithSelection = data.data.processedLeads.map((lead: any) => ({
          ...lead,
          selected: true, // Select all by default
        }));
        setPreviewLeads(leadsWithSelection);
        setShowPreview(true);
        toast({
          title: "Leads found!",
          description: `Found ${leadsWithSelection.length} potential leads. Review and save the ones you want.`,
        });
      } else {
        throw new Error(data.error || "No leads found");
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

  const toggleLeadSelection = (index: number) => {
    setPreviewLeads(prev => prev.map((lead, i) => 
      i === index ? { ...lead, selected: !lead.selected } : lead
    ));
  };

  const selectAllLeads = () => {
    setPreviewLeads(prev => prev.map(lead => ({ ...lead, selected: true })));
  };

  const deselectAllLeads = () => {
    setPreviewLeads(prev => prev.map(lead => ({ ...lead, selected: false })));
  };

  const handleSaveSelectedLeads = async () => {
    if (!store?.id) return;
    
    const selectedLeads = previewLeads.filter(lead => lead.selected);
    if (selectedLeads.length === 0) {
      toast({
        title: "No leads selected",
        description: "Please select at least one lead to save.",
        variant: "destructive",
      });
      return;
    }

    setSavingLeads(true);
    try {
      const leadsToInsert = selectedLeads.map(lead => ({
        store_id: store.id,
        name: lead.name,
        title: lead.title,
        company: lead.company,
        email: lead.email,
        linkedin_url: lead.linkedin_url,
        website_url: lead.website_url,
        source: lead.source,
        notes: lead.notes,
        status: 'new',
      }));

      const { error } = await supabase.from('leads').insert(leadsToInsert);
      if (error) throw error;

      toast({
        title: "Leads saved!",
        description: `Successfully saved ${selectedLeads.length} leads.`,
      });
      setShowPreview(false);
      setPreviewLeads([]);
      await fetchLeads();
    } catch (error) {
      console.error('Error saving leads:', error);
      toast({
        title: "Failed to save leads",
        description: error instanceof Error ? error.message : "Failed to save leads",
        variant: "destructive",
      });
    } finally {
      setSavingLeads(false);
    }
  };

  const handleReachOut = (lead: DBLead) => {
    setSelectedLead(lead);
    setEmailSubject(`Partnership Opportunity with ${store?.name || 'our company'}`);
    setEmailMessage(`Hi ${lead.name.split(' ')[0]},

I came across your profile and thought there might be an excellent opportunity for collaboration.

${store?.description || store?.ai_generated_description || ''}

Would you be open to a quick call to explore this further?

Best regards`);
  };

  const handleSendEmail = async () => {
    if (!selectedLead || !emailSubject || !emailMessage) return;

    setSendingEmail(true);
    try {
      const { data, error } = await supabase.functions.invoke('send-lead-email', {
        body: {
          leadId: selectedLead.id,
          subject: emailSubject,
          message: emailMessage,
          fromName: store?.name || 'Your Store',
        },
      });

      if (error) throw error;

      if (data.success) {
        toast({
          title: "Email sent!",
          description: `Successfully reached out to ${selectedLead.name}`,
        });
        setSelectedLead(null);
        setEmailSubject("");
        setEmailMessage("");
        await fetchLeads();
      } else {
        throw new Error(data.error || "Failed to send email");
      }
    } catch (error) {
      console.error('Error sending email:', error);
      toast({
        title: "Failed to send email",
        description: error instanceof Error ? error.message : "Failed to send email",
        variant: "destructive",
      });
    } finally {
      setSendingEmail(false);
    }
  };

  const addFromDropdown = (type: 'country' | 'jobTitle' | 'industry', value: string) => {
    if (!value) return;
    switch (type) {
      case 'country':
        if (!countries.includes(value)) setCountries([...countries, value]);
        break;
      case 'jobTitle':
        if (!jobTitles.includes(value)) setJobTitles([...jobTitles, value]);
        break;
      case 'industry':
        if (!industries.includes(value)) setIndustries([...industries, value]);
        break;
    }
  };

  const addCustomTag = (type: 'country' | 'jobTitle' | 'industry') => {
    switch (type) {
      case 'country':
        if (customCountry.trim() && !countries.includes(customCountry.trim())) {
          setCountries([...countries, customCountry.trim()]);
          setCustomCountry("");
        }
        break;
      case 'jobTitle':
        if (customJobTitle.trim() && !jobTitles.includes(customJobTitle.trim())) {
          setJobTitles([...jobTitles, customJobTitle.trim()]);
          setCustomJobTitle("");
        }
        break;
      case 'industry':
        if (customIndustry.trim() && !industries.includes(customIndustry.trim())) {
          setIndustries([...industries, customIndustry.trim()]);
          setCustomIndustry("");
        }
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new': return 'bg-blue-100 text-blue-700';
      case 'contacted': return 'bg-green-100 text-green-700';
      case 'responded': return 'bg-purple-100 text-purple-700';
      case 'converted': return 'bg-emerald-100 text-emerald-700';
      default: return 'bg-gray-100 text-gray-700';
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
        <div className="max-w-7xl mx-auto">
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
                    Define your ideal customer to find leads with verified contact info
                  </DialogDescription>
                </DialogHeader>

                {store && (
                  <div className="bg-muted/50 rounded-lg p-4 mb-4">
                    <p className="text-sm text-muted-foreground">
                      {store.description || store.ai_generated_description || `Finding leads for ${store.name}`}
                    </p>
                  </div>
                )}

                <div className="space-y-6">
                  {/* Countries */}
                  <div>
                    <Label className="flex items-center gap-2 mb-2">
                      <MapPin className="w-4 h-4" />
                      Target Countries
                    </Label>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {countries.map(country => (
                        <Badge key={country} variant="secondary" className="gap-1 py-1">
                          {country}
                          <X 
                            className="w-3 h-3 cursor-pointer hover:text-destructive" 
                            onClick={() => removeTag('country', country)}
                          />
                        </Badge>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <Select onValueChange={(v) => addFromDropdown('country', v)}>
                        <SelectTrigger className="flex-1">
                          <SelectValue placeholder="Select a country..." />
                        </SelectTrigger>
                        <SelectContent>
                          {countryOptions.filter(c => !countries.includes(c)).map(country => (
                            <SelectItem key={country} value={country}>{country}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Input 
                        placeholder="Or type custom..." 
                        value={customCountry}
                        onChange={(e) => setCustomCountry(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && addCustomTag('country')}
                        className="w-40"
                      />
                      <Button 
                        type="button" 
                        variant="outline" 
                        size="icon"
                        onClick={() => addCustomTag('country')}
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Job Titles */}
                  <div>
                    <Label className="flex items-center gap-2 mb-2">
                      <Briefcase className="w-4 h-4" />
                      Target Job Titles
                    </Label>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {jobTitles.map(title => (
                        <Badge key={title} variant="secondary" className="gap-1 py-1">
                          {title}
                          <X 
                            className="w-3 h-3 cursor-pointer hover:text-destructive" 
                            onClick={() => removeTag('jobTitle', title)}
                          />
                        </Badge>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <Select onValueChange={(v) => addFromDropdown('jobTitle', v)}>
                        <SelectTrigger className="flex-1">
                          <SelectValue placeholder="Select a job title..." />
                        </SelectTrigger>
                        <SelectContent>
                          {jobTitleOptions.filter(j => !jobTitles.includes(j)).map(title => (
                            <SelectItem key={title} value={title}>{title}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Input 
                        placeholder="Or type custom..." 
                        value={customJobTitle}
                        onChange={(e) => setCustomJobTitle(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && addCustomTag('jobTitle')}
                        className="w-40"
                      />
                      <Button 
                        type="button" 
                        variant="outline" 
                        size="icon"
                        onClick={() => addCustomTag('jobTitle')}
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Industries */}
                  <div>
                    <Label className="flex items-center gap-2 mb-2">
                      <Building2 className="w-4 h-4" />
                      Target Industries
                    </Label>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {industries.map(industry => (
                        <Badge key={industry} variant="secondary" className="gap-1 py-1">
                          {industry}
                          <X 
                            className="w-3 h-3 cursor-pointer hover:text-destructive" 
                            onClick={() => removeTag('industry', industry)}
                          />
                        </Badge>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <Select onValueChange={(v) => addFromDropdown('industry', v)}>
                        <SelectTrigger className="flex-1">
                          <SelectValue placeholder="Select an industry..." />
                        </SelectTrigger>
                        <SelectContent>
                          {industryOptions.filter(i => !industries.includes(i)).map(industry => (
                            <SelectItem key={industry} value={industry}>{industry}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Input 
                        placeholder="Or type custom..." 
                        value={customIndustry}
                        onChange={(e) => setCustomIndustry(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && addCustomTag('industry')}
                        className="w-40"
                      />
                      <Button 
                        type="button" 
                        variant="outline" 
                        size="icon"
                        onClick={() => addCustomTag('industry')}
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

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-blue-700">
                    <strong>Tip:</strong> We prioritize finding leads with verified email addresses and LinkedIn profiles so you can reach out directly.
                  </div>

                  <Button 
                    className="w-full gap-2" 
                    size="lg"
                    onClick={handleSearch}
                    disabled={isSearching || countries.length === 0 || jobTitles.length === 0 || industries.length === 0}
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
            <Card className="mb-6">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <Search className="w-6 h-6 text-primary animate-spin" />
                  <div>
                    <p className="font-medium">Searching for leads with verified contact info...</p>
                    <p className="text-sm text-muted-foreground">This may take a moment</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Preview Leads for Selection */}
          {showPreview && previewLeads.length > 0 && (
            <Card className="mb-6 border-primary/20">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-primary" />
                    Review Found Leads ({previewLeads.filter(l => l.selected).length}/{previewLeads.length} selected)
                  </span>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={selectAllLeads}>
                      Select All
                    </Button>
                    <Button variant="outline" size="sm" onClick={deselectAllLeads}>
                      Deselect All
                    </Button>
                  </div>
                </CardTitle>
                <CardDescription>
                  Click on leads to select/deselect. Only selected leads will be saved.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-[400px] overflow-y-auto">
                  {previewLeads.map((lead, index) => (
                    <div
                      key={index}
                      onClick={() => toggleLeadSelection(index)}
                      className={`p-4 rounded-lg border cursor-pointer transition-all ${
                        lead.selected 
                          ? 'border-primary bg-primary/5 shadow-sm' 
                          : 'border-border bg-muted/30 opacity-60'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`mt-1 w-5 h-5 rounded border-2 flex items-center justify-center ${
                          lead.selected ? 'border-primary bg-primary' : 'border-muted-foreground'
                        }`}>
                          {lead.selected && <Check className="w-3 h-3 text-primary-foreground" />}
                        </div>
                        <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-2">
                          <div>
                            <p className="font-medium">{lead.name}</p>
                            <p className="text-sm text-muted-foreground">{lead.title || 'No title'}</p>
                          </div>
                          <div>
                            <p className="text-sm">{lead.company || '-'}</p>
                            <p className="text-xs text-muted-foreground">{lead.location || '-'}</p>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {isValidEmail(lead.email) && (
                              <Badge variant="secondary" className="gap-1 text-xs">
                                <Mail className="w-3 h-3" /> Email
                              </Badge>
                            )}
                            {isValidUrl(lead.linkedin_url) && (
                              <Badge variant="secondary" className="gap-1 text-xs">
                                <Linkedin className="w-3 h-3" /> LinkedIn
                              </Badge>
                            )}
                            {isValidUrl(lead.website_url) && (
                              <Badge variant="secondary" className="gap-1 text-xs">
                                <Globe className="w-3 h-3" /> Website
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                      {lead.notes && (
                        <p className="mt-2 ml-8 text-xs text-muted-foreground">{lead.notes}</p>
                      )}
                    </div>
                  ))}
                </div>
                <div className="flex gap-3 mt-4 pt-4 border-t">
                  <Button 
                    onClick={handleSaveSelectedLeads} 
                    disabled={savingLeads || previewLeads.filter(l => l.selected).length === 0}
                    className="gap-2"
                  >
                    {savingLeads ? (
                      <>
                        <Search className="w-4 h-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        Save {previewLeads.filter(l => l.selected).length} Leads
                      </>
                    )}
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => { setShowPreview(false); setPreviewLeads([]); }}
                  >
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Leads Table */}
          {!loadingLeads && leads.length > 0 ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Saved Leads ({leads.length})</span>
                </CardTitle>
                <CardDescription>
                  Your discovered leads from AI-powered search
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Title</TableHead>
                      <TableHead>Company</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>LinkedIn</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {leads.map((lead) => (
                      <TableRow key={lead.id}>
                        <TableCell className="font-medium">{lead.name}</TableCell>
                        <TableCell className="text-muted-foreground">{lead.title || '-'}</TableCell>
                        <TableCell>{lead.company || '-'}</TableCell>
                        <TableCell>
                          {isValidEmail(lead.email) ? (
                            <a 
                              href={`mailto:${lead.email}`}
                              className="text-primary hover:underline text-sm"
                              title={lead.email || ''}
                            >
                              {lead.email}
                            </a>
                          ) : (
                            <span className="text-muted-foreground text-sm">-</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {isValidUrl(lead.linkedin_url) ? (
                            <a 
                              href={lead.linkedin_url!.startsWith('http') ? lead.linkedin_url! : `https://${lead.linkedin_url}`} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-[#0077B5] hover:underline text-sm"
                            >
                              <Linkedin className="w-4 h-4" />
                              Profile
                            </a>
                          ) : (
                            <span className="text-muted-foreground text-sm">-</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(lead.status)}>
                            {lead.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          {isValidEmail(lead.email) ? (
                            <Button 
                              size="sm" 
                              variant="default"
                              className="gap-1"
                              onClick={() => handleReachOut(lead)}
                            >
                              <Send className="w-3 h-3" />
                              Reach Out
                            </Button>
                          ) : (
                            <Button 
                              size="sm" 
                              variant="ghost"
                              className="gap-1 opacity-50"
                              disabled
                              title="No valid email available"
                            >
                              <Send className="w-3 h-3" />
                              No Email
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          ) : loadingLeads ? (
            <Card>
              <CardContent className="p-6">
                <Skeleton className="h-64 w-full" />
              </CardContent>
            </Card>
          ) : (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-16">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                  <Search className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-2">
                  Find Your Ideal Customers
                </h3>
                <p className="text-muted-foreground text-center max-w-md mb-6">
                  Use AI-powered search to discover potential leads with verified contact information.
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

      {/* Email Drawer */}
      <Sheet open={!!selectedLead} onOpenChange={(open) => !open && setSelectedLead(null)}>
        <SheetContent className="w-[400px] sm:w-[540px]">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
              <Mail className="w-5 h-5 text-primary" />
              Reach Out to {selectedLead?.name}
            </SheetTitle>
            <SheetDescription>
              Compose and send an email to this lead
            </SheetDescription>
          </SheetHeader>

          <div className="mt-6 space-y-4">
            <div>
              <Label>To</Label>
              <Input 
                value={selectedLead?.email || ''} 
                disabled 
                className="mt-1.5"
              />
            </div>

            <div>
              <Label>Subject</Label>
              <Input 
                value={emailSubject}
                onChange={(e) => setEmailSubject(e.target.value)}
                placeholder="Email subject..."
                className="mt-1.5"
              />
            </div>

            <div>
              <Label>Message</Label>
              <Textarea 
                value={emailMessage}
                onChange={(e) => setEmailMessage(e.target.value)}
                placeholder="Write your message..."
                className="mt-1.5 min-h-[200px]"
              />
            </div>

            {selectedLead?.notes && (
              <div className="bg-muted/50 rounded-lg p-3">
                <p className="text-xs text-muted-foreground mb-1">Why they're a good fit</p>
                <p className="text-sm">{selectedLead.notes}</p>
              </div>
            )}

            <Button 
              className="w-full gap-2" 
              onClick={handleSendEmail}
              disabled={sendingEmail || !emailSubject || !emailMessage}
            >
              {sendingEmail ? (
                <>
                  <Send className="w-4 h-4 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Send Email
                </>
              )}
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
