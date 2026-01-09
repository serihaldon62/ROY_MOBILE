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
  Send,
  ExternalLink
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
  source: string | null;
  notes: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}

const defaultCountries = ["India", "United States", "United Kingdom"];
const defaultJobTitles = ["Business Owner", "Entrepreneur", "CEO", "Founder"];
const defaultIndustries = ["E-commerce", "Retail", "Technology", "Fashion"];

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
  const [countries, setCountries] = useState<string[]>(defaultCountries);
  const [jobTitles, setJobTitles] = useState<string[]>(defaultJobTitles);
  const [industries, setIndustries] = useState<string[]>(defaultIndustries);
  const [newCountry, setNewCountry] = useState("");
  const [newJobTitle, setNewJobTitle] = useState("");
  const [newIndustry, setNewIndustry] = useState("");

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

      if (data.success) {
        toast({
          title: "Leads found!",
          description: `Found and saved ${data.data.leads?.length || 0} potential leads.`,
        });
        // Refresh leads from database
        await fetchLeads();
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
          fromEmail: 'onboarding@resend.dev', // Default Resend email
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
                    Define your ideal customer to find the best leads for {store?.name || 'your business'}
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
            <Card className="mb-6">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <Search className="w-6 h-6 text-primary animate-spin" />
                  <div>
                    <p className="font-medium">Searching for leads...</p>
                    <p className="text-sm text-muted-foreground">This may take a moment</p>
                  </div>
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
                      <TableHead>Status</TableHead>
                      <TableHead>Links</TableHead>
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
                          {lead.email ? (
                            <a 
                              href={`mailto:${lead.email}`}
                              className="text-primary hover:underline flex items-center gap-1"
                            >
                              <Mail className="w-3 h-3" />
                              {lead.email}
                            </a>
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(lead.status)}>
                            {lead.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            {lead.linkedin_url && (
                              <a 
                                href={lead.linkedin_url} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="p-1.5 rounded bg-[#0077B5]/10 text-[#0077B5] hover:bg-[#0077B5]/20 transition-colors"
                              >
                                <Linkedin className="w-4 h-4" />
                              </a>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button 
                            size="sm" 
                            variant="outline"
                            className="gap-1"
                            onClick={() => handleReachOut(lead)}
                            disabled={!lead.email}
                          >
                            <Send className="w-3 h-3" />
                            Reach Out
                          </Button>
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
                <p className="text-xs text-muted-foreground mb-1">Lead Notes</p>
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
