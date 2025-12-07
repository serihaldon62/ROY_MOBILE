import { MessageCircle, Package, ShoppingCart, Bell, CheckCircle2 } from "lucide-react";

const commands = [
  { command: "/addproduct", description: "Add a new product with photos and details", icon: Package },
  { command: "/orders", description: "View recent orders and their status", icon: ShoppingCart },
  { command: "/inventory", description: "Check and update stock levels", icon: Bell },
  { command: "/stats", description: "Get daily sales summary", icon: CheckCircle2 },
];

export const WhatsAppSection = () => {
  return (
    <section id="whatsapp" className="py-24 bg-secondary/30 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 left-0 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Content */}
          <div>
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <MessageCircle className="w-4 h-4" />
              WhatsApp Integration
            </span>
            <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-6">
              Run Your Store from{" "}
              <span className="text-gradient">WhatsApp</span>
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              No need to open your laptop. Manage everything from WhatsApp with simple commands. 
              Get instant notifications when orders come in.
            </p>

            {/* Command list */}
            <div className="space-y-4">
              {commands.map((cmd, index) => (
                <div
                  key={cmd.command}
                  className="flex items-start gap-4 p-4 rounded-xl bg-card border border-border/50 hover:border-primary/30 transition-all duration-300"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <cmd.icon className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <code className="text-sm font-mono font-semibold text-foreground">
                      {cmd.command}
                    </code>
                    <p className="text-sm text-muted-foreground mt-1">
                      {cmd.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Phone mockup */}
          <div className="flex justify-center lg:justify-end">
            <div className="relative">
              {/* Phone frame */}
              <div className="w-72 h-[580px] bg-foreground rounded-[3rem] p-2 shadow-elevated">
                <div className="w-full h-full bg-card rounded-[2.5rem] overflow-hidden relative">
                  {/* Notch */}
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-foreground rounded-b-2xl" />
                  
                  {/* WhatsApp header */}
                  <div className="bg-primary pt-8 pb-4 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary-foreground/20 flex items-center justify-center">
                        <MessageCircle className="w-5 h-5 text-primary-foreground" />
                      </div>
                      <div>
                        <p className="font-semibold text-primary-foreground text-sm">StoreCraft Bot</p>
                        <p className="text-xs text-primary-foreground/70">online</p>
                      </div>
                    </div>
                  </div>

                  {/* Chat area */}
                  <div className="p-4 space-y-3 bg-[#e5ddd5]">
                    {/* User message */}
                    <div className="flex justify-end">
                      <div className="bg-[#dcf8c6] rounded-lg rounded-tr-none px-3 py-2 max-w-[200px] shadow-sm">
                        <p className="text-sm text-foreground">/orders</p>
                        <p className="text-xs text-muted-foreground text-right mt-1">10:30 AM</p>
                      </div>
                    </div>

                    {/* Bot response */}
                    <div className="flex justify-start">
                      <div className="bg-card rounded-lg rounded-tl-none px-3 py-2 max-w-[220px] shadow-sm">
                        <p className="text-sm text-foreground font-medium mb-2">📦 Recent Orders</p>
                        <div className="space-y-1.5 text-xs text-muted-foreground">
                          <p>#1234 - $89.00 ✅ Shipped</p>
                          <p>#1235 - $156.00 ⏳ Processing</p>
                          <p>#1236 - $45.00 📦 Packed</p>
                        </div>
                        <p className="text-xs text-muted-foreground text-right mt-2">10:30 AM</p>
                      </div>
                    </div>

                    {/* User message */}
                    <div className="flex justify-end">
                      <div className="bg-[#dcf8c6] rounded-lg rounded-tr-none px-3 py-2 max-w-[200px] shadow-sm">
                        <p className="text-sm text-foreground">/stats</p>
                        <p className="text-xs text-muted-foreground text-right mt-1">10:31 AM</p>
                      </div>
                    </div>

                    {/* Bot response */}
                    <div className="flex justify-start">
                      <div className="bg-card rounded-lg rounded-tl-none px-3 py-2 max-w-[220px] shadow-sm">
                        <p className="text-sm text-foreground font-medium mb-2">📊 Today's Stats</p>
                        <div className="space-y-1 text-xs">
                          <p className="text-muted-foreground">Sales: <span className="text-primary font-semibold">$1,234</span></p>
                          <p className="text-muted-foreground">Orders: <span className="text-foreground font-semibold">12</span></p>
                          <p className="text-muted-foreground">Visitors: <span className="text-foreground font-semibold">340</span></p>
                        </div>
                        <p className="text-xs text-muted-foreground text-right mt-2">10:31 AM</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating notification */}
              <div className="absolute -right-8 top-32 p-3 rounded-xl bg-card shadow-card border border-border/50 animate-float">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center">
                    <Bell className="w-4 h-4 text-accent" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-foreground">New Order!</p>
                    <p className="text-xs text-muted-foreground">$89.00</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
