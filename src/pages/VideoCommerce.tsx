import { Link } from "react-router-dom";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import { Button } from "@/components/ui/button";
import { 
  Video, 
  Play, 
  ShoppingBag, 
  Radio, 
  Smartphone, 
  Share2, 
  BarChart3, 
  Users, 
  Sparkles,
  ArrowRight,
  Clock,
  TrendingUp,
  Eye,
  MessageCircle,
  CheckCircle2,
  ChevronDown
} from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";
import { Helmet } from "react-helmet-async";

const VideoCommerce = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const features = [
    {
      icon: Radio,
      title: "Live Streaming",
      description: "Broadcast live to your customers and showcase products in real-time with interactive chat.",
      color: "primary",
    },
    {
      icon: Video,
      title: "Shoppable Videos",
      description: "Create product-tagged videos that let customers buy directly while watching.",
      color: "accent",
    },
    {
      icon: MessageCircle,
      title: "Real-time Chat",
      description: "Engage with viewers through live chat during broadcasts for instant interaction.",
      color: "primary",
    },
    {
      icon: Share2,
      title: "Multi-platform Sync",
      description: "Broadcast simultaneously to your store, Facebook, Instagram, and YouTube.",
      color: "accent",
    },
  ];

  const benefits = [
    {
      icon: Eye,
      stat: "3x",
      title: "Higher Engagement",
      description: "Video content captures attention and keeps customers browsing longer.",
    },
    {
      icon: TrendingUp,
      stat: "40%",
      title: "More Conversions",
      description: "Interactive videos turn browsers into buyers with seamless checkout.",
    },
    {
      icon: Clock,
      stat: "24/7",
      title: "Always Selling",
      description: "Livestream replays continue generating sales around the clock.",
    },
    {
      icon: Users,
      stat: "10x",
      title: "Audience Reach",
      description: "Expand your reach across multiple platforms simultaneously.",
    },
  ];

  const useCases = [
    {
      title: "Fashion & Apparel",
      description: "Showcase fits, fabrics, and styling tips through live try-ons and shoppable lookbooks.",
      image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=600&h=400&fit=crop",
    },
    {
      title: "Beauty & Cosmetics",
      description: "Demonstrate product application, share tutorials, and answer questions in real-time.",
      image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&h=400&fit=crop",
    },
    {
      title: "Electronics & Gadgets",
      description: "Unbox products, show features in action, and compare options for your audience.",
      image: "https://images.unsplash.com/photo-1468495244123-6c6c332eeece?w=600&h=400&fit=crop",
    },
    {
      title: "Home & Living",
      description: "Give virtual tours of products in real settings and demonstrate functionality.",
      image: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600&h=400&fit=crop",
    },
  ];

  const faqs = [
    {
      question: "How does live streaming work with my online store?",
      answer: "Our live streaming integrates directly with your store. Customers can watch your broadcast and purchase featured products with a single click, all without leaving the video experience.",
    },
    {
      question: "Can customers rewatch the livestreams anytime?",
      answer: "Yes! All livestreams are automatically saved as replays. Customers can watch at their convenience, and the shoppable product links remain active, so you continue generating sales 24/7.",
    },
    {
      question: "Do I need special equipment for livestreaming?",
      answer: "Not at all! You can start live streaming with just your smartphone. Our mobile-first platform lets you broadcast from anywhere with a stable internet connection.",
    },
    {
      question: "Can I stream to multiple platforms at once?",
      answer: "Yes! You can simultaneously broadcast to your online store and social platforms like Facebook, Instagram, and YouTube, maximizing your audience reach.",
    },
    {
      question: "How do shoppable videos work?",
      answer: "You can tag products in your videos. When viewers see something they like, they can tap to view details and add to cart instantly, creating a seamless 'watch and buy' experience.",
    },
    {
      question: "Is there an additional cost for video commerce features?",
      answer: "Video commerce features are included in our Pro and Business plans at no extra cost. You get access to live streaming, shoppable videos, and analytics all in one package.",
    },
  ];

  return (
    <>
      <Helmet>
        <title>Video Commerce Solution | Live Streaming & Shoppable Videos | StoreFlow</title>
        <meta name="description" content="Engage with customers via shoppable videos and live streaming for a unique shopping experience. Convert traffic into sales effortlessly." />
        <meta property="og:title" content="Video Commerce Solution | Interactive Shopping | StoreFlow" />
        <meta property="og:description" content="Engage with customers via shoppable videos and live streaming for a unique shopping experience. Convert traffic into sales effortlessly." />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
      </Helmet>

      <div className="min-h-screen bg-background">
        <Navbar />

        {/* Hero Section */}
        <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden pt-20">
          {/* Background gradients */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/4 -left-20 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse-soft" />
            <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-accent/10 rounded-full blur-3xl animate-pulse-soft" style={{ animationDelay: "1.5s" }} />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-3xl" />
          </div>

          <div className="container mx-auto px-4 relative z-10">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              {/* Left content */}
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6 }}
              >
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
                  <Video className="w-4 h-4 text-primary" />
                  <span className="text-sm font-medium text-primary">Video Commerce</span>
                </div>

                <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6 leading-tight">
                  Immerse Your Customers in an{" "}
                  <span className="text-gradient">Elevated Shopping Journey</span>
                </h1>

                <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
                  Transform your online store into a digital showroom with live streaming and shoppable videos. Create an unparalleled discovery journey that makes customers feel they're shopping in-store.
                </p>

                <div className="flex flex-col sm:flex-row gap-4">
                  <Button variant="hero" size="xl" asChild>
                    <Link to="/auth">
                      Start Free Trial
                      <ArrowRight className="w-5 h-5" />
                    </Link>
                  </Button>
                  <Button variant="glass" size="xl" asChild>
                    <Link to="/demo-store">
                      <Play className="w-5 h-5" />
                      Watch Demo
                    </Link>
                  </Button>
                </div>
              </motion.div>

              {/* Right - Video mockup */}
              <motion.div
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="relative"
              >
                <div className="relative bg-gradient-to-br from-card to-muted rounded-3xl p-2 shadow-elevated">
                  {/* Phone mockup */}
                  <div className="relative aspect-[9/16] max-w-xs mx-auto bg-foreground/95 rounded-[2rem] p-2 shadow-2xl">
                    <div className="absolute top-4 left-1/2 -translate-x-1/2 w-24 h-6 bg-background/10 rounded-full" />
                    <div className="w-full h-full bg-gradient-to-br from-primary/20 via-background to-accent/20 rounded-[1.75rem] overflow-hidden relative">
                      {/* Live indicator */}
                      <div className="absolute top-4 left-4 flex items-center gap-2">
                        <span className="relative flex h-3 w-3">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-destructive opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-3 w-3 bg-destructive"></span>
                        </span>
                        <span className="text-white text-xs font-bold bg-destructive/80 px-2 py-0.5 rounded">LIVE</span>
                        <span className="text-white/80 text-xs flex items-center gap-1">
                          <Eye className="w-3 h-3" />
                          1.2k
                        </span>
                      </div>

                      {/* Video content placeholder */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-center">
                          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/20 flex items-center justify-center">
                            <Play className="w-8 h-8 text-primary" />
                          </div>
                          <p className="text-muted-foreground text-sm">Live Shopping Experience</p>
                        </div>
                      </div>

                      {/* Product card overlay */}
                      <div className="absolute bottom-16 left-4 right-4">
                        <div className="bg-card/95 backdrop-blur-sm rounded-xl p-3 shadow-lg">
                          <div className="flex gap-3">
                            <div className="w-14 h-14 bg-muted rounded-lg flex items-center justify-center">
                              <ShoppingBag className="w-6 h-6 text-muted-foreground" />
                            </div>
                            <div className="flex-1">
                              <p className="font-medium text-sm text-foreground">Featured Product</p>
                              <p className="text-primary font-bold">$99.00</p>
                            </div>
                            <Button size="sm" className="self-center">Buy Now</Button>
                          </div>
                        </div>
                      </div>

                      {/* Chat messages */}
                      <div className="absolute bottom-4 left-4 right-4 space-y-2">
                        <div className="bg-foreground/20 backdrop-blur-sm rounded-full px-3 py-1.5 text-xs text-white inline-block">
                          💬 "Love this product!"
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Floating elements */}
                  <div className="absolute -top-4 -right-4 bg-card shadow-card rounded-xl p-3 flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                      <Users className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Viewers</p>
                      <p className="font-bold text-foreground">1,234</p>
                    </div>
                  </div>

                  <div className="absolute -bottom-4 -left-4 bg-card shadow-card rounded-xl p-3 flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center">
                      <TrendingUp className="w-4 h-4 text-accent" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Sales Today</p>
                      <p className="font-bold text-foreground">$4,892</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section className="py-24 bg-muted/30">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center max-w-3xl mx-auto mb-16"
            >
              <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
                Minimal Setup, Optimal Results
              </span>
              <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
                Instant & Interactive{" "}
                <span className="text-gradient">Shopping Experience</span>
              </h2>
              <p className="text-lg text-muted-foreground">
                Let our innovative tools and advanced technologies do the heavy lifting while you watch your business soar.
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((feature, index) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="group p-6 rounded-2xl bg-card border border-border/50 hover:border-primary/30 transition-all duration-300 hover:shadow-card"
                >
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110 ${
                    feature.color === "primary" ? "bg-primary/10" : "bg-accent/10"
                  }`}>
                    <feature.icon className={`w-6 h-6 ${
                      feature.color === "primary" ? "text-primary" : "text-accent"
                    }`} />
                  </div>
                  <h3 className="font-display font-semibold text-lg text-foreground mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Live Streaming Section */}
        <section className="py-24 relative overflow-hidden">
          <div className="container mx-auto px-4">
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
              >
                <span className="inline-block px-4 py-1.5 rounded-full bg-destructive/10 text-destructive text-sm font-medium mb-4">
                  <Radio className="w-4 h-4 inline mr-2" />
                  Live Streaming
                </span>
                <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-6">
                  Deliver an Immersive Multi-Sensory Experience
                </h2>
                <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
                  Through shoppable livestream, make online shopping much more enjoyable and convert traffic into revenue effortlessly. Interact with customers in real-time and answer their questions instantly.
                </p>

                <ul className="space-y-4 mb-8">
                  {[
                    "Real-time customer interaction with live chat",
                    "One-click product purchases during streams",
                    "Camera switching for dynamic presentations",
                    "Viewer analytics and engagement tracking",
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                      <span className="text-foreground">{item}</span>
                    </li>
                  ))}
                </ul>

                <Button variant="hero" size="lg" asChild>
                  <Link to="/auth">
                    Start Live Selling
                    <ArrowRight className="w-5 h-5" />
                  </Link>
                </Button>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="relative"
              >
                <div className="aspect-video bg-gradient-to-br from-primary/5 to-accent/5 rounded-2xl border border-border/50 overflow-hidden shadow-elevated">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-destructive/10 flex items-center justify-center">
                        <Radio className="w-10 h-10 text-destructive animate-pulse" />
                      </div>
                      <p className="text-foreground font-medium mb-2">Live Commerce Demo</p>
                      <p className="text-muted-foreground text-sm">Interactive shopping experience</p>
                    </div>
                  </div>
                  {/* Chat overlay mockup */}
                  <div className="absolute bottom-4 right-4 w-64 space-y-2">
                    <div className="bg-card/95 backdrop-blur-sm rounded-lg p-2 text-sm shadow-sm">
                      <span className="font-medium text-primary">Sarah:</span> Any other colors available?
                    </div>
                    <div className="bg-card/95 backdrop-blur-sm rounded-lg p-2 text-sm shadow-sm">
                      <span className="font-medium text-accent">Mike:</span> Love the quality! 🔥
                    </div>
                    <div className="bg-card/95 backdrop-blur-sm rounded-lg p-2 text-sm shadow-sm">
                      <span className="font-medium text-primary">Emma:</span> Just ordered mine!
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Shoppable Videos Section */}
        <section className="py-24 bg-foreground text-background relative overflow-hidden">
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-1/4 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
          </div>

          <div className="container mx-auto px-4 relative z-10">
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="order-2 lg:order-1"
              >
                <div className="grid grid-cols-2 gap-4">
                  <div className="aspect-[9/16] bg-gradient-to-br from-primary/20 to-primary/5 rounded-2xl flex items-center justify-center">
                    <Video className="w-12 h-12 text-primary/50" />
                  </div>
                  <div className="aspect-[9/16] bg-gradient-to-br from-accent/20 to-accent/5 rounded-2xl flex items-center justify-center">
                    <Play className="w-12 h-12 text-accent/50" />
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="order-1 lg:order-2"
              >
                <span className="inline-block px-4 py-1.5 rounded-full bg-primary/20 text-primary text-sm font-medium mb-4">
                  <Video className="w-4 h-4 inline mr-2" />
                  Shoppable Videos
                </span>
                <h2 className="font-display text-3xl md:text-4xl font-bold mb-6">
                  Generate Sales 24/7 Through Video Content
                </h2>
                <p className="text-lg text-background/70 mb-6 leading-relaxed">
                  Our exclusive "shoppable video" function enables a complete showcase of product features and efficacy, stimulating customer desire while building brand affinity.
                </p>

                <ul className="space-y-4 mb-8">
                  {[
                    "Product tagging for seamless watch-and-buy",
                    "Import videos directly from Instagram",
                    "Livestream replays with active product links",
                    "Video analytics and performance tracking",
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                      <span className="text-background/90">{item}</span>
                    </li>
                  ))}
                </ul>

                <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90" asChild>
                  <Link to="/auth">
                    Create Shoppable Videos
                    <ArrowRight className="w-5 h-5" />
                  </Link>
                </Button>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Benefits Stats */}
        <section className="py-24">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center max-w-3xl mx-auto mb-16"
            >
              <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
                Why Video Commerce{" "}
                <span className="text-gradient">Works</span>
              </h2>
              <p className="text-lg text-muted-foreground">
                Transform your business with the power of interactive video shopping.
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {benefits.map((benefit, index) => (
                <motion.div
                  key={benefit.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="text-center"
                >
                  <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-primary/10 flex items-center justify-center">
                    <benefit.icon className="w-8 h-8 text-primary" />
                  </div>
                  <p className="text-5xl font-bold text-gradient mb-2">{benefit.stat}</p>
                  <h3 className="font-display font-semibold text-lg text-foreground mb-2">
                    {benefit.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {benefit.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Use Cases */}
        <section className="py-24 bg-muted/30">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center max-w-3xl mx-auto mb-16"
            >
              <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
                Use Cases
              </span>
              <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
                Perfect for{" "}
                <span className="text-gradient">Every Industry</span>
              </h2>
              <p className="text-lg text-muted-foreground">
                From fashion to electronics, video commerce transforms how you sell.
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {useCases.map((useCase, index) => (
                <motion.div
                  key={useCase.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="group relative overflow-hidden rounded-2xl"
                >
                  <div className="aspect-[4/5]">
                    <img 
                      src={useCase.image} 
                      alt={useCase.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-foreground/90 via-foreground/20 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-6">
                      <h3 className="font-display font-semibold text-xl text-white mb-2">
                        {useCase.title}
                      </h3>
                      <p className="text-white/80 text-sm">
                        {useCase.description}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Mobile-First Section */}
        <section className="py-24 relative overflow-hidden">
          <div className="container mx-auto px-4">
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
              >
                <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
                  <Smartphone className="w-4 h-4 inline mr-2" />
                  Mobile-First
                </span>
                <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-6">
                  Start a Live on Mobile & Sync Everywhere
                </h2>
                <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
                  Start live broadcasts everywhere, from your online store to social platforms like Facebook, Instagram, and YouTube. Reach customers across multiple channels simultaneously.
                </p>

                <ul className="space-y-4 mb-8">
                  {[
                    "Broadcast from anywhere with your smartphone",
                    "Front and back camera switching",
                    "Simultaneous multi-platform streaming",
                    "No special equipment required",
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                      <span className="text-foreground">{item}</span>
                    </li>
                  ))}
                </ul>

                <Button variant="hero" size="lg" asChild>
                  <Link to="/auth">
                    Get Started Free
                    <ArrowRight className="w-5 h-5" />
                  </Link>
                </Button>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="flex justify-center"
              >
                <div className="relative">
                  {/* Phone mockup */}
                  <div className="w-64 bg-foreground rounded-[3rem] p-3 shadow-2xl">
                    <div className="w-full aspect-[9/19] bg-gradient-to-br from-primary/20 via-background to-accent/20 rounded-[2.25rem] flex items-center justify-center">
                      <div className="text-center p-6">
                        <Smartphone className="w-16 h-16 mx-auto text-primary/50 mb-4" />
                        <p className="text-foreground font-medium">Go Live Anywhere</p>
                        <p className="text-muted-foreground text-sm">Broadcast from your mobile</p>
                      </div>
                    </div>
                  </div>
                  
                  {/* Platform icons */}
                  <div className="absolute -right-12 top-1/4 flex flex-col gap-3">
                    {["Facebook", "Instagram", "YouTube"].map((platform, i) => (
                      <div key={platform} className="bg-card shadow-card rounded-full px-4 py-2 text-sm font-medium text-foreground">
                        {platform}
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* FAQs */}
        <section className="py-24 bg-muted/30">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center max-w-3xl mx-auto mb-16"
            >
              <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
                Frequently Asked{" "}
                <span className="text-gradient">Questions</span>
              </h2>
            </motion.div>

            <div className="max-w-3xl mx-auto space-y-4">
              {faqs.map((faq, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-card rounded-xl border border-border/50 overflow-hidden"
                >
                  <button
                    onClick={() => setOpenFaq(openFaq === index ? null : index)}
                    className="w-full px-6 py-5 flex items-center justify-between text-left"
                  >
                    <span className="font-medium text-foreground pr-4">{faq.question}</span>
                    <ChevronDown 
                      className={`w-5 h-5 text-muted-foreground flex-shrink-0 transition-transform duration-200 ${
                        openFaq === index ? "rotate-180" : ""
                      }`} 
                    />
                  </button>
                  {openFaq === index && (
                    <div className="px-6 pb-5">
                      <p className="text-muted-foreground leading-relaxed">{faq.answer}</p>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-24 bg-gradient-to-br from-primary to-primary/80 text-primary-foreground relative overflow-hidden">
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
          </div>

          <div className="container mx-auto px-4 relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center max-w-3xl mx-auto"
            >
              <Sparkles className="w-12 h-12 mx-auto mb-6 opacity-80" />
              <h2 className="font-display text-4xl md:text-5xl font-bold mb-6">
                Retail Without Boundaries, Sales Without Limits
              </h2>
              <p className="text-xl opacity-90 mb-10">
                Start your video commerce journey today and transform how you connect with customers.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Button size="xl" className="bg-white text-primary hover:bg-white/90" asChild>
                  <Link to="/auth">
                    Get Started Free
                    <ArrowRight className="w-5 h-5" />
                  </Link>
                </Button>
                <Button size="xl" variant="outline" className="border-white/30 text-white hover:bg-white/10" asChild>
                  <Link to="/demo-store">
                    See Demo Store
                  </Link>
                </Button>
              </div>
            </motion.div>
          </div>
        </section>

        <Footer />
      </div>
    </>
  );
};

export default VideoCommerce;
