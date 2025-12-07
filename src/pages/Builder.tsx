import { useState } from "react";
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
  GripVertical,
  Image,
  Type,
  ShoppingBag,
  Star,
  MessageSquare,
  Layout,
  Trash2,
  Settings,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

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
}

const Builder = () => {
  const { toast } = useToast();
  const [viewport, setViewport] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [sections, setSections] = useState<Section[]>([
    { id: "1", type: "hero", label: "Hero Banner" },
    { id: "2", type: "products", label: "Product Grid" },
    { id: "3", type: "testimonials", label: "Testimonials" },
  ]);
  const [draggedSection, setDraggedSection] = useState<string | null>(null);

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
    toast({
      title: "Section removed",
      description: "The section has been removed from your store.",
    });
  };

  const handleSave = () => {
    toast({
      title: "Store saved!",
      description: "Your changes have been saved successfully.",
    });
  };

  const viewportWidth = {
    desktop: "100%",
    tablet: "768px",
    mobile: "375px",
  };

  return (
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
              viewport === "desktop" ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Monitor className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewport("tablet")}
            className={`p-2 rounded-md transition-colors ${
              viewport === "tablet" ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Tablet className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewport("mobile")}
            className={`p-2 rounded-md transition-colors ${
              viewport === "mobile" ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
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
          <Button variant="outline" size="sm">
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
            <p className="text-xs text-muted-foreground mt-1">Drag or click to add</p>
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
                <span className="text-xs font-medium text-foreground text-center">{section.label}</span>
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
                    <p className="text-lg font-medium text-foreground mb-2">Add your first section</p>
                    <p className="text-sm text-muted-foreground">Choose from the sidebar to get started</p>
                  </div>
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {sections.map((section, index) => (
                    <div
                      key={section.id}
                      className={`group relative transition-all duration-200 ${
                        draggedSection === section.id ? "opacity-50" : ""
                      }`}
                      draggable
                      onDragStart={() => setDraggedSection(section.id)}
                      onDragEnd={() => setDraggedSection(null)}
                    >
                      {/* Section Controls */}
                      <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                        <button className="p-1.5 rounded-md bg-background shadow-sm border border-border hover:bg-secondary transition-colors">
                          <Settings className="w-4 h-4 text-muted-foreground" />
                        </button>
                        <button
                          onClick={() => removeSection(section.id)}
                          className="p-1.5 rounded-md bg-background shadow-sm border border-border hover:bg-destructive/10 hover:text-destructive transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Drag Handle */}
                      <div className="absolute left-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing">
                        <GripVertical className="w-5 h-5 text-muted-foreground" />
                      </div>

                      {/* Section Content Mockup */}
                      <div className="p-8 hover:bg-primary/5 transition-colors">
                        {section.type === "hero" && (
                          <div className="bg-gradient-to-r from-primary/20 to-accent/20 rounded-xl p-12 text-center">
                            <h2 className="text-3xl font-bold text-foreground mb-4">Your Store Name</h2>
                            <p className="text-muted-foreground mb-6">Welcome to our amazing store</p>
                            <Button variant="hero" size="lg">Shop Now</Button>
                          </div>
                        )}
                        {section.type === "products" && (
                          <div>
                            <h3 className="text-xl font-semibold text-foreground mb-4">Featured Products</h3>
                            <div className="grid grid-cols-3 gap-4">
                              {[1, 2, 3].map((i) => (
                                <div key={i} className="bg-secondary rounded-lg aspect-square flex items-center justify-center">
                                  <ShoppingBag className="w-8 h-8 text-muted-foreground" />
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        {section.type === "testimonials" && (
                          <div className="text-center py-8">
                            <h3 className="text-xl font-semibold text-foreground mb-6">What Our Customers Say</h3>
                            <div className="max-w-md mx-auto bg-secondary rounded-xl p-6">
                              <div className="flex justify-center gap-1 mb-4">
                                {[1, 2, 3, 4, 5].map((i) => (
                                  <Star key={i} className="w-5 h-5 text-accent fill-accent" />
                                ))}
                              </div>
                              <p className="text-muted-foreground italic">"Amazing products and fast delivery!"</p>
                              <p className="text-sm font-medium text-foreground mt-4">- Happy Customer</p>
                            </div>
                          </div>
                        )}
                        {section.type === "text" && (
                          <div className="text-center py-8">
                            <p className="text-muted-foreground">Click to edit this text block</p>
                          </div>
                        )}
                        {section.type === "image" && (
                          <div className="aspect-video bg-secondary rounded-xl flex items-center justify-center">
                            <Image className="w-12 h-12 text-muted-foreground" />
                          </div>
                        )}
                        {section.type === "featured" && (
                          <div className="flex gap-8 items-center">
                            <div className="w-1/2 aspect-square bg-secondary rounded-xl flex items-center justify-center">
                              <ShoppingBag className="w-16 h-16 text-muted-foreground" />
                            </div>
                            <div className="w-1/2">
                              <h3 className="text-2xl font-bold text-foreground mb-2">Featured Product</h3>
                              <p className="text-muted-foreground mb-4">Product description goes here</p>
                              <p className="text-xl font-bold text-primary mb-4">$99.00</p>
                              <Button variant="hero">Add to Cart</Button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </main>

        {/* Right Sidebar - Properties (optional) */}
        <aside className="w-64 bg-card border-l border-border overflow-y-auto hidden xl:block">
          <div className="p-4 border-b border-border">
            <h2 className="font-semibold text-foreground">Properties</h2>
            <p className="text-xs text-muted-foreground mt-1">Select a section to edit</p>
          </div>
          <div className="p-4 text-center text-muted-foreground text-sm">
            <p>Click on a section to view and edit its properties</p>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Builder;
