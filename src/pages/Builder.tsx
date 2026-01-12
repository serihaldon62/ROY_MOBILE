import { useState, useEffect } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Eye,
  Save,
  GripVertical,
  ChevronDown,
  ChevronUp,
  Trash2,
  Store,
  Image,
  ShoppingBag,
  Star,
  Mail,
  Shield,
  Plus,
  Type,
  Megaphone,
  LayoutGrid,
  Menu,
} from "lucide-react";
import { DashboardSidebar } from "@/components/layout/DashboardSidebar";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

interface SectionContent {
  title?: string;
  subtitle?: string;
  buttonText?: string;
  description?: string;
  bgColor?: string;
  textAlign?: string;
}

interface Section {
  id: string;
  type: string;
  label: string;
  content?: SectionContent;
}

interface StoreData {
  id: string;
  name: string;
  slug: string;
  tagline: string | null;
  description: string | null;
  logo_url: string | null;
  primary_color: string | null;
  is_published: boolean | null;
  custom_domain: string | null;
  theme_config: unknown;
}

const SECTION_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  hero: Image,
  products: ShoppingBag,
  testimonials: Star,
  newsletter: Mail,
  trust: Shield,
  "trust-badges": Shield,
  text: Type,
  announcement: Megaphone,
  collection: LayoutGrid,
  featured: Star,
  image: Image,
};

const AVAILABLE_SECTIONS = [
  { type: "hero", label: "Hero Banner" },
  { type: "products", label: "Product Grid" },
  { type: "featured", label: "Featured Product" },
  { type: "testimonials", label: "Testimonials" },
  { type: "trust-badges", label: "Trust Badges" },
  { type: "newsletter", label: "Newsletter" },
  { type: "announcement", label: "Announcement" },
  { type: "text", label: "Text Block" },
  { type: "collection", label: "Collections" },
];

const Builder = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const storeSlugParam = searchParams.get("store");
  const [sections, setSections] = useState<Section[]>([]);
  const [store, setStore] = useState<StoreData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [openSections, setOpenSections] = useState<Set<string>>(new Set());
  const [showAddSection, setShowAddSection] = useState(false);

  useEffect(() => {
    const fetchStore = async () => {
      setLoading(true);
      
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        navigate("/auth");
        return;
      }

      let query = supabase
        .from("stores")
        .select("id, name, slug, tagline, description, logo_url, primary_color, is_published, custom_domain, theme_config")
        .eq("user_id", user.id);

      if (storeSlugParam) {
        query = query.eq("slug", storeSlugParam);
      }

      // Get the most recently created store
      const { data: storeData, error } = await query.order("created_at", { ascending: false }).limit(1).maybeSingle();

      if (error) {
        console.error("Error fetching store:", error);
        toast({ variant: "destructive", title: "Error", description: "Failed to load store data" });
        setLoading(false);
        return;
      }

      if (storeData) {
        setStore(storeData);
        
        // Load saved sections from theme_config
        if (storeData.theme_config && typeof storeData.theme_config === 'object') {
          const config = storeData.theme_config as { sections?: Section[] };
          if (Array.isArray(config.sections) && config.sections.length > 0) {
            setSections(config.sections);
          } else {
            initializeDefaultSections(storeData);
          }
        } else {
          initializeDefaultSections(storeData);
        }
      }
      setLoading(false);
    };

    const initializeDefaultSections = (storeData: StoreData) => {
      setSections([
        { 
          id: "1", 
          type: "hero", 
          label: "Hero Banner",
          content: {
            title: storeData.name,
            subtitle: storeData.tagline || storeData.description || "Welcome to our store",
            buttonText: "Shop Now"
          }
        },
        { id: "2", type: "products", label: "Product Grid" },
        { id: "3", type: "trust-badges", label: "Trust Badges" },
        { id: "4", type: "testimonials", label: "Testimonials" },
      ]);
    };

    fetchStore();
  }, [storeSlugParam, navigate, toast]);

  const toggleSection = (id: string) => {
    setOpenSections(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const moveSection = (index: number, direction: 'up' | 'down') => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= sections.length) return;
    
    const newSections = [...sections];
    [newSections[index], newSections[newIndex]] = [newSections[newIndex], newSections[index]];
    setSections(newSections);
  };

  const removeSection = (id: string) => {
    setSections(sections.filter(s => s.id !== id));
    toast({ title: "Section removed" });
  };

  const updateSectionContent = (id: string, field: keyof SectionContent, value: string) => {
    setSections(sections.map(s => 
      s.id === id 
        ? { ...s, content: { ...s.content, [field]: value } }
        : s
    ));
  };

  const addSection = (type: string, label: string) => {
    const newSection: Section = {
      id: Date.now().toString(),
      type,
      label,
      content: type === 'hero' ? { title: store?.name || 'Welcome', subtitle: 'Discover amazing products', buttonText: 'Shop Now' } : {}
    };
    setSections([...sections, newSection]);
    setShowAddSection(false);
    toast({ title: "Section added", description: `${label} has been added to your storefront.` });
  };

  const handleSave = async () => {
    if (!store?.id) {
      toast({ variant: "destructive", title: "Store not found" });
      return;
    }

    setSaving(true);
    try {
      const existingConfig = store.theme_config && typeof store.theme_config === 'object' 
        ? store.theme_config as Record<string, unknown>
        : {};
      
      const themeConfig = { 
        ...existingConfig,
        sections: JSON.parse(JSON.stringify(sections))
      };

      const { error } = await supabase
        .from("stores")
        .update({ theme_config: themeConfig })
        .eq("id", store.id);

      if (error) throw error;

      toast({ title: "Saved!", description: "Your changes have been saved." });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Failed to save";
      toast({ variant: "destructive", title: "Error", description: message });
    } finally {
      setSaving(false);
    }
  };

  const storePreviewUrl = store?.slug ? `/${store.slug}?preview=true` : null;

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!store) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center">
            <Store className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-lg font-semibold mb-2">No Store Found</h2>
            <p className="text-muted-foreground mb-4">Create a store first to start editing.</p>
            <Button asChild>
              <Link to="/dashboard">Go to Dashboard</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex w-full">
      {/* Desktop Sidebar */}
      <DashboardSidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Header */}
        <header className="sticky top-0 z-50 bg-card border-b border-border px-4 py-3">
          <div className="flex items-center justify-between max-w-2xl mx-auto lg:mx-0 lg:max-w-none lg:px-4">
            <div className="flex items-center gap-3">
              {/* Mobile Menu Trigger */}
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="lg:hidden">
                    <Menu className="w-5 h-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="p-0 w-64">
                  <DashboardSidebar />
                </SheetContent>
              </Sheet>
              <div>
                <h1 className="font-semibold text-foreground">{store.name}</h1>
                <p className="text-xs text-muted-foreground">Edit Storefront</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {storePreviewUrl && (
                <Button variant="outline" size="sm" asChild>
                  <Link to={storePreviewUrl}>
                    <Eye className="w-4 h-4 mr-1" />
                    Preview
                  </Link>
                </Button>
              )}
              <Button size="sm" onClick={handleSave} disabled={saving}>
                <Save className="w-4 h-4 mr-1" />
                {saving ? "Saving..." : "Save"}
              </Button>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="max-w-2xl mx-auto lg:mx-0 lg:max-w-3xl p-4 space-y-3 pb-24 flex-1">
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Tap to edit, use arrows to reorder sections.
          </p>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => setShowAddSection(!showAddSection)}
          >
            <Plus className="w-4 h-4 mr-1" />
            Add Section
          </Button>
        </div>

        {/* Add Section Panel */}
        {showAddSection && (
          <Card className="p-4 border-dashed border-2 border-primary/30 bg-primary/5">
            <p className="text-sm font-medium text-foreground mb-3">Choose a section to add:</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {AVAILABLE_SECTIONS.map((sectionType) => {
                const Icon = SECTION_ICONS[sectionType.type] || Store;
                return (
                  <Button
                    key={sectionType.type}
                    variant="outline"
                    size="sm"
                    className="justify-start h-auto py-2 px-3"
                    onClick={() => addSection(sectionType.type, sectionType.label)}
                  >
                    <Icon className="w-4 h-4 mr-2 text-primary" />
                    <span className="text-xs">{sectionType.label}</span>
                  </Button>
                );
              })}
            </div>
          </Card>
        )}

        {sections.map((section, index) => {
          const Icon = SECTION_ICONS[section.type] || Store;
          const isOpen = openSections.has(section.id);

          return (
            <Card key={section.id} className="overflow-hidden">
              <Collapsible open={isOpen} onOpenChange={() => toggleSection(section.id)}>
                <CardHeader className="p-3">
                  <div className="flex items-center gap-3">
                    <GripVertical className="w-5 h-5 text-muted-foreground flex-shrink-0 cursor-grab" />
                    <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Icon className="w-4 h-4 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-sm font-medium">{section.label}</CardTitle>
                      <p className="text-xs text-muted-foreground capitalize">{section.type}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8"
                        onClick={(e) => { e.stopPropagation(); moveSection(index, 'up'); }}
                        disabled={index === 0}
                      >
                        <ChevronUp className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8"
                        onClick={(e) => { e.stopPropagation(); moveSection(index, 'down'); }}
                        disabled={index === sections.length - 1}
                      >
                        <ChevronDown className="w-4 h-4" />
                      </Button>
                      <CollapsibleTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </Button>
                      </CollapsibleTrigger>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-destructive hover:text-destructive"
                        onClick={(e) => { e.stopPropagation(); removeSection(section.id); }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                
                <CollapsibleContent>
                  <CardContent className="p-3 pt-0 border-t border-border mt-2">
                    <div className="space-y-3 pt-3">
                      {section.type === 'hero' && (
                        <>
                          <div>
                            <Label className="text-xs">Title</Label>
                            <Input
                              value={section.content?.title || ''}
                              onChange={(e) => updateSectionContent(section.id, 'title', e.target.value)}
                              placeholder="Store name"
                            />
                          </div>
                          <div>
                            <Label className="text-xs">Subtitle</Label>
                            <Textarea
                              value={section.content?.subtitle || ''}
                              onChange={(e) => updateSectionContent(section.id, 'subtitle', e.target.value)}
                              placeholder="Tagline or description"
                              rows={2}
                            />
                          </div>
                          <div>
                            <Label className="text-xs">Button Text</Label>
                            <Input
                              value={section.content?.buttonText || ''}
                              onChange={(e) => updateSectionContent(section.id, 'buttonText', e.target.value)}
                              placeholder="Shop Now"
                            />
                          </div>
                        </>
                      )}
                      {section.type === 'text' && (
                        <>
                          <div>
                            <Label className="text-xs">Title</Label>
                            <Input
                              value={section.content?.title || ''}
                              onChange={(e) => updateSectionContent(section.id, 'title', e.target.value)}
                              placeholder="Section title"
                            />
                          </div>
                          <div>
                            <Label className="text-xs">Description</Label>
                            <Textarea
                              value={section.content?.description || ''}
                              onChange={(e) => updateSectionContent(section.id, 'description', e.target.value)}
                              placeholder="Enter your text content..."
                              rows={3}
                            />
                          </div>
                        </>
                      )}
                      {section.type === 'announcement' && (
                        <div>
                          <Label className="text-xs">Announcement Text</Label>
                          <Input
                            value={section.content?.title || ''}
                            onChange={(e) => updateSectionContent(section.id, 'title', e.target.value)}
                            placeholder="🎉 Free shipping on orders over $50!"
                          />
                        </div>
                      )}
                      {section.type === 'products' && (
                        <p className="text-sm text-muted-foreground">
                          This section automatically displays your products from your catalog.
                        </p>
                      )}
                      {section.type === 'featured' && (
                        <p className="text-sm text-muted-foreground">
                          Highlights your top product with a larger display.
                        </p>
                      )}
                      {section.type === 'testimonials' && (
                        <p className="text-sm text-muted-foreground">
                          Customer testimonials will appear here. Add reviews from your happy customers.
                        </p>
                      )}
                      {section.type === 'newsletter' && (
                        <p className="text-sm text-muted-foreground">
                          Email signup form for your customers to stay updated.
                        </p>
                      )}
                      {(section.type === 'trust' || section.type === 'trust-badges') && (
                        <p className="text-sm text-muted-foreground">
                          Shows trust badges like free shipping, secure payment, and easy returns.
                        </p>
                      )}
                      {section.type === 'collection' && (
                        <p className="text-sm text-muted-foreground">
                          Displays product categories/collections for easy browsing.
                        </p>
                      )}
                      {section.type === 'image' && (
                        <p className="text-sm text-muted-foreground">
                          Add a custom image or banner to your storefront.
                        </p>
                      )}
                    </div>
                  </CardContent>
                </CollapsibleContent>
              </Collapsible>
            </Card>
          );
        })}

        {sections.length === 0 && !showAddSection && (
          <Card className="p-8 text-center">
            <Store className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
            <p className="text-muted-foreground mb-4">No sections yet. Add sections to build your storefront.</p>
            <Button onClick={() => setShowAddSection(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Your First Section
            </Button>
          </Card>
        )}

        {/* View Store Link */}
        {storePreviewUrl && (
          <Card className="p-4">
            <Link 
              to={storePreviewUrl}
              className="flex items-center justify-between text-primary hover:underline"
            >
              <span className="font-medium">View your store</span>
              <Eye className="w-4 h-4" />
            </Link>
          </Card>
        )}
        </main>
      </div>
    </div>
  );
};

export default Builder;
