import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  ArrowLeft,
  Eye,
  Save,
  GripVertical,
  ChevronDown,
  ChevronUp,
  Trash2,
  ExternalLink,
  Store,
  Image,
  ShoppingBag,
  Star,
  Mail,
  Shield,
} from "lucide-react";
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
};

const Builder = () => {
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const storeSlugParam = searchParams.get("store");
  const [sections, setSections] = useState<Section[]>([]);
  const [store, setStore] = useState<StoreData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [openSections, setOpenSections] = useState<Set<string>>(new Set());

  useEffect(() => {
    const fetchStore = async () => {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }

      let query = supabase
        .from("stores")
        .select("id, name, slug, tagline, description, logo_url, primary_color, is_published, custom_domain, theme_config")
        .eq("user_id", user.id);

      if (storeSlugParam) {
        query = query.eq("slug", storeSlugParam);
      } else {
        query = query.order("created_at", { ascending: false });
      }

      const { data: storeData } = await query.maybeSingle();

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
        { id: "3", type: "testimonials", label: "Testimonials" },
      ]);
    };

    fetchStore();
  }, [storeSlugParam]);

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
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card border-b border-border px-4 py-3">
        <div className="flex items-center justify-between max-w-2xl mx-auto">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" asChild>
              <Link to="/dashboard">
                <ArrowLeft className="w-5 h-5" />
              </Link>
            </Button>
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
      <main className="max-w-2xl mx-auto p-4 space-y-3">
        <p className="text-sm text-muted-foreground">
          Drag to reorder, tap to edit section content.
        </p>

        {sections.map((section, index) => {
          const Icon = SECTION_ICONS[section.type] || Store;
          const isOpen = openSections.has(section.id);

          return (
            <Card key={section.id} className="overflow-hidden">
              <Collapsible open={isOpen} onOpenChange={() => toggleSection(section.id)}>
                <CardHeader className="p-3">
                  <div className="flex items-center gap-3">
                    <GripVertical className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                    <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Icon className="w-4 h-4 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-sm font-medium">{section.label}</CardTitle>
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
                      {section.type === 'products' && (
                        <p className="text-sm text-muted-foreground">
                          This section automatically displays your products.
                        </p>
                      )}
                      {section.type === 'testimonials' && (
                        <p className="text-sm text-muted-foreground">
                          Customer testimonials will appear here.
                        </p>
                      )}
                      {section.type === 'newsletter' && (
                        <p className="text-sm text-muted-foreground">
                          Email signup form for your customers.
                        </p>
                      )}
                      {section.type === 'trust' && (
                        <p className="text-sm text-muted-foreground">
                          Trust badges and guarantees.
                        </p>
                      )}
                    </div>
                  </CardContent>
                </CollapsibleContent>
              </Collapsible>
            </Card>
          );
        })}

        {sections.length === 0 && (
          <Card className="p-8 text-center">
            <Store className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
            <p className="text-muted-foreground">No sections yet. Use AI Rollup to generate your store.</p>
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
              <ExternalLink className="w-4 h-4" />
            </Link>
          </Card>
        )}
      </main>
    </div>
  );
};

export default Builder;
