import { useState, useCallback, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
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
  Layout,
  ShoppingBag,
  Star,
  Type,
  Image,
  MessageSquare,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { DraggableSection } from "@/components/builder/DraggableSection";
import { SectionSettings, SectionContent } from "@/components/builder/SectionSettings";
import { StorefrontPreview } from "@/components/builder/StorefrontPreview";
import { supabase } from "@/integrations/supabase/client";

const sectionTypes = [
  { id: "hero", icon: Layout, label: "Hero Banner" },
  { id: "products", icon: ShoppingBag, label: "Product Grid" },
  { id: "featured", icon: Star, label: "Featured Product" },
  { id: "text", icon: Type, label: "Text Block" },
  { id: "image", icon: Image, label: "Image Gallery" },
  { id: "testimonials", icon: MessageSquare, label: "Testimonials" },
];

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
  const [viewport, setViewport] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [sections, setSections] = useState<Section[]>([]);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [store, setStore] = useState<StoreData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStore = async () => {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }

      const { data: storeData } = await supabase
        .from("stores")
        .select("id, name, slug, tagline, description, logo_url, primary_color, is_published, custom_domain, theme_config")
        .eq("user_id", user.id)
        .maybeSingle();

      if (storeData) {
        setStore(storeData);
        
        // Load saved sections from theme_config if available
        if (storeData.theme_config && typeof storeData.theme_config === 'object' && 'sections' in storeData.theme_config) {
          const config = storeData.theme_config as { sections?: Section[] };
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
      }
      setLoading(false);
    };

    fetchStore();
  }, []);

  const addSection = (type: string, label: string) => {
    const newSection: Section = {
      id: Date.now().toString(),
      type,
      label,
    };
    setSections([...sections, newSection]);
    toast({
      title: "Section added",
      description: `${label} has been added to your store.`,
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
      const { error } = await supabase
        .from("stores")
        .update({
          theme_config: { sections: JSON.parse(JSON.stringify(sections)) },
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
          {/* Sidebar - Sections Library */}
          <aside className="w-72 bg-card border-r border-border overflow-y-auto">
            <div className="p-4 border-b border-border">
              <h2 className="font-semibold text-foreground">Add Sections</h2>
              <p className="text-xs text-muted-foreground mt-1">Click to add, drag to reorder</p>
            </div>
            <div className="p-4 grid grid-cols-2 gap-3">
              {sectionTypes.map((section) => (
                <button
                  key={section.id}
                  onClick={() => addSection(section.id, section.label)}
                  className="flex flex-col items-center gap-2 p-4 rounded-lg border border-border bg-background hover:border-primary/50 hover:shadow-soft transition-all duration-200 group"
                >
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <section.icon className="w-5 h-5 text-primary" />
                  </div>
                  <span className="text-xs font-medium text-foreground text-center">
                    {section.label}
                  </span>
                </button>
              ))}
            </div>
          </aside>

          {/* Canvas */}
          <main className="flex-1 p-8 overflow-auto">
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
                        Add your first section
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Choose from the sidebar to get started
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