import { useState } from "react";
import { 
  BookOpen, 
  LogIn, 
  Sparkles, 
  Package, 
  ShoppingCart, 
  FileText, 
  Mail, 
  Bot, 
  BarChart3, 
  Users, 
  Wallet, 
  Video, 
  Film, 
  UserPlus, 
  CreditCard, 
  Heart,
  Download,
  ChevronRight,
  Globe,
  Zap,
  TrendingUp,
  Shield,
  Clock,
  LucideIcon
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

export interface WorkflowStep {
  id: number;
  title: string;
  icon: LucideIcon;
  color: string;
  description: string;
  benefits: string[];
  userStory: string;
}

export interface PersonaConfig {
  personaName: string;
  personaTitle: string;
  personaIcon: LucideIcon;
  tagline: string;
  heroDescription: string;
  successStats: {
    stat1: { value: string; label: string };
    stat2: { value: string; label: string };
    stat3: { value: string; label: string };
    stat4: { value: string; label: string };
  };
  successQuote: string;
  footerNote: string;
}

interface WorkflowGuideTemplateProps {
  persona: PersonaConfig;
  steps: WorkflowStep[];
}

const WorkflowGuideTemplate = ({ persona, steps }: WorkflowGuideTemplateProps) => {
  const handleDownloadPDF = () => {
    window.print();
  };

  const PersonaIcon = persona.personaIcon;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center">
              <Globe className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold">GrowGlobal</h1>
              <p className="text-xs text-muted-foreground">Platform Workflow Guide</p>
            </div>
          </div>
          <Button onClick={handleDownloadPDF} className="gap-2 print:hidden">
            <Download className="h-4 w-4" />
            Download PDF
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-12 print:py-6">
        <div className="text-center max-w-4xl mx-auto">
          <Badge className="mb-4" variant="secondary">
            <PersonaIcon className="h-3 w-3 mr-1" />
            Use Case: {persona.personaTitle}
          </Badge>
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text">
            {persona.tagline}
          </h1>
          <p className="text-xl text-muted-foreground mb-8">
            {persona.heroDescription}
          </p>
          
          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
            <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
              <CardContent className="p-4 text-center">
                <Zap className="h-8 w-8 mx-auto mb-2 text-primary" />
                <p className="text-2xl font-bold">5 min</p>
                <p className="text-sm text-muted-foreground">Store Setup</p>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-green-500/10 to-green-500/5 border-green-500/20">
              <CardContent className="p-4 text-center">
                <TrendingUp className="h-8 w-8 mx-auto mb-2 text-green-500" />
                <p className="text-2xl font-bold">15+</p>
                <p className="text-sm text-muted-foreground">Features</p>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-blue-500/10 to-blue-500/5 border-blue-500/20">
              <CardContent className="p-4 text-center">
                <Shield className="h-8 w-8 mx-auto mb-2 text-blue-500" />
                <p className="text-2xl font-bold">100%</p>
                <p className="text-sm text-muted-foreground">Secure</p>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-purple-500/10 to-purple-500/5 border-purple-500/20">
              <CardContent className="p-4 text-center">
                <Clock className="h-8 w-8 mx-auto mb-2 text-purple-500" />
                <p className="text-2xl font-bold">24/7</p>
                <p className="text-sm text-muted-foreground">AI Support</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <Separator className="my-4" />

      {/* Workflow Steps */}
      <section className="container mx-auto px-4 py-8">
        <div className="space-y-12">
          {steps.map((step) => (
            <Card 
              key={step.id} 
              className="overflow-hidden print:break-inside-avoid print:mb-8"
              id={`step-${step.id}`}
            >
              <div className="grid md:grid-cols-2 gap-0">
                {/* Content Side */}
                <div className="p-6 md:p-8">
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`h-12 w-12 rounded-xl bg-gradient-to-br ${step.color} flex items-center justify-center shadow-lg`}>
                      <step.icon className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <Badge variant="outline" className="mb-1">Step {step.id}</Badge>
                      <h2 className="text-2xl font-bold">{step.title}</h2>
                    </div>
                  </div>
                  
                  <p className="text-muted-foreground mb-6">{step.description}</p>
                  
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-semibold mb-2 flex items-center gap-2">
                        <Sparkles className="h-4 w-4 text-primary" />
                        Key Features
                      </h3>
                      <ul className="space-y-2">
                        {step.benefits.map((benefit, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm">
                            <ChevronRight className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                            <span>{benefit}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    
                    <div className="bg-muted/50 rounded-lg p-4 border-l-4 border-primary">
                      <h3 className="font-semibold mb-2 flex items-center gap-2">
                        <PersonaIcon className="h-4 w-4 text-primary" />
                        {persona.personaName}'s Experience
                      </h3>
                      <p className="text-sm text-muted-foreground italic">"{step.userStory}"</p>
                    </div>
                  </div>
                </div>
                
                {/* Screenshot Placeholder Side */}
                <div className={`bg-gradient-to-br ${step.color} p-6 md:p-8 flex items-center justify-center min-h-[300px]`}>
                  <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 text-center text-white w-full max-w-sm">
                    <step.icon className="h-16 w-16 mx-auto mb-4 opacity-80" />
                    <p className="text-lg font-medium mb-2">{step.title}</p>
                    <p className="text-sm opacity-75">Screenshot Placeholder</p>
                    <div className="mt-4 h-32 bg-white/10 rounded-lg flex items-center justify-center">
                      <span className="text-xs opacity-50">App Interface Preview</span>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Summary Section */}
      <section className="container mx-auto px-4 py-12 print:py-6">
        <Card className="bg-gradient-to-br from-primary/10 via-background to-primary/5 border-primary/20">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl">{persona.personaName}'s Success Story</CardTitle>
          </CardHeader>
          <CardContent className="max-w-3xl mx-auto text-center">
            <p className="text-lg text-muted-foreground mb-8">
              In just one month with GrowGlobal, {persona.personaName} transformed their business with the power of AI and automation.
            </p>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <div className="p-4">
                <p className="text-3xl font-bold text-primary">{persona.successStats.stat1.value}</p>
                <p className="text-sm text-muted-foreground">{persona.successStats.stat1.label}</p>
              </div>
              <div className="p-4">
                <p className="text-3xl font-bold text-primary">{persona.successStats.stat2.value}</p>
                <p className="text-sm text-muted-foreground">{persona.successStats.stat2.label}</p>
              </div>
              <div className="p-4">
                <p className="text-3xl font-bold text-primary">{persona.successStats.stat3.value}</p>
                <p className="text-sm text-muted-foreground">{persona.successStats.stat3.label}</p>
              </div>
              <div className="p-4">
                <p className="text-3xl font-bold text-primary">{persona.successStats.stat4.value}</p>
                <p className="text-sm text-muted-foreground">{persona.successStats.stat4.label}</p>
              </div>
            </div>
            
            <blockquote className="text-xl italic text-muted-foreground border-l-4 border-primary pl-6 text-left">
              "{persona.successQuote}"
              <footer className="text-sm mt-2 not-italic">— {persona.personaName}, {persona.personaTitle}</footer>
            </blockquote>
          </CardContent>
        </Card>
      </section>

      {/* Footer */}
      <footer className="container mx-auto px-4 py-8 text-center text-muted-foreground print:hidden">
        <p className="text-sm">
          © 2026 GrowGlobal. Empowering creators to grow their business globally.
        </p>
        <p className="text-xs mt-2">
          {persona.footerNote}
        </p>
      </footer>

      {/* Print Styles */}
      <style>{`
        @media print {
          body {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .print\\:hidden {
            display: none !important;
          }
          .print\\:break-inside-avoid {
            break-inside: avoid;
          }
          .print\\:py-6 {
            padding-top: 1.5rem;
            padding-bottom: 1.5rem;
          }
          .print\\:mb-8 {
            margin-bottom: 2rem;
          }
        }
      `}</style>
    </div>
  );
};

export default WorkflowGuideTemplate;
