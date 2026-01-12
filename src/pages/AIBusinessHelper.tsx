import { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Brain,
  TrendingUp,
  Package,
  DollarSign,
  Lightbulb,
  Send,
  Loader2,
  Sparkles,
  RefreshCw,
  BarChart3,
  Coins,
  Wallet,
  History,
  AlertCircle,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { DashboardSidebar } from "@/components/layout/DashboardSidebar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type Message = {
  role: "user" | "assistant";
  content: string;
};

type UsageRecord = {
  id: string;
  feature: string;
  credits_used: number;
  message_preview: string | null;
  created_at: string;
};

const quickPrompts = [
  { icon: TrendingUp, label: "Sales Analysis", prompt: "Analyze my sales trends and provide insights on what's working and what needs improvement." },
  { icon: Package, label: "Product Suggestions", prompt: "Based on current market trends, what products should I add to my store?" },
  { icon: DollarSign, label: "Financial Advice", prompt: "Review my financials and suggest ways to improve profit margins and cash flow." },
  { icon: Lightbulb, label: "Growth Strategies", prompt: "What marketing and growth strategies would you recommend for my business?" },
];

const AI_CREDIT_PACKAGES = [
  { credits: 10, price: 99, label: "Starter" },
  { credits: 50, price: 399, label: "Growth", popular: true },
  { credits: 100, price: 699, label: "Pro" },
];

const AIBusinessHelper = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [businessData, setBusinessData] = useState<any>(null);
  const [storeId, setStoreId] = useState<string | null>(null);
  const [credits, setCredits] = useState<number | null>(null);
  const [usageHistory, setUsageHistory] = useState<UsageRecord[]>([]);
  const [showPurchaseDialog, setShowPurchaseDialog] = useState(false);
  const [showHistoryDialog, setShowHistoryDialog] = useState(false);
  const [totalUsedToday, setTotalUsedToday] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadBusinessData();
    loadCreditsAndUsage();
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const loadCreditsAndUsage = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) return;

      // Get wallet with credits
      const { data: wallet } = await supabase
        .from("wallets")
        .select("ai_credits")
        .eq("user_id", session.user.id)
        .maybeSingle();

      setCredits(wallet?.ai_credits ?? 10);

      // Get usage history
      const { data: usage } = await supabase
        .from("ai_usage")
        .select("*")
        .eq("user_id", session.user.id)
        .order("created_at", { ascending: false })
        .limit(50);

      setUsageHistory(usage || []);

      // Calculate today's usage
      const today = new Date().toISOString().split("T")[0];
      const todayUsage = (usage || []).filter(
        (u) => u.created_at.startsWith(today)
      );
      setTotalUsedToday(todayUsage.reduce((sum, u) => sum + u.credits_used, 0));
    } catch (error) {
      console.error("Error loading credits:", error);
    }
  };

  const loadBusinessData = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        navigate("/auth");
        return;
      }

      const { data: store } = await supabase
        .from("stores")
        .select("id, name")
        .eq("user_id", session.user.id)
        .maybeSingle();

      if (!store) {
        toast({
          title: "No store found",
          description: "Please create a store first.",
          variant: "destructive",
        });
        navigate("/create-store");
        return;
      }

      setStoreId(store.id);

      const [ordersRes, productsRes, customersRes] = await Promise.all([
        supabase
          .from("orders")
          .select("id, total, status, created_at, items")
          .eq("store_id", store.id)
          .order("created_at", { ascending: false })
          .limit(100),
        supabase
          .from("products")
          .select("id, name, price, category, inventory_quantity, created_at")
          .eq("store_id", store.id),
        supabase
          .from("customers")
          .select("id, total_spent, total_orders, created_at")
          .eq("store_id", store.id),
      ]);

      const orders = ordersRes.data || [];
      const products = productsRes.data || [];
      const customers = customersRes.data || [];

      const totalRevenue = orders.reduce((sum, o) => sum + (o.total || 0), 0);
      const totalOrders = orders.length;
      const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
      
      const ordersByStatus = orders.reduce((acc, o) => {
        acc[o.status] = (acc[o.status] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const productsByCategory = products.reduce((acc, p) => {
        const cat = p.category || "uncategorized";
        acc[cat] = (acc[cat] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const lowStockProducts = products.filter(p => p.inventory_quantity < 5);

      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const recentOrders = orders.filter(o => new Date(o.created_at) > thirtyDaysAgo);
      const recentRevenue = recentOrders.reduce((sum, o) => sum + (o.total || 0), 0);

      setBusinessData({
        storeName: store.name,
        totalRevenue,
        totalOrders,
        avgOrderValue,
        totalProducts: products.length,
        totalCustomers: customers.length,
        ordersByStatus,
        productsByCategory,
        lowStockProducts: lowStockProducts.map(p => p.name),
        recentRevenue,
        recentOrderCount: recentOrders.length,
        topProducts: products.slice(0, 5).map(p => ({ name: p.name, price: p.price, category: p.category })),
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error loading data",
        description: error.message,
      });
    }
  };

  const purchaseCredits = async (creditsAmount: number) => {
    // For now, simulate purchase - in production, integrate with payment
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) return;

      const { data, error } = await supabase.rpc("add_ai_credits", {
        p_user_id: session.user.id,
        p_credits: creditsAmount,
        p_source: "purchase",
      });

      if (error) throw error;

      const result = data as { success: boolean; credits_added: number; new_balance: number };
      setCredits(result.new_balance);
      setShowPurchaseDialog(false);
      toast({
        title: "Credits added!",
        description: `${creditsAmount} AI credits have been added to your account.`,
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Purchase failed",
        description: error.message,
      });
    }
  };

  const runInitialAnalysis = async () => {
    if (!businessData) return;
    
    setIsAnalyzing(true);
    const prompt = `Please provide a comprehensive business analysis including:
1. Overall business health assessment
2. Sales performance and trends
3. Product mix recommendations
4. Top 3 actionable recommendations to improve sales
5. Financial optimization suggestions`;

    await sendMessage(prompt, true);
    setIsAnalyzing(false);
  };

  const sendMessage = async (messageText: string, isSystemPrompt = false) => {
    if (!messageText.trim() || isLoading) return;

    // Check credits first
    if (credits !== null && credits < 1) {
      setShowPurchaseDialog(true);
      return;
    }

    const userMessage: Message = { role: "user", content: messageText };
    if (!isSystemPrompt) {
      setMessages(prev => [...prev, userMessage]);
      setInput("");
    }
    setIsLoading(true);

    let assistantContent = "";

    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-business-helper`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session?.access_token}`,
          },
          body: JSON.stringify({
            messages: [...messages, userMessage],
            businessData,
          }),
        }
      );

      if (response.status === 402) {
        const data = await response.json();
        if (data.reason === "insufficient_credits") {
          setCredits(data.credits || 0);
          setShowPurchaseDialog(true);
          toast({
            variant: "destructive",
            title: "No AI credits remaining",
            description: "Please purchase more credits to continue.",
          });
          setIsLoading(false);
          return;
        }
      }

      if (response.status === 429) {
        toast({
          variant: "destructive",
          title: "Rate limit exceeded",
          description: "Please wait a moment and try again.",
        });
        setIsLoading(false);
        return;
      }

      if (!response.ok || !response.body) {
        throw new Error("Failed to get AI response");
      }

      // Update credits from header if available
      const creditsRemaining = response.headers.get("X-Credits-Remaining");
      if (creditsRemaining) {
        setCredits(parseInt(creditsRemaining, 10));
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      setMessages(prev => [...prev, { role: "assistant", content: "" }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        let newlineIndex;
        while ((newlineIndex = buffer.indexOf("\n")) !== -1) {
          let line = buffer.slice(0, newlineIndex);
          buffer = buffer.slice(newlineIndex + 1);

          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (line.startsWith(":") || line.trim() === "") continue;
          if (!line.startsWith("data: ")) continue;

          const jsonStr = line.slice(6).trim();
          if (jsonStr === "[DONE]") break;

          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed.choices?.[0]?.delta?.content;
            if (content) {
              assistantContent += content;
              setMessages(prev => {
                const updated = [...prev];
                updated[updated.length - 1] = { role: "assistant", content: assistantContent };
                return updated;
              });
            }
          } catch {
            buffer = line + "\n" + buffer;
            break;
          }
        }
      }

      // Reload credits after successful message
      loadCreditsAndUsage();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to get AI response",
      });
      if (!assistantContent) {
        setMessages(prev => prev.slice(0, -1));
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="min-h-screen bg-background flex">
      <DashboardSidebar />
      
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-lg border-b border-border px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <Brain className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-foreground">AI Business Helper</h1>
                <p className="text-sm text-muted-foreground">Your intelligent business advisor</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              {/* Credits Display */}
              <div className="flex items-center gap-2 bg-muted px-4 py-2 rounded-lg">
                <Coins className="w-4 h-4 text-primary" />
                <span className="font-semibold text-foreground">{credits ?? "..."}</span>
                <span className="text-sm text-muted-foreground">credits</span>
              </div>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowHistoryDialog(true)}
              >
                <History className="w-4 h-4 mr-2" />
                Usage
              </Button>
              
              <Button
                size="sm"
                onClick={() => setShowPurchaseDialog(true)}
              >
                <Wallet className="w-4 h-4 mr-2" />
                Buy Credits
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  loadBusinessData();
                  loadCreditsAndUsage();
                }}
                disabled={isLoading}
              >
                <RefreshCw className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </header>

        <div className="flex-1 flex">
          <div className="flex-1 flex flex-col">
            {/* Stats Cards */}
            {businessData && (
              <div className="p-6 border-b border-border bg-muted/30">
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  <Card className="bg-card">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 text-muted-foreground mb-1">
                        <DollarSign className="w-4 h-4" />
                        <span className="text-xs">Total Revenue</span>
                      </div>
                      <p className="text-xl font-bold text-foreground">
                        ${businessData.totalRevenue.toFixed(2)}
                      </p>
                    </CardContent>
                  </Card>
                  <Card className="bg-card">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 text-muted-foreground mb-1">
                        <BarChart3 className="w-4 h-4" />
                        <span className="text-xs">Total Orders</span>
                      </div>
                      <p className="text-xl font-bold text-foreground">
                        {businessData.totalOrders}
                      </p>
                    </CardContent>
                  </Card>
                  <Card className="bg-card">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 text-muted-foreground mb-1">
                        <Package className="w-4 h-4" />
                        <span className="text-xs">Products</span>
                      </div>
                      <p className="text-xl font-bold text-foreground">
                        {businessData.totalProducts}
                      </p>
                    </CardContent>
                  </Card>
                  <Card className="bg-card">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 text-muted-foreground mb-1">
                        <TrendingUp className="w-4 h-4" />
                        <span className="text-xs">30-Day Revenue</span>
                      </div>
                      <p className="text-xl font-bold text-foreground">
                        ${businessData.recentRevenue.toFixed(2)}
                      </p>
                    </CardContent>
                  </Card>
                  <Card className="bg-gradient-to-br from-primary/10 to-accent/10 border-primary/20">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 text-primary mb-1">
                        <Coins className="w-4 h-4" />
                        <span className="text-xs font-medium">AI Credits</span>
                      </div>
                      <p className="text-xl font-bold text-primary">
                        {credits ?? "..."}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {totalUsedToday} used today
                      </p>
                    </CardContent>
                  </Card>
                </div>
              </div>
            )}

            {/* Low Credits Warning */}
            {credits !== null && credits <= 3 && credits > 0 && (
              <div className="mx-6 mt-4 p-4 bg-amber-500/10 border border-amber-500/20 rounded-lg flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-amber-500" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">Low credits</p>
                  <p className="text-xs text-muted-foreground">You have {credits} credit{credits > 1 ? "s" : ""} remaining.</p>
                </div>
                <Button size="sm" onClick={() => setShowPurchaseDialog(true)}>
                  Buy More
                </Button>
              </div>
            )}

            {/* Messages Area */}
            <ScrollArea className="flex-1 p-6" ref={scrollRef}>
              {messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center">
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mb-6">
                    <Sparkles className="w-10 h-10 text-primary" />
                  </div>
                  <h2 className="text-2xl font-semibold text-foreground mb-2">
                    Welcome to AI Business Helper
                  </h2>
                  <p className="text-muted-foreground mb-2 max-w-md">
                    I can analyze your sales, suggest products, provide financial advice, and help grow your business.
                  </p>
                  <p className="text-sm text-muted-foreground mb-8">
                    Each question costs <span className="font-semibold text-primary">1 credit</span>
                  </p>
                  
                  {credits === 0 ? (
                    <Button size="lg" onClick={() => setShowPurchaseDialog(true)}>
                      <Wallet className="w-4 h-4 mr-2" />
                      Purchase Credits to Start
                    </Button>
                  ) : (
                    <>
                      <Button
                        size="lg"
                        onClick={runInitialAnalysis}
                        disabled={isAnalyzing || !businessData}
                        className="mb-8"
                      >
                        {isAnalyzing ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Analyzing...
                          </>
                        ) : (
                          <>
                            <Brain className="w-4 h-4 mr-2" />
                            Run Full Business Analysis
                          </>
                        )}
                      </Button>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-2xl">
                        {quickPrompts.map((prompt, i) => (
                          <Button
                            key={i}
                            variant="outline"
                            className="h-auto p-4 justify-start text-left"
                            onClick={() => sendMessage(prompt.prompt)}
                            disabled={isLoading || credits === 0}
                          >
                            <prompt.icon className="w-5 h-5 mr-3 text-primary shrink-0" />
                            <span>{prompt.label}</span>
                          </Button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <div className="space-y-6 max-w-3xl mx-auto">
                  {messages.map((msg, i) => (
                    <div
                      key={i}
                      className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                          msg.role === "user"
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-foreground"
                        }`}
                      >
                        <div className="whitespace-pre-wrap text-sm leading-relaxed">
                          {msg.content || (
                            <span className="flex items-center gap-2">
                              <Loader2 className="w-4 h-4 animate-spin" />
                              Thinking...
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>

            {/* Input Area */}
            <div className="border-t border-border p-4 bg-background">
              <form onSubmit={handleSubmit} className="max-w-3xl mx-auto flex gap-3">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={credits === 0 ? "Purchase credits to ask questions..." : "Ask about your business..."}
                  disabled={isLoading || credits === 0}
                  className="flex-1"
                />
                <Button type="submit" disabled={isLoading || !input.trim() || credits === 0}>
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </Button>
              </form>
              {credits !== null && credits > 0 && (
                <div className="flex flex-wrap gap-2 mt-3 max-w-3xl mx-auto">
                  {quickPrompts.map((prompt, i) => (
                    <Badge
                      key={i}
                      variant="secondary"
                      className="cursor-pointer hover:bg-secondary/80"
                      onClick={() => !isLoading && sendMessage(prompt.prompt)}
                    >
                      <prompt.icon className="w-3 h-3 mr-1" />
                      {prompt.label}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Purchase Credits Dialog */}
      <Dialog open={showPurchaseDialog} onOpenChange={setShowPurchaseDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Coins className="w-5 h-5 text-primary" />
              Purchase AI Credits
            </DialogTitle>
            <DialogDescription>
              Select a package to continue using AI Business Helper
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-3 py-4">
            {AI_CREDIT_PACKAGES.map((pkg) => (
              <button
                key={pkg.credits}
                onClick={() => purchaseCredits(pkg.credits)}
                className={`w-full p-4 rounded-lg border text-left transition-all hover:border-primary/50 ${
                  pkg.popular ? "border-primary bg-primary/5" : "border-border"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-foreground">{pkg.label}</span>
                      {pkg.popular && (
                        <Badge variant="default" className="text-xs">Popular</Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">{pkg.credits} AI credits</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-lg text-foreground">₹{pkg.price}</p>
                    <p className="text-xs text-muted-foreground">₹{(pkg.price / pkg.credits).toFixed(1)}/credit</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
          
          <div className="text-center">
            <Link to="/wallet" className="text-sm text-primary hover:underline">
              View full wallet & transactions →
            </Link>
          </div>
        </DialogContent>
      </Dialog>

      {/* Usage History Dialog */}
      <Dialog open={showHistoryDialog} onOpenChange={setShowHistoryDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <History className="w-5 h-5 text-primary" />
              AI Usage History
            </DialogTitle>
            <DialogDescription>
              Your recent AI credit usage
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4">
            <div className="flex items-center justify-between mb-4 p-3 bg-muted rounded-lg">
              <span className="text-sm text-muted-foreground">Credits remaining</span>
              <span className="font-bold text-foreground">{credits ?? 0}</span>
            </div>
            
            <ScrollArea className="h-[300px]">
              {usageHistory.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <History className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p>No usage history yet</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {usageHistory.map((record) => (
                    <div
                      key={record.id}
                      className="p-3 border border-border rounded-lg"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <Badge variant="secondary" className="text-xs">
                          {record.feature.replace("_", " ")}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          -{record.credits_used} credit
                        </span>
                      </div>
                      {record.message_preview && (
                        <p className="text-sm text-muted-foreground truncate">
                          {record.message_preview}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(record.created_at).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AIBusinessHelper;
