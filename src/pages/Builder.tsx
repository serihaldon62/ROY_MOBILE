import { useState, useCallback, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Store,
  ArrowLeft,
  Eye,
  Save,
  Undo,
  Redo,
  Monitor,
  Tablet,
  Smartphone,
  Plus,
  Palette,
  Layers,
  ExternalLink,
  Globe,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { DraggableSection } from "@/components/builder/DraggableSection";
import { SectionSettings, SectionContent } from "@/components/builder/SectionSettings";
import { StorefrontPreview } from "@/components/builder/StorefrontPreview";
import { SECTION_TEMPLATES, SECTION_CATEGORIES, SectionTemplate } from "@/components/builder/SectionTemplates";
import { ThemeCustomizer, defaultThemeSettings, ThemeSettings } from "@/components/builder/ThemeCustomizer";
import { supabase } from "@/integrations/supabase/client";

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
}

const Builder = () => {
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const storeSlugParam = searchParams.get("store");
  const [viewport, setViewport] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [sections, setSections] = useState<Section[]>([]);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [store, setStore] = useState<StoreData | null>(null);
  const [loading, setLoading] = useState(true);
  const [sidebarTab, setSidebarTab] = useState<"sections" | "theme">("sections");
  const [themeSettings, setThemeSettings] = useState<ThemeSettings>(defaultThemeSettings);
  const [selectedCategory, setSelectedCategory] = useState<string>("essential");

  useEffect(() => {
    const fetchStore = async () => {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }

      // Build query - if store slug is specified, use it; otherwise get user's latest store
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
        
        // Load saved sections and theme from theme_config if available
        if (storeData.theme_config && typeof storeData.theme_config === 'object') {
          const config = storeData.theme_config as { sections?: Section[]; theme?: ThemeSettings };
          
          if (Array.isArray(config.sections) && config.sections.length > 0) {
            setSections(config.sections);
          } else {
            // Initialize with default sections using real store data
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
          }

          if (config.theme) {
            setThemeSettings(config.theme);
          } else if (storeData.primary_color) {
            setThemeSettings({ ...defaultThemeSettings, primaryColor: storeData.primary_color });
          }
        } else {
          // Initialize with default sections using real store data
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
          
          if (storeData.primary_color) {
            setThemeSettings({ ...defaultThemeSettings, primaryColor: storeData.primary_color });
          }
        }
      }
      setLoading(false);
    };

    fetchStore();
  }, [storeSlugParam]);

  const addSection = (template: SectionTemplate) => {
    const newSection: Section = {
      id: Date.now().toString(),
      type: template.type,
      label: template.label,
      content: template.defaultContent,
    };
    setSections([...sections, newSection]);
    toast({
      title: "Section added",
      description: `${template.label} has been added to your store.`,
    });
  };

  const removeSection = (id: string) => {
    setSections(sections.filter((s) => s.id !== id));
    if (selectedSectionId === id) {
      setSelectedSectionId(null);
    }
    toast({
      title: "Section removed",
      description: "The section has been removed from your store.",
    });
  };

  const handleDragStart = useCallback((e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = "move";
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (draggedIndex !== null && draggedIndex !== index) {
      setDragOverIndex(index);
    }
  }, [draggedIndex]);

  const handleDragEnd = useCallback(() => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === dropIndex) {
      handleDragEnd();
      return;
    }

    const newSections = [...sections];
    const [draggedSection] = newSections.splice(draggedIndex, 1);
    newSections.splice(dropIndex, 0, draggedSection);
    setSections(newSections);
    handleDragEnd();

    toast({
      title: "Section moved",
      description: "Section position has been updated.",
    });
  }, [draggedIndex, sections, handleDragEnd, toast]);

  const handleSettingsClick = (sectionId: string) => {
    setSelectedSectionId(selectedSectionId === sectionId ? null : sectionId);
  };

  const handleSectionUpdate = (sectionId: string, content: SectionContent) => {
    setSections(
      sections.map((s) => (s.id === sectionId ? { ...s, content } : s))
    );
  };

  const handleSave = async () => {
    if (!store?.id) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Store not found. Please create a store first.",
      });
      return;
    }

    try {
      const themeConfig = { 
        sections: JSON.parse(JSON.stringify(sections)),
        theme: JSON.parse(JSON.stringify(themeSettings))
      };

      const { error } = await supabase
        .from("stores")
        .update({
          theme_config: themeConfig,
          primary_color: themeSettings.primaryColor,
        })
        .eq("id", store.id);

      if (error) throw error;

      toast({
        title: "Store saved!",
        description: "Your changes have been saved successfully.",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error saving",
        description: error.message,
      });
    }
  };

  const viewportWidth = {
    desktop: "100%",
    tablet: "768px",
    mobile: "375px",
  };

  const selectedSection = sections.find((s) => s.id === selectedSectionId);
  const filteredTemplates = SECTION_TEMPLATES.filter((t) => t.category === selectedCategory);
  const storeUrl = store?.slug ? `${window.location.origin}/store/${store.slug}` : null;

  if (loading) {
    return (
      <div className="min-h-screen bg-muted flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-muted flex flex-col">
        {/* Header */}
        <header className="bg-card border-b border-border px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" asChild>
              <Link to="/dashboard">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Link>
            </Button>
            <div className="h-6 w-px bg-border" />
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 gradient-primary rounded-lg flex items-center justify-center">
                <Store className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="font-display font-semibold text-foreground">Store Builder</span>
            </div>
          </div>

          {/* Viewport Switcher */}
          <div className="flex items-center gap-1 bg-secondary rounded-lg p-1">
            <button
              onClick={() => setViewport("desktop")}
              className={`p-2 rounded-md transition-colors ${
                viewport === "desktop"
                  ? "bg-background shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              title="Desktop view"
            >
              <Monitor className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewport("tablet")}
              className={`p-2 rounded-md transition-colors ${
                viewport === "tablet"
                  ? "bg-background shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              title="Tablet view"
            >
              <Tablet className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewport("mobile")}
              className={`p-2 rounded-md transition-colors ${
                viewport === "mobile"
                  ? "bg-background shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              title="Mobile view"
            >
              <Smartphone className="w-4 h-4" />
            </button>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm">
              <Undo className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm">
              <Redo className="w-4 h-4" />
            </Button>
            <div className="h-6 w-px bg-border mx-2" />
            {storeUrl && store?.is_published && (
              <Button variant="outline" size="sm" asChild>
                <a href={storeUrl} target="_blank" rel="noopener noreferrer">
                  <Globe className="w-4 h-4 mr-2" />
                  View Live
                  <ExternalLink className="w-3 h-3 ml-1" />
                </a>
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={() => setShowPreview(true)}>
              <Eye className="w-4 h-4 mr-2" />
              Preview
            </Button>
            <Button variant="hero" size="sm" onClick={handleSave}>
              <Save className="w-4 h-4 mr-2" />
              Save
            </Button>
          </div>
        </header>

        <div className="flex-1 flex">
          {/* Left Sidebar - Sections Library & Theme */}
          <aside className="w-80 bg-card border-r border-border flex flex-col">
            <Tabs value={sidebarTab} onValueChange={(v) => setSidebarTab(v as "sections" | "theme")} className="flex flex-col flex-1">
              <TabsList className="w-full grid grid-cols-2 m-2">
                <TabsTrigger value="sections" className="gap-1.5">
                  <Layers className="w-4 h-4" />
                  Sections
                </TabsTrigger>
                <TabsTrigger value="theme" className="gap-1.5">
                  <Palette className="w-4 h-4" />
                  Theme
                </TabsTrigger>
              </TabsList>

              <TabsContent value="sections" className="flex-1 overflow-auto m-0 p-0">
                {/* Category Pills */}
                <div className="p-3 border-b border-border">
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {SECTION_CATEGORIES.map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => setSelectedCategory(cat.id)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                          selectedCategory === cat.id
                            ? "bg-primary text-primary-foreground"
                            : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                        }`}
                      >
                        <cat.icon className="w-3 h-3" />
                        {cat.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Section Templates */}
                <div className="p-3 space-y-2">
                  {filteredTemplates.map((template) => (
                    <button
                      key={template.id}
                      onClick={() => addSection(template)}
                      className="w-full flex items-start gap-3 p-3 rounded-lg border border-border bg-background hover:border-primary/50 hover:shadow-soft transition-all duration-200 text-left group"
                    >
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/20 transition-colors">
                        <template.icon className="w-5 h-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm text-foreground">
                          {template.label}
                        </p>
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {template.description}
                        </p>
                      </div>
                      <Plus className="w-4 h-4 text-muted-foreground group-hover:text-primary flex-shrink-0" />
                    </button>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="theme" className="flex-1 overflow-auto m-0 p-4">
                <ThemeCustomizer 
                  settings={themeSettings} 
                  onUpdate={setThemeSettings} 
                />
              </TabsContent>
            </Tabs>
          </aside>

          {/* Canvas */}
          <main className="flex-1 p-6 overflow-auto bg-muted/50">
            <div
              className="mx-auto transition-all duration-300 bg-background rounded-xl shadow-elevated overflow-hidden"
              style={{ maxWidth: viewportWidth[viewport] }}
            >
              {/* Store Preview */}
              <div className="min-h-[600px]">
                {sections.length === 0 ? (
                  <div className="h-[600px] flex items-center justify-center border-2 border-dashed border-border/50 m-4 rounded-lg">
                    <div className="text-center">
                      <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                        <Plus className="w-8 h-8 text-primary" />
                      </div>
                      <p className="text-lg font-medium text-foreground mb-2">
                        Start building your store
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Add sections from the left panel
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="divide-y divide-border">
                    {sections.map((section, index) => (
                      <DraggableSection
                        key={section.id}
                        section={section}
                        index={index}
                        isDragging={draggedIndex === index}
                        dragOverIndex={dragOverIndex}
                        onDragStart={handleDragStart}
                        onDragOver={handleDragOver}
                        onDragEnd={handleDragEnd}
                        onDrop={handleDrop}
                        onSettingsClick={handleSettingsClick}
                        onRemove={removeSection}
                        isSelected={selectedSectionId === section.id}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </main>

          {/* Right Sidebar - Properties */}
          <aside className="w-72 bg-card border-l border-border overflow-y-auto">
            <div className="p-4 border-b border-border">
              <h2 className="font-semibold text-foreground">Properties</h2>
              <p className="text-xs text-muted-foreground mt-1">
                {selectedSection ? "Edit section settings" : "Select a section to edit"}
              </p>
            </div>
            <div className="p-4">
              {selectedSection ? (
                <SectionSettings
                  section={selectedSection}
                  onClose={() => setSelectedSectionId(null)}
                  onUpdate={(content) => handleSectionUpdate(selectedSection.id, content)}
                />
              ) : (
                <div className="text-center text-muted-foreground text-sm py-8">
                  <p>Click the ⚙️ icon on any section to edit its properties</p>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>

      {/* Preview Modal */}
      {showPreview && (
        <StorefrontPreview
          sections={sections}
          onClose={() => setShowPreview(false)}
        />
      )}
    </>
  );
};

export default Builder;
