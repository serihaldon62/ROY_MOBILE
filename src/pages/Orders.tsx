import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { 
  ShoppingCart, 
  Search,
  Eye,
  RefreshCw,
  Truck,
  MessageCircle,
  Mail,
  Package,
  FileText,
  HelpCircle,
  Sparkles
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { DashboardSidebar } from "@/components/layout/DashboardSidebar";
import { useStoreData } from "@/hooks/useStoreData";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { LanguageSelector } from "@/components/LanguageSelector";
import { InvoiceViewer } from "@/components/orders/InvoiceViewer";
import { ShippingWorkflowGuide } from "@/components/orders/ShippingWorkflowGuide";

const statusColors: Record<string, string> = {
  pending: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
  processing: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  packed: "bg-purple-500/10 text-purple-600 border-purple-500/20",
  shipped: "bg-cyan-500/10 text-cyan-600 border-cyan-500/20",
  delivered: "bg-green-500/10 text-green-600 border-green-500/20",
  cancelled: "bg-red-500/10 text-red-600 border-red-500/20",
};

const paymentStatusColors: Record<string, string> = {
  pending: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
  paid: "bg-green-500/10 text-green-600 border-green-500/20",
  failed: "bg-red-500/10 text-red-600 border-red-500/20",
  refunded: "bg-gray-500/10 text-gray-600 border-gray-500/20",
};

interface OrderItem {
  product_id: string;
  name: string;
  quantity: number;
  price: number;
}

interface Order {
  id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string | null;
  items: OrderItem[];
  subtotal: number;
  total: number;
  status: string;
  payment_status: string;
  created_at: string;
  updated_at: string;
  store_id: string;
  delivery_partner: string | null;
  tracking_number: string | null;
  delivery_notes: string | null;
  shipped_at: string | null;
  delivered_at: string | null;
  shipping_address: Record<string, string> | null;
  invoice_number: string | null;
  invoice_generated_at: string | null;
}

// Check if order is demo data
const isDemoOrder = (order: Order) => order.customer_name.startsWith('Demo Customer');

import { usePullToRefresh } from "@/hooks/usePullToRefresh";
import { PullToRefreshIndicator } from "@/components/ui/pull-to-refresh";

const Orders = () => {
  const { store, loading: storeLoading, onboardingPercentage } = useStoreData();
  const { t } = useLanguage();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [paymentFilter, setPaymentFilter] = useState<string>("all");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);
  const [showShippingDialog, setShowShippingDialog] = useState(false);
  const [sendingNotification, setSendingNotification] = useState(false);
  const [shippingForm, setShippingForm] = useState({
    delivery_partner: "",
    tracking_number: "",
    delivery_notes: "",
  });
  const [showInvoice, setShowInvoice] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Order | null>(null);
  const [showWorkflowGuide, setShowWorkflowGuide] = useState(true);
  const { toast } = useToast();

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Get user's stores first
      const { data: stores } = await supabase
        .from("stores")
        .select("id")
        .eq("user_id", user.id);

      if (!stores || stores.length === 0) {
        setOrders([]);
        return;
      }

      const storeIds = stores.map(s => s.id);

      // Fetch orders for user's stores
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .in("store_id", storeIds)
        .order("created_at", { ascending: false });

      if (error) throw error;

      // Parse items JSON for each order
      const parsedOrders = (data || []).map(order => ({
        ...order,
        items: Array.isArray(order.items) ? order.items : JSON.parse(order.items as string || '[]'),
        shipping_address: order.shipping_address as Record<string, string> | null,
      })) as Order[];

      setOrders(parsedOrders);
    } catch (error) {
      console.error("Error fetching orders:", error);
      toast({
        title: "Error",
        description: "Failed to fetch orders",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      setUpdatingStatus(orderId);
      const updateData: Record<string, unknown> = { status: newStatus };
      
      if (newStatus === "shipped") {
        updateData.shipped_at = new Date().toISOString();
      } else if (newStatus === "delivered") {
        updateData.delivered_at = new Date().toISOString();
      }

      const { error } = await supabase
        .from("orders")
        .update(updateData)
        .eq("id", orderId);

      if (error) throw error;

      setOrders(prev => prev.map(order => 
        order.id === orderId ? { ...order, ...updateData, status: newStatus } : order
      ));

      toast({
        title: "Status Updated",
        description: `Order status changed to ${newStatus}`,
      });
    } catch (error) {
      console.error("Error updating status:", error);
      toast({
        title: "Error",
        description: "Failed to update order status",
        variant: "destructive",
      });
    } finally {
      setUpdatingStatus(null);
    }
  };

  const updateShippingInfo = async () => {
    if (!selectedOrder) return;

    try {
      const { error } = await supabase
        .from("orders")
        .update({
          delivery_partner: shippingForm.delivery_partner,
          tracking_number: shippingForm.tracking_number,
          delivery_notes: shippingForm.delivery_notes,
          status: "shipped",
          shipped_at: new Date().toISOString(),
        })
        .eq("id", selectedOrder.id);

      if (error) throw error;

      setOrders(prev =>
        prev.map(order =>
          order.id === selectedOrder.id
            ? { ...order, ...shippingForm, status: "shipped", shipped_at: new Date().toISOString() }
            : order
        )
      );

      toast({ title: "Shipping Updated", description: "Tracking information saved and order marked as shipped" });
      setShowShippingDialog(false);
      setShippingForm({ delivery_partner: "", tracking_number: "", delivery_notes: "" });
    } catch (error) {
      console.error("Error updating shipping:", error);
      toast({ title: "Error", description: "Failed to update shipping", variant: "destructive" });
    }
  };

  const sendWhatsAppMessage = (order: Order) => {
    if (!order.customer_phone) {
      toast({ title: "Error", description: "Customer phone number not available", variant: "destructive" });
      return;
    }

    const phone = order.customer_phone.replace(/\D/g, "");
    const message = encodeURIComponent(
      `Hi ${order.customer_name}! 🎉\n\n` +
      `Your order #${order.id.slice(0, 8)} has been updated.\n\n` +
      `Status: ${order.status.toUpperCase()}\n` +
      (order.tracking_number ? `Tracking: ${order.tracking_number}\n` : "") +
      (order.delivery_partner ? `Carrier: ${order.delivery_partner}\n` : "") +
      `\nThank you for shopping with ${store?.name}!`
    );

    window.open(`https://wa.me/${phone}?text=${message}`, "_blank");
  };

  const sendOrderEmail = async (order: Order, type: "status_update" | "shipped") => {
    setSendingNotification(true);
    try {
      const { error } = await supabase.functions.invoke("send-order-notification", {
        body: {
          orderId: order.id,
          storeId: store?.id,
          type,
          customerEmail: order.customer_email,
          customerName: order.customer_name,
          orderStatus: order.status,
          trackingNumber: order.tracking_number,
          deliveryPartner: order.delivery_partner,
        },
      });

      if (error) throw error;
      toast({ title: "Email Sent", description: "Notification sent to customer" });
    } catch (error) {
      console.error("Error sending email:", error);
      toast({ title: "Error", description: "Failed to send email. Check SMTP settings.", variant: "destructive" });
    } finally {
      setSendingNotification(false);
    }
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.customer_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customer_email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.id.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || order.status === statusFilter;
    const matchesPayment = paymentFilter === "all" || order.payment_status === paymentFilter;

    return matchesSearch && matchesStatus && matchesPayment;
  });

  const { isRefreshing, pullProgress, containerRef, pullIndicatorStyle } = usePullToRefresh({
    onRefresh: fetchOrders,
    disabled: loading,
  });

  return (
    <div className="min-h-screen bg-background flex">
      <DashboardSidebar 
        onboardingCompleted={store?.onboarding_completed ?? false}
        onboardingPercentage={onboardingPercentage}
        storeName={store?.name}
        storeSlug={store?.slug}
      />

      {/* Main content */}
      <main className="flex-1 overflow-auto relative" ref={containerRef as React.RefObject<HTMLElement>}>
        <PullToRefreshIndicator 
          isRefreshing={isRefreshing} 
          pullProgress={pullProgress} 
          style={pullIndicatorStyle} 
        />
        
        <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-lg border-b border-border px-4 md:px-8 py-3 md:py-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="font-display text-xl md:text-2xl font-bold text-foreground">{t('ordersNav')}</h1>
              <p className="text-xs md:text-sm text-muted-foreground">{t('manageOrders')}</p>
            </div>
            <div className="flex items-center gap-2 md:gap-3 overflow-x-auto">
              <LanguageSelector variant="outline" />
              <Button variant="outline" size="sm" onClick={fetchOrders} disabled={loading} className="shrink-0 min-h-[44px] md:min-h-0">
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''} md:mr-2`} />
                <span className="hidden md:inline">{t('refresh')}</span>
              </Button>
            </div>
          </div>
        </header>

        <div className="p-4 md:p-8">
          {/* Shipping Workflow Guide */}
          {showWorkflowGuide && (
            <div className="mb-6">
              <ShippingWorkflowGuide onClose={() => setShowWorkflowGuide(false)} />
            </div>
          )}

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search orders by name, email, or ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="processing">Processing</SelectItem>
                <SelectItem value="packed">Packed</SelectItem>
                <SelectItem value="shipped">Shipped</SelectItem>
                <SelectItem value="delivered">Delivered</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            <Select value={paymentFilter} onValueChange={setPaymentFilter}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="Payment" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Payments</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
                <SelectItem value="refunded">Refunded</SelectItem>
              </SelectContent>
            </Select>
            {!showWorkflowGuide && (
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setShowWorkflowGuide(true)}
              >
                <HelpCircle className="w-4 h-4 mr-2" />
                Shipping Guide
              </Button>
            )}
          </div>

          {/* Orders Table */}
          <div className="bg-card rounded-xl border border-border overflow-hidden">
            {loading ? (
              <div className="p-12 text-center">
                <RefreshCw className="w-8 h-8 animate-spin mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">Loading orders...</p>
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="p-12 text-center">
                <ShoppingCart className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="font-semibold text-foreground mb-2">No orders found</h3>
                <p className="text-muted-foreground mb-4">
                  {orders.length === 0 
                    ? "You haven't received any orders yet" 
                    : "No orders match your current filters"}
                </p>
                {orders.length === 0 && store && (
                  <Button 
                    variant="outline" 
                    onClick={async () => {
                      try {
                        const demoOrders = [
                          { customer_name: 'Demo Customer - Priya Sharma', customer_email: 'priya.demo@example.com', customer_phone: '+919876543210', items: [{ product_id: 'demo-1', name: 'Organic Cotton T-Shirt', quantity: 2, price: 29.99 }], subtotal: 59.98, total: 64.98, status: 'delivered', payment_status: 'paid', delivery_notes: 'Demo order - Delivered successfully', shipping_address: { line1: '123 Demo Street', city: 'Mumbai', state: 'Maharashtra', pincode: '400001' }, invoice_number: 'INV-DEMO-001', invoice_generated_at: new Date().toISOString() },
                          { customer_name: 'Demo Customer - Rahul Kumar', customer_email: 'rahul.demo@example.com', customer_phone: '+919876543211', items: [{ product_id: 'demo-2', name: 'Handmade Leather Wallet', quantity: 1, price: 49.99 }, { product_id: 'demo-3', name: 'Silver Keychain', quantity: 1, price: 15.99 }], subtotal: 65.98, total: 70.98, status: 'shipped', payment_status: 'paid', delivery_partner: 'BlueDart', tracking_number: 'BD123456789', delivery_notes: 'Demo order - In transit', shipping_address: { line1: '456 Sample Avenue', city: 'Delhi', state: 'Delhi', pincode: '110001' }, invoice_number: 'INV-DEMO-002', invoice_generated_at: new Date().toISOString() },
                          { customer_name: 'Demo Customer - Anita Patel', customer_email: 'anita.demo@example.com', customer_phone: '+919876543212', items: [{ product_id: 'demo-4', name: 'Artisan Ceramic Mug Set', quantity: 1, price: 34.99 }], subtotal: 34.99, total: 39.99, status: 'packed', payment_status: 'paid', delivery_notes: 'Demo order - Ready for pickup', shipping_address: { line1: '789 Example Road', city: 'Bangalore', state: 'Karnataka', pincode: '560001' }, invoice_number: 'INV-DEMO-003', invoice_generated_at: new Date().toISOString() },
                          { customer_name: 'Demo Customer - Vikram Singh', customer_email: 'vikram.demo@example.com', customer_phone: '+919876543213', items: [{ product_id: 'demo-5', name: 'Handwoven Silk Scarf', quantity: 1, price: 89.99 }], subtotal: 89.99, total: 94.99, status: 'processing', payment_status: 'paid', delivery_notes: 'Demo order - Being prepared', shipping_address: { line1: '101 Trial Lane', city: 'Chennai', state: 'Tamil Nadu', pincode: '600001' }, invoice_number: 'INV-DEMO-004', invoice_generated_at: new Date().toISOString() },
                          { customer_name: 'Demo Customer - Meera Reddy', customer_email: 'meera.demo@example.com', customer_phone: '+919876543214', items: [{ product_id: 'demo-6', name: 'Bamboo Phone Stand', quantity: 3, price: 19.99 }], subtotal: 59.97, total: 64.97, status: 'pending', payment_status: 'pending', delivery_notes: 'Demo order - Awaiting payment', shipping_address: { line1: '202 Test Boulevard', city: 'Hyderabad', state: 'Telangana', pincode: '500001' }, invoice_number: null, invoice_generated_at: null },
                        ];
                        
                        for (const order of demoOrders) {
                          await supabase.from('orders').insert({ ...order, store_id: store.id });
                        }
                        toast({ title: 'Demo Data Added', description: '5 demo orders created to showcase the workflow' });
                        fetchOrders();
                      } catch (error) {
                        toast({ title: 'Error', description: 'Failed to create demo orders', variant: 'destructive' });
                      }
                    }}
                  >
                    <Sparkles className="w-4 h-4 mr-2" />
                    Load Demo Orders
                  </Button>
                )}
              </div>
            ) : (
              <>
                {/* Mobile Card View */}
                <div className="block md:hidden space-y-3">
                {filteredOrders.map((order) => (
                  <div key={order.id} className={`p-4 border-b border-border ${isDemoOrder(order) ? 'bg-amber-500/5' : ''}`}>
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm">#{order.id.slice(0, 8)}</span>
                          {isDemoOrder(order) && (
                            <Badge variant="outline" className="text-[10px] px-1 py-0 bg-amber-500/10 text-amber-600 border-amber-500/30">
                              <Sparkles className="w-2.5 h-2.5 mr-0.5" />
                              Demo
                            </Badge>
                          )}
                        </div>
                        <p className="font-medium text-foreground text-sm mt-1">
                          {isDemoOrder(order) ? order.customer_name.replace('Demo Customer - ', '') : order.customer_name}
                        </p>
                      </div>
                      <span className="font-semibold text-foreground">€{Number(order.total).toFixed(2)}</span>
                    </div>
                    
                    <div className="flex items-center gap-2 mb-3">
                      <Badge variant="outline" className={`text-xs ${statusColors[order.status] || ''}`}>
                        {order.status}
                      </Badge>
                      <Badge variant="outline" className={`text-xs ${paymentStatusColors[order.payment_status] || ''}`}>
                        {order.payment_status}
                      </Badge>
                      <span className="text-xs text-muted-foreground ml-auto">
                        {format(new Date(order.created_at), "MMM d")}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-1 overflow-x-auto">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedOrder(order)}
                        className="min-h-[36px] shrink-0"
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedOrder(order);
                          setShippingForm({
                            delivery_partner: order.delivery_partner || "",
                            tracking_number: order.tracking_number || "",
                            delivery_notes: order.delivery_notes || "",
                          });
                          setShowShippingDialog(true);
                        }}
                        className="min-h-[36px] shrink-0"
                      >
                        <Truck className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => sendWhatsAppMessage(order)}
                        className="min-h-[36px] shrink-0 text-green-600"
                      >
                        <MessageCircle className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => sendOrderEmail(order, "status_update")}
                        disabled={sendingNotification}
                        className="min-h-[36px] shrink-0"
                      >
                        <Mail className="w-4 h-4" />
                      </Button>
                      {order.payment_status === 'paid' && order.invoice_number && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedInvoice(order);
                            setShowInvoice(true);
                          }}
                          className="min-h-[36px] shrink-0 text-primary"
                        >
                          <FileText className="w-4 h-4" />
                        </Button>
                      )}
                      <Select
                        value={order.status}
                        onValueChange={(value) => updateOrderStatus(order.id, value)}
                        disabled={updatingStatus === order.id}
                      >
                        <SelectTrigger className="w-[100px] h-9 text-xs ml-auto shrink-0">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="processing">Processing</SelectItem>
                          <SelectItem value="packed">Packed</SelectItem>
                          <SelectItem value="shipped">Shipped</SelectItem>
                          <SelectItem value="delivered">Delivered</SelectItem>
                          <SelectItem value="cancelled">Cancelled</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table View */}
              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Tracking</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredOrders.map((order) => (
                      <TableRow key={order.id} className={isDemoOrder(order) ? 'bg-amber-500/5' : ''}>
                        <TableCell className="font-mono text-sm">
                          <div className="flex items-center gap-2">
                            #{order.id.slice(0, 8)}
                            {isDemoOrder(order) && (
                              <Badge variant="outline" className="text-[10px] px-1 py-0 bg-amber-500/10 text-amber-600 border-amber-500/30">
                                <Sparkles className="w-2.5 h-2.5 mr-0.5" />
                                Demo
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium text-foreground">
                              {isDemoOrder(order) ? order.customer_name.replace('Demo Customer - ', '') : order.customer_name}
                            </p>
                            <p className="text-sm text-muted-foreground">{order.customer_email}</p>
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">
                          €{Number(order.total).toFixed(2)}
                        </TableCell>
                        <TableCell>
                          <Select
                            value={order.status}
                            onValueChange={(value) => updateOrderStatus(order.id, value)}
                            disabled={updatingStatus === order.id}
                          >
                            <SelectTrigger className={`w-28 h-8 text-xs border ${statusColors[order.status] || ''}`}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="pending">Pending</SelectItem>
                              <SelectItem value="processing">Processing</SelectItem>
                              <SelectItem value="packed">Packed</SelectItem>
                              <SelectItem value="shipped">Shipped</SelectItem>
                              <SelectItem value="delivered">Delivered</SelectItem>
                              <SelectItem value="cancelled">Cancelled</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          {order.tracking_number ? (
                            <div className="text-xs">
                              <p className="font-mono">{order.tracking_number}</p>
                              {order.delivery_partner && (
                                <p className="text-muted-foreground">{order.delivery_partner}</p>
                              )}
                            </div>
                          ) : (
                            <span className="text-muted-foreground text-sm">-</span>
                          )}
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm">
                          {format(new Date(order.created_at), "MMM d, yyyy")}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => setSelectedOrder(order)}
                              title="View details"
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                setSelectedOrder(order);
                                setShippingForm({
                                  delivery_partner: order.delivery_partner || "",
                                  tracking_number: order.tracking_number || "",
                                  delivery_notes: order.delivery_notes || "",
                                });
                                setShowShippingDialog(true);
                              }}
                              title="Update shipping"
                            >
                              <Truck className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => sendWhatsAppMessage(order)}
                              title="Send WhatsApp"
                              className="text-green-600 hover:text-green-700"
                            >
                              <MessageCircle className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => sendOrderEmail(order, "status_update")}
                              disabled={sendingNotification}
                              title="Send email"
                            >
                              <Mail className="w-4 h-4" />
                            </Button>
                            {order.payment_status === 'paid' && order.invoice_number && (
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => {
                                  setSelectedInvoice(order);
                                  setShowInvoice(true);
                                }}
                                title="View Invoice"
                                className="text-primary hover:text-primary/80"
                              >
                                <FileText className="w-4 h-4" />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              </>
            )}
          </div>
        </div>
      </main>

      {/* Order Details Dialog */}
      <Dialog open={!!selectedOrder && !showShippingDialog} onOpenChange={() => setSelectedOrder(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Order #{selectedOrder?.id.slice(0, 8)}</DialogTitle>
            <DialogDescription>
              Placed on {selectedOrder && format(new Date(selectedOrder.created_at), "PPP")}
            </DialogDescription>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium mb-2">Customer</h4>
                  <p className="text-foreground">{selectedOrder.customer_name}</p>
                  <p className="text-sm text-muted-foreground">{selectedOrder.customer_email}</p>
                  {selectedOrder.customer_phone && (
                    <p className="text-sm text-muted-foreground">{selectedOrder.customer_phone}</p>
                  )}
                </div>
                <div>
                  <h4 className="font-medium mb-2">Shipping Address</h4>
                  {selectedOrder.shipping_address ? (
                    <div className="text-sm text-muted-foreground">
                      <p>{selectedOrder.shipping_address.address}</p>
                      <p>{selectedOrder.shipping_address.city}, {selectedOrder.shipping_address.state}</p>
                      <p>{selectedOrder.shipping_address.pincode}</p>
                    </div>
                  ) : (
                    <p className="text-muted-foreground text-sm">Not provided</p>
                  )}
                </div>
              </div>

              <div className="border-t border-border pt-4">
                <h4 className="font-semibold mb-2">Items</h4>
                <div className="space-y-2">
                  {selectedOrder.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-sm p-2 bg-muted/50 rounded">
                      <span>{item.name} × {item.quantity}</span>
                      <span className="font-medium">€{(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-border mt-3 pt-3 flex justify-between font-semibold">
                  <span>Total</span>
                  <span>€{Number(selectedOrder.total).toFixed(2)}</span>
                </div>
              </div>

              {selectedOrder.tracking_number && (
                <div className="border-t border-border pt-4">
                  <h4 className="font-semibold mb-2">Shipping Details</h4>
                  <div className="p-3 bg-muted/50 rounded text-sm">
                    <p><span className="text-muted-foreground">Carrier:</span> {selectedOrder.delivery_partner}</p>
                    <p><span className="text-muted-foreground">Tracking:</span> {selectedOrder.tracking_number}</p>
                    {selectedOrder.shipped_at && (
                      <p><span className="text-muted-foreground">Shipped:</span> {format(new Date(selectedOrder.shipped_at), "PPP")}</p>
                    )}
                  </div>
                </div>
              )}

              <div className="border-t border-border pt-4 grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Order Status</p>
                  <Badge variant="outline" className={statusColors[selectedOrder.status] || ''}>
                    {selectedOrder.status}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Payment Status</p>
                  <Badge variant="outline" className={paymentStatusColors[selectedOrder.payment_status] || ''}>
                    {selectedOrder.payment_status}
                  </Badge>
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <Button
                  variant="outline"
                  onClick={() => sendWhatsAppMessage(selectedOrder)}
                  className="flex-1"
                >
                  <MessageCircle className="w-4 h-4 mr-2" />
                  WhatsApp Customer
                </Button>
                <Button
                  variant="outline"
                  onClick={() => sendOrderEmail(selectedOrder, "status_update")}
                  disabled={sendingNotification}
                  className="flex-1"
                >
                  <Mail className="w-4 h-4 mr-2" />
                  Send Email Update
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Shipping Update Dialog */}
      <Dialog open={showShippingDialog} onOpenChange={setShowShippingDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update Shipping Information</DialogTitle>
            <DialogDescription>
              Add tracking details for order #{selectedOrder?.id.slice(0, 8)}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label htmlFor="delivery_partner">Delivery Partner</Label>
              <Input
                id="delivery_partner"
                placeholder="e.g., DHL, FedEx, Posti"
                value={shippingForm.delivery_partner}
                onChange={(e) => setShippingForm({ ...shippingForm, delivery_partner: e.target.value })}
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="tracking_number">Tracking Number</Label>
              <Input
                id="tracking_number"
                placeholder="Enter tracking number"
                value={shippingForm.tracking_number}
                onChange={(e) => setShippingForm({ ...shippingForm, tracking_number: e.target.value })}
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="delivery_notes">Delivery Notes (Optional)</Label>
              <Textarea
                id="delivery_notes"
                placeholder="Any special delivery instructions..."
                value={shippingForm.delivery_notes}
                onChange={(e) => setShippingForm({ ...shippingForm, delivery_notes: e.target.value })}
                className="mt-1.5"
              />
            </div>

            <div className="flex gap-2 pt-4">
              <Button variant="outline" onClick={() => setShowShippingDialog(false)} className="flex-1">
                Cancel
              </Button>
              <Button onClick={updateShippingInfo} className="flex-1">
                <Truck className="w-4 h-4 mr-2" />
                Update & Mark Shipped
              </Button>
            </div>

            <div className="pt-2 border-t">
              <Button
                variant="secondary"
                className="w-full"
                onClick={() => {
                  if (selectedOrder) {
                    updateShippingInfo();
                    sendWhatsAppMessage({ ...selectedOrder, ...shippingForm, status: "shipped" });
                  }
                }}
              >
                <MessageCircle className="w-4 h-4 mr-2" />
                Update & Notify via WhatsApp
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Invoice Viewer */}
      <InvoiceViewer
        open={showInvoice}
        onClose={() => {
          setShowInvoice(false);
          setSelectedInvoice(null);
        }}
        invoice={selectedInvoice ? {
          invoiceNumber: selectedInvoice.invoice_number || `INV-${selectedInvoice.id.slice(0, 8)}`,
          orderId: selectedInvoice.id,
          orderDate: selectedInvoice.created_at,
          invoiceDate: selectedInvoice.invoice_generated_at || selectedInvoice.created_at,
          customerName: isDemoOrder(selectedInvoice) 
            ? selectedInvoice.customer_name.replace('Demo Customer - ', '') 
            : selectedInvoice.customer_name,
          customerEmail: selectedInvoice.customer_email,
          customerPhone: selectedInvoice.customer_phone,
          shippingAddress: selectedInvoice.shipping_address,
          items: selectedInvoice.items,
          subtotal: selectedInvoice.subtotal,
          total: selectedInvoice.total,
          storeName: store?.name || 'Your Store',
          storeGst: store?.gst_number,
        } : null}
      />
    </div>
  );
};

export default Orders;
