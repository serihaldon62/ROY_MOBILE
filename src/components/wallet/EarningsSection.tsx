import { useState, useEffect } from "react";
import { 
  Banknote, 
  ArrowUpRight, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  Building2,
  IndianRupee,
  Download,
  Loader2
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";
import { toast } from "sonner";

interface Settlement {
  id: string;
  order_id: string;
  order_total: number;
  platform_commission_rate: number;
  platform_commission: number;
  seller_amount: number;
  status: string;
  settled_at: string | null;
  created_at: string;
}

interface WithdrawalRequest {
  id: string;
  amount: number;
  status: string;
  bank_account_name: string | null;
  bank_account_number: string | null;
  bank_ifsc_code: string | null;
  bank_name: string | null;
  processed_at: string | null;
  created_at: string;
}

interface EarningsSectionProps {
  storeId: string | undefined;
  usePlatformPayments: boolean;
}

const COMMISSION_RATE = 0.08; // 8%

export function EarningsSection({ storeId, usePlatformPayments }: EarningsSectionProps) {
  const [settlements, setSettlements] = useState<Settlement[]>([]);
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [withdrawDialogOpen, setWithdrawDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  // Bank details form
  const [bankName, setBankName] = useState("");
  const [accountName, setAccountName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [ifscCode, setIfscCode] = useState("");

  useEffect(() => {
    if (storeId) {
      fetchData();
    }
  }, [storeId]);

  const fetchData = async () => {
    if (!storeId) return;
    setLoading(true);

    const [settlementsRes, withdrawalsRes] = await Promise.all([
      supabase
        .from('settlements')
        .select('*')
        .eq('store_id', storeId)
        .order('created_at', { ascending: false }),
      supabase
        .from('withdrawal_requests')
        .select('*')
        .eq('store_id', storeId)
        .order('created_at', { ascending: false })
    ]);

    if (settlementsRes.data) setSettlements(settlementsRes.data);
    if (withdrawalsRes.data) setWithdrawals(withdrawalsRes.data);
    
    setLoading(false);
  };

  // Calculate totals
  const totalEarnings = settlements.reduce((sum, s) => sum + Number(s.seller_amount), 0);
  const totalCommission = settlements.reduce((sum, s) => sum + Number(s.platform_commission), 0);
  const pendingSettlements = settlements.filter(s => s.status === 'pending').reduce((sum, s) => sum + Number(s.seller_amount), 0);
  const availableForWithdrawal = settlements.filter(s => s.status === 'settled').reduce((sum, s) => sum + Number(s.seller_amount), 0);
  
  const pendingWithdrawals = withdrawals.filter(w => w.status === 'pending').reduce((sum, w) => sum + Number(w.amount), 0);
  const completedWithdrawals = withdrawals.filter(w => w.status === 'completed').reduce((sum, w) => sum + Number(w.amount), 0);
  
  const withdrawableBalance = availableForWithdrawal - pendingWithdrawals - completedWithdrawals;

  const handleWithdrawRequest = async () => {
    if (!storeId || withdrawableBalance <= 0) return;
    
    if (!bankName || !accountName || !accountNumber || !ifscCode) {
      toast.error("Please fill all bank details");
      return;
    }

    setSubmitting(true);

    const { error } = await supabase
      .from('withdrawal_requests')
      .insert({
        store_id: storeId,
        amount: withdrawableBalance,
        bank_name: bankName,
        bank_account_name: accountName,
        bank_account_number: accountNumber,
        bank_ifsc_code: ifscCode,
      });

    if (error) {
      toast.error("Failed to submit withdrawal request");
      console.error(error);
    } else {
      toast.success("Withdrawal request submitted successfully");
      setWithdrawDialogOpen(false);
      fetchData();
    }

    setSubmitting(false);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline" className="bg-yellow-500/10 text-yellow-600 border-yellow-500/30"><Clock className="w-3 h-3 mr-1" />Pending</Badge>;
      case 'settled':
      case 'completed':
        return <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/30"><CheckCircle2 className="w-3 h-3 mr-1" />Completed</Badge>;
      case 'processing':
        return <Badge variant="outline" className="bg-blue-500/10 text-blue-600 border-blue-500/30"><Loader2 className="w-3 h-3 mr-1 animate-spin" />Processing</Badge>;
      case 'rejected':
        return <Badge variant="outline" className="bg-red-500/10 text-red-600 border-red-500/30"><AlertCircle className="w-3 h-3 mr-1" />Rejected</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (!usePlatformPayments) {
    return (
      <Card className="border-dashed">
        <CardContent className="p-6 text-center">
          <Building2 className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
          <h3 className="font-medium text-foreground mb-2">Direct Stripe Payments</h3>
          <p className="text-sm text-muted-foreground">
            Your store receives payments directly to your Stripe account. 
            Earnings tracking is not needed as funds go directly to you.
          </p>
        </CardContent>
      </Card>
    );
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6 flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <IndianRupee className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Total Earnings</span>
            </div>
            <p className="text-2xl font-bold text-foreground">₹{totalEarnings.toFixed(2)}</p>
            <p className="text-xs text-muted-foreground mt-1">After {(COMMISSION_RATE * 100)}% platform fee</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-4 h-4 text-yellow-500" />
              <span className="text-sm text-muted-foreground">Pending</span>
            </div>
            <p className="text-2xl font-bold text-yellow-600">₹{pendingSettlements.toFixed(2)}</p>
            <p className="text-xs text-muted-foreground mt-1">Being processed</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Banknote className="w-4 h-4 text-green-500" />
              <span className="text-sm text-muted-foreground">Available</span>
            </div>
            <p className="text-2xl font-bold text-green-600">₹{Math.max(0, withdrawableBalance).toFixed(2)}</p>
            <p className="text-xs text-muted-foreground mt-1">Ready for withdrawal</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Download className="w-4 h-4 text-blue-500" />
              <span className="text-sm text-muted-foreground">Withdrawn</span>
            </div>
            <p className="text-2xl font-bold text-blue-600">₹{completedWithdrawals.toFixed(2)}</p>
            <p className="text-xs text-muted-foreground mt-1">Paid to your bank</p>
          </CardContent>
        </Card>
      </div>

      {/* Withdraw Button */}
      {withdrawableBalance > 0 && (
        <Card className="bg-gradient-to-r from-green-500/5 to-emerald-500/5 border-green-500/20">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <h4 className="font-medium text-foreground">₹{withdrawableBalance.toFixed(2)} available for withdrawal</h4>
              <p className="text-sm text-muted-foreground">Request a payout to your bank account</p>
            </div>
            <Dialog open={withdrawDialogOpen} onOpenChange={setWithdrawDialogOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <ArrowUpRight className="w-4 h-4" />
                  Withdraw Funds
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Withdraw Funds</DialogTitle>
                  <DialogDescription>
                    Enter your bank details to receive ₹{withdrawableBalance.toFixed(2)}
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="bankName">Bank Name</Label>
                    <Input 
                      id="bankName" 
                      placeholder="e.g., State Bank of India"
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="accountName">Account Holder Name</Label>
                    <Input 
                      id="accountName" 
                      placeholder="Name as per bank records"
                      value={accountName}
                      onChange={(e) => setAccountName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="accountNumber">Account Number</Label>
                    <Input 
                      id="accountNumber" 
                      placeholder="Your bank account number"
                      value={accountNumber}
                      onChange={(e) => setAccountNumber(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="ifsc">IFSC Code</Label>
                    <Input 
                      id="ifsc" 
                      placeholder="e.g., SBIN0001234"
                      value={ifscCode}
                      onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setWithdrawDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleWithdrawRequest} disabled={submitting}>
                    {submitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    Request Withdrawal
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>
      )}

      {/* Settlement History */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Settlement History</CardTitle>
          <CardDescription>Orders where GrowGlobal collected payment on your behalf</CardDescription>
        </CardHeader>
        <CardContent>
          {settlements.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Banknote className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p className="text-sm">No settlements yet</p>
              <p className="text-xs mt-1">When customers pay via platform payments, settlements will appear here</p>
            </div>
          ) : (
            <div className="space-y-3">
              {settlements.slice(0, 10).map((settlement) => (
                <div 
                  key={settlement.id} 
                  className="flex items-center justify-between p-3 rounded-lg bg-secondary/30"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-foreground text-sm">
                        Order #{settlement.order_id.slice(0, 8)}
                      </span>
                      {getStatusBadge(settlement.status)}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {format(new Date(settlement.created_at), 'MMM d, yyyy h:mm a')}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm line-through text-muted-foreground">₹{Number(settlement.order_total).toFixed(2)}</p>
                    <p className="font-medium text-green-600">₹{Number(settlement.seller_amount).toFixed(2)}</p>
                    <p className="text-xs text-muted-foreground">-₹{Number(settlement.platform_commission).toFixed(2)} fee</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Withdrawal Requests */}
      {withdrawals.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Withdrawal Requests</CardTitle>
            <CardDescription>Your payout requests to your bank account</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {withdrawals.map((withdrawal) => (
                <div 
                  key={withdrawal.id} 
                  className="flex items-center justify-between p-3 rounded-lg bg-secondary/30"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-foreground text-sm">
                        Withdrawal Request
                      </span>
                      {getStatusBadge(withdrawal.status)}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {format(new Date(withdrawal.created_at), 'MMM d, yyyy h:mm a')}
                      {withdrawal.bank_name && ` • ${withdrawal.bank_name}`}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-foreground">₹{Number(withdrawal.amount).toFixed(2)}</p>
                    {withdrawal.processed_at && (
                      <p className="text-xs text-muted-foreground">
                        Processed: {format(new Date(withdrawal.processed_at), 'MMM d, yyyy')}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Info Card */}
      <Card className="border-dashed">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />
            <div className="text-sm text-muted-foreground">
              <p className="font-medium text-foreground mb-1">How Platform Payments Work</p>
              <ul className="list-disc list-inside space-y-1">
                <li>GrowGlobal collects payments on your behalf</li>
                <li>Platform fee of {COMMISSION_RATE * 100}% is deducted</li>
                <li>Remaining {(1 - COMMISSION_RATE) * 100}% is available for withdrawal</li>
                <li>Withdrawals are processed within 2-3 business days</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
