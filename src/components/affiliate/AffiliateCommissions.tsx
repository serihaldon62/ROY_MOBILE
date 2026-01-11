import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAffiliate } from "@/hooks/useAffiliate";
import { format } from "date-fns";
import { DollarSign, Clock, CheckCircle2 } from "lucide-react";

export function AffiliateCommissions() {
  const { affiliate, commissions } = useAffiliate();

  const pendingCommissions = commissions.filter(c => c.status === "pending");
  const paidCommissions = commissions.filter(c => c.status === "paid");
  
  const totalPending = pendingCommissions.reduce((sum, c) => sum + c.commission_amount, 0);
  const totalPaid = paidCommissions.reduce((sum, c) => sum + c.commission_amount, 0);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "paid":
        return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      default:
        return <Clock className="w-4 h-4 text-amber-500" />;
    }
  };

  const getStatusColor = (status: string): "default" | "secondary" | "outline" => {
    switch (status) {
      case "paid":
        return "default";
      default:
        return "secondary";
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Commissions</h2>
        <p className="text-muted-foreground">Track your earnings and payouts</p>
      </div>

      {/* Summary Cards */}
      <div className="grid sm:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Earnings</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              ₹{affiliate?.total_earnings.toFixed(2) || "0.00"}
            </div>
            <p className="text-xs text-muted-foreground">Lifetime earnings</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-500" />
              Pending
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">
              ₹{totalPending.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">{pendingCommissions.length} pending payouts</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-500" />
              Paid Out
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              ₹{totalPaid.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">{paidCommissions.length} completed payouts</p>
          </CardContent>
        </Card>
      </div>

      {/* Payout Info */}
      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="py-4">
          <div className="flex items-center gap-4">
            <DollarSign className="w-8 h-8 text-primary" />
            <div>
              <p className="font-medium text-foreground">
                Payout Threshold: ₹{affiliate?.payout_threshold || 100}
              </p>
              <p className="text-sm text-muted-foreground">
                Commissions are paid out once you reach the threshold amount
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Commission History */}
      {commissions.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <DollarSign className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No commissions yet</h3>
            <p className="text-muted-foreground">
              Your commissions will appear here when orders are placed through your links.
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Commission History</CardTitle>
            <CardDescription>{commissions.length} total commissions</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Order Total</TableHead>
                  <TableHead>Rate</TableHead>
                  <TableHead>Commission</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {commissions.map((commission) => (
                  <TableRow key={commission.id}>
                    <TableCell>
                      {format(new Date(commission.created_at), "MMM d, yyyy")}
                    </TableCell>
                    <TableCell className="font-mono text-sm">
                      {commission.order_id.substring(0, 8)}...
                    </TableCell>
                    <TableCell>₹{commission.order_total.toFixed(2)}</TableCell>
                    <TableCell>{commission.commission_rate}%</TableCell>
                    <TableCell className="font-semibold text-green-600">
                      ₹{commission.commission_amount.toFixed(2)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={getStatusColor(commission.status)} className="flex items-center gap-1 w-fit">
                        {getStatusIcon(commission.status)}
                        {commission.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
