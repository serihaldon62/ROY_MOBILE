import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import {
  Brain,
  Send,
  Loader2,
  BarChart3,
  ShoppingBag,
  Video,
  ArrowRight,
  TrendingUp,
  DollarSign,
  Package,
  Users,
  Play,
  Eye,
  Heart,
  MessageCircle,
} from "lucide-react";

type DemoTab = "ai" | "analytics" | "storefront" | "live";

const demoMessages = [
  { role: "user" as const, content: "Analyze my sales trends" },
  { 
    role: "assistant" as const, 
    content: "Based on your data, I can see a 23% increase in sales this month! 📈\n\nTop performers:\n• Premium Headphones (+45%)\n• Wireless Charger (+32%)\n\nRecommendation: Stock up on electronics - they're trending!" 
  },
];

const mockProducts = [
  { name: "Premium Headphones", price: 2499, sales: 45, image: "🎧" },
  { name: "Wireless Charger", price: 999, sales: 32, image: "🔌" },
  { name: "Smart Watch", price: 4999, sales: 28, image: "⌚" },
  { name: "Bluetooth Speaker", price: 1499, sales: 21, image: "🔊" },
];

const mockAnalytics = {
  revenue: 125430,
  orders: 342,
  customers: 198,
  avgOrder: 367,
};

const tabs = [
  { id: "ai" as const, label: "AI Helper", icon: Brain, color: "primary" },
  { id: "analytics" as const, label: "Analytics", icon: BarChart3, color: "blue" },
  { id: "storefront" as const, label: "Storefront", icon: ShoppingBag, color: "green" },
  { id: "live" as const, label: "Live Selling", icon: Video, color: "red" },
];

interface DemoContentProps {
  activeTab: DemoTab;
  showResponse: boolean;
  isTyping: boolean;
  demoInput: string;
  setDemoInput: (value: string) => void;
  handleDemoSubmit: (e: React.FormEvent) => void;
  animatedRevenue: number;
  isLivePlaying: boolean;
  setIsLivePlaying: (value: boolean) => void;
}

const DemoContent = ({
  activeTab,
  showResponse,
  isTyping,
  demoInput,
  setDemoInput,
  handleDemoSubmit,
  animatedRevenue,
  isLivePlaying,
  setIsLivePlaying,
}: DemoContentProps) => {
  return (
    <motion.div layout className="max-w-5xl mx-auto">
      <Card className="overflow-hidden border-2 border-border/50 shadow-2xl">
        {/* Browser Chrome */}
        <div className="bg-muted/50 border-b border-border px-4 py-3 flex items-center gap-3">
          <div className="flex gap-2">
            <div className="w-3 h-3 rounded-full bg-red-400" />
            <div className="w-3 h-3 rounded-full bg-yellow-400" />
            <div className="w-3 h-3 rounded-full bg-green-400" />
          </div>
          <div className="flex-1 bg-background rounded-lg px-4 py-1.5 text-sm text-muted-foreground">
            growglobal.cloud/dashboard
          </div>
        </div>

        <CardContent className="p-0">
          <AnimatePresence mode="wait">
            {/* AI Helper Demo */}
            {activeTab === "ai" && (
              <motion.div
                key="ai"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="p-6 min-h-[400px]"
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                    <Brain className="w-5 h-5 text-primary-foreground" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">AI Business Helper</h3>
                    <p className="text-sm text-muted-foreground">Ask anything about your business</p>
                  </div>
                  <Badge className="ml-auto">Demo Mode</Badge>
                </div>

                <div className="space-y-4 mb-6 min-h-[200px]">
                  {showResponse && demoMessages.map((msg, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.3 }}
                      className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                          msg.role === "user"
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-foreground"
                        }`}
                      >
                        <p className="text-sm whitespace-pre-line">{msg.content}</p>
                      </div>
                    </motion.div>
                  ))}
                  
                  {isTyping && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex justify-start"
                    >
                      <div className="bg-muted rounded-2xl px-4 py-3 flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin text-primary" />
                        <span className="text-sm text-muted-foreground">AI is thinking...</span>
                      </div>
                    </motion.div>
                  )}

                  {!showResponse && !isTyping && (
                    <div className="text-center py-12 text-muted-foreground">
                      <Brain className="w-12 h-12 mx-auto mb-3 opacity-30" />
                      <p>Type a question below to see AI in action</p>
                    </div>
                  )}
                </div>

                <form onSubmit={handleDemoSubmit} className="flex gap-3">
                  <Input
                    value={demoInput}
                    onChange={(e) => setDemoInput(e.target.value)}
                    placeholder="Try: 'Analyze my sales trends'"
                    className="flex-1"
                  />
                  <Button type="submit" disabled={isTyping}>
                    {isTyping ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  </Button>
                </form>
              </motion.div>
            )}

            {/* Analytics Demo */}
            {activeTab === "analytics" && (
              <motion.div
                key="analytics"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="p-6 min-h-[400px]"
              >
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-semibold text-foreground text-lg">Business Analytics</h3>
                  <Badge variant="secondary">Live Data</Badge>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                  {[
                    { label: "Revenue", value: `₹${animatedRevenue.toLocaleString()}`, icon: DollarSign, color: "text-green-500" },
                    { label: "Orders", value: mockAnalytics.orders, icon: Package, color: "text-blue-500" },
                    { label: "Customers", value: mockAnalytics.customers, icon: Users, color: "text-purple-500" },
                    { label: "Avg Order", value: `₹${mockAnalytics.avgOrder}`, icon: TrendingUp, color: "text-orange-500" },
                  ].map((stat, i) => (
                    <motion.div
                      key={stat.label}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.1 }}
                      className="p-4 bg-muted/50 rounded-xl"
                    >
                      <stat.icon className={`w-5 h-5 ${stat.color} mb-2`} />
                      <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                      <p className="text-sm text-muted-foreground">{stat.label}</p>
                    </motion.div>
                  ))}
                </div>

                {/* Mini Chart */}
                <div className="bg-muted/30 rounded-xl p-4">
                  <p className="text-sm font-medium text-foreground mb-4">Revenue Trend (Last 7 Days)</p>
                  <div className="flex items-end gap-2 h-24">
                    {[65, 45, 78, 52, 89, 73, 95].map((height, i) => (
                      <motion.div
                        key={i}
                        initial={{ height: 0 }}
                        animate={{ height: `${height}%` }}
                        transition={{ delay: i * 0.1, duration: 0.5 }}
                        className="flex-1 bg-gradient-to-t from-primary to-primary/50 rounded-t-lg"
                      />
                    ))}
                  </div>
                  <div className="flex justify-between mt-2 text-xs text-muted-foreground">
                    <span>Mon</span>
                    <span>Tue</span>
                    <span>Wed</span>
                    <span>Thu</span>
                    <span>Fri</span>
                    <span>Sat</span>
                    <span>Sun</span>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Storefront Demo */}
            {activeTab === "storefront" && (
              <motion.div
                key="storefront"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="min-h-[400px]"
              >
                {/* Store Header */}
                <div className="bg-gradient-to-r from-primary to-accent p-6 text-primary-foreground">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center text-2xl">
                      🛍️
                    </div>
                    <div>
                      <h3 className="font-bold text-lg">Demo Store</h3>
                      <p className="text-sm opacity-80">Premium Electronics & Accessories</p>
                    </div>
                  </div>
                </div>

                <div className="p-6">
                  <h4 className="font-semibold text-foreground mb-4">Featured Products</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {mockProducts.map((product, i) => (
                      <motion.div
                        key={product.name}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="bg-card border border-border rounded-xl p-4 hover:shadow-lg transition-shadow cursor-pointer group"
                      >
                        <div className="text-4xl mb-3 group-hover:scale-110 transition-transform text-center">
                          {product.image}
                        </div>
                        <h5 className="font-medium text-foreground text-sm truncate">{product.name}</h5>
                        <p className="text-primary font-bold">₹{product.price.toLocaleString()}</p>
                        <p className="text-xs text-muted-foreground">{product.sales} sold</p>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Live Selling Demo */}
            {activeTab === "live" && (
              <motion.div
                key="live"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="min-h-[400px] bg-gradient-to-br from-gray-900 to-gray-800 relative"
              >
                {/* Live Badge */}
                <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
                  <Badge variant="destructive" className="animate-pulse gap-1">
                    <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                    LIVE
                  </Badge>
                  <Badge variant="secondary" className="bg-black/50 text-white">
                    <Eye className="w-3 h-3 mr-1" /> 1.2K watching
                  </Badge>
                </div>

                {/* Mock Video Area */}
                <div className="flex items-center justify-center h-[300px] relative">
                  {isLivePlaying ? (
                    <motion.div
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="text-center text-white"
                    >
                      <div className="text-6xl mb-4 animate-bounce">📱</div>
                      <p className="text-lg font-semibold">Showcasing: Premium Headphones</p>
                      <p className="text-primary text-2xl font-bold mt-2">₹2,499</p>
                    </motion.div>
                  ) : (
                    <Button
                      size="lg"
                      onClick={() => setIsLivePlaying(true)}
                      className="bg-white/20 hover:bg-white/30 text-white border-0"
                    >
                      <Play className="w-6 h-6 mr-2" />
                      Watch Demo
                    </Button>
                  )}
                </div>

                {/* Live Chat Preview */}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                  <div className="space-y-2 max-h-24 overflow-hidden">
                    {[
                      { user: "Sarah K.", msg: "These look amazing! 😍" },
                      { user: "Mike R.", msg: "Just ordered 2! 🛒" },
                      { user: "Emma T.", msg: "Best price I've seen!" },
                    ].map((chat, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.2 }}
                        className="flex items-center gap-2 text-sm"
                      >
                        <span className="text-primary font-medium">{chat.user}</span>
                        <span className="text-white/80">{chat.msg}</span>
                      </motion.div>
                    ))}
                  </div>

                  <div className="flex gap-4 mt-3 text-white/60 text-sm">
                    <button className="flex items-center gap-1 hover:text-white transition-colors">
                      <Heart className="w-4 h-4" /> 2.4K
                    </button>
                    <button className="flex items-center gap-1 hover:text-white transition-colors">
                      <MessageCircle className="w-4 h-4" /> 856
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </CardContent>
      </Card>
    </motion.div>
  );
};

interface InteractiveDemoProps {
  embedded?: boolean;
}

export const InteractiveDemo = ({ embedded = false }: InteractiveDemoProps) => {
  const [activeTab, setActiveTab] = useState<DemoTab>("ai");
  const [demoInput, setDemoInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showResponse, setShowResponse] = useState(false);
  const [animatedRevenue, setAnimatedRevenue] = useState(0);
  const [isLivePlaying, setIsLivePlaying] = useState(false);

  useEffect(() => {
    if (activeTab === "analytics") {
      let start = 0;
      const end = mockAnalytics.revenue;
      const duration = 1500;
      const increment = end / (duration / 16);
      
      const timer = setInterval(() => {
        start += increment;
        if (start >= end) {
          setAnimatedRevenue(end);
          clearInterval(timer);
        } else {
          setAnimatedRevenue(Math.floor(start));
        }
      }, 16);
      
      return () => clearInterval(timer);
    }
  }, [activeTab]);

  const handleDemoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!demoInput.trim()) return;
    
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      setShowResponse(true);
    }, 1500);
  };

  const handleTabChange = (tabId: DemoTab) => {
    setActiveTab(tabId);
    setShowResponse(false);
    setDemoInput("");
  };

  // When embedded, render just the demo content without section wrapper
  if (embedded) {
    return (
      <div className="max-w-5xl mx-auto">
        {/* Tab Navigation */}
        <div className="flex flex-wrap justify-center gap-3 mb-8">
          {tabs.map((tab) => (
            <Button
              key={tab.id}
              variant={activeTab === tab.id ? "default" : "outline"}
              onClick={() => handleTabChange(tab.id)}
              className="gap-2"
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </Button>
          ))}
        </div>

        <DemoContent
          activeTab={activeTab}
          showResponse={showResponse}
          isTyping={isTyping}
          demoInput={demoInput}
          setDemoInput={setDemoInput}
          handleDemoSubmit={handleDemoSubmit}
          animatedRevenue={animatedRevenue}
          isLivePlaying={isLivePlaying}
          setIsLivePlaying={setIsLivePlaying}
        />
      </div>
    );
  }

  return (
    <section className="py-24 bg-background relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-radial from-primary/5 to-transparent rounded-full" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="inline-block px-4 py-1.5 rounded-full bg-accent/10 text-accent text-sm font-medium mb-4">
            Interactive Demo
          </span>
          <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
            Experience the{" "}
            <span className="text-gradient">Platform Live</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            Try our features right here - no signup required
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex flex-wrap justify-center gap-3 mb-8">
          {tabs.map((tab) => (
            <Button
              key={tab.id}
              variant={activeTab === tab.id ? "default" : "outline"}
              onClick={() => handleTabChange(tab.id)}
              className="gap-2"
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </Button>
          ))}
        </div>

        <DemoContent
          activeTab={activeTab}
          showResponse={showResponse}
          isTyping={isTyping}
          demoInput={demoInput}
          setDemoInput={setDemoInput}
          handleDemoSubmit={handleDemoSubmit}
          animatedRevenue={animatedRevenue}
          isLivePlaying={isLivePlaying}
          setIsLivePlaying={setIsLivePlaying}
        />

        {/* CTA */}
        <div className="text-center mt-12">
          <Link to="/auth">
            <Button size="lg" className="group">
              Get Started Free
              <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
          <p className="text-sm text-muted-foreground mt-3">
            No credit card required • Setup in 2 minutes
          </p>
        </div>
      </div>
    </section>
  );
};
