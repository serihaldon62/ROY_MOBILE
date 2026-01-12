import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, Download, Printer, X } from "lucide-react";
import { format } from "date-fns";

interface OrderItem {
  product_id: string;
  name: string;
  quantity: number;
  price: number;
}

interface InvoiceData {
  invoiceNumber: string;
  orderId: string;
  orderDate: string;
  invoiceDate: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string | null;
  shippingAddress: Record<string, string> | null;
  items: OrderItem[];
  subtotal: number;
  total: number;
  storeName: string;
  storeGst?: string | null;
}

interface InvoiceViewerProps {
  invoice: InvoiceData | null;
  open: boolean;
  onClose: () => void;
}

export const InvoiceViewer = ({ invoice, open, onClose }: InvoiceViewerProps) => {
  if (!invoice) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    // Create printable HTML content
    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Invoice ${invoice.invoiceNumber}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 40px; max-width: 800px; margin: 0 auto; }
          .header { display: flex; justify-content: space-between; margin-bottom: 40px; }
          .invoice-title { font-size: 28px; font-weight: bold; color: #1a1a1a; }
          .invoice-number { color: #666; margin-top: 8px; }
          .section { margin-bottom: 24px; }
          .section-title { font-weight: bold; margin-bottom: 8px; color: #333; }
          .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
          table { width: 100%; border-collapse: collapse; margin-top: 16px; }
          th, td { padding: 12px; text-align: left; border-bottom: 1px solid #eee; }
          th { background: #f9f9f9; font-weight: 600; }
          .total-row { font-weight: bold; font-size: 16px; }
          .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #eee; text-align: center; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="invoice-title">INVOICE</div>
            <div class="invoice-number">${invoice.invoiceNumber}</div>
          </div>
          <div style="text-align: right;">
            <div style="font-weight: bold; font-size: 18px;">${invoice.storeName}</div>
            ${invoice.storeGst ? `<div style="color: #666;">GST: ${invoice.storeGst}</div>` : ''}
          </div>
        </div>
        
        <div class="grid">
          <div class="section">
            <div class="section-title">Bill To:</div>
            <div>${invoice.customerName}</div>
            <div>${invoice.customerEmail}</div>
            ${invoice.customerPhone ? `<div>${invoice.customerPhone}</div>` : ''}
          </div>
          <div class="section">
            <div class="section-title">Invoice Details:</div>
            <div>Order Date: ${format(new Date(invoice.orderDate), "PPP")}</div>
            <div>Invoice Date: ${format(new Date(invoice.invoiceDate), "PPP")}</div>
            <div>Order ID: #${invoice.orderId.slice(0, 8)}</div>
          </div>
        </div>

        ${invoice.shippingAddress ? `
        <div class="section">
          <div class="section-title">Shipping Address:</div>
          <div>${invoice.shippingAddress.line1 || invoice.shippingAddress.address || ''}</div>
          <div>${invoice.shippingAddress.city || ''}, ${invoice.shippingAddress.state || ''} ${invoice.shippingAddress.pincode || ''}</div>
        </div>
        ` : ''}

        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th>Qty</th>
              <th>Unit Price</th>
              <th style="text-align: right;">Amount</th>
            </tr>
          </thead>
          <tbody>
            ${invoice.items.map(item => `
              <tr>
                <td>${item.name}</td>
                <td>${item.quantity}</td>
                <td>€${item.price.toFixed(2)}</td>
                <td style="text-align: right;">€${(item.price * item.quantity).toFixed(2)}</td>
              </tr>
            `).join('')}
          </tbody>
          <tfoot>
            <tr>
              <td colspan="3" style="text-align: right;">Subtotal:</td>
              <td style="text-align: right;">€${invoice.subtotal.toFixed(2)}</td>
            </tr>
            <tr class="total-row">
              <td colspan="3" style="text-align: right;">Total:</td>
              <td style="text-align: right;">€${invoice.total.toFixed(2)}</td>
            </tr>
          </tfoot>
        </table>

        <div class="footer">
          <p>Thank you for your business!</p>
          <p>This is a computer-generated invoice and does not require a signature.</p>
        </div>
      </body>
      </html>
    `;

    const blob = new Blob([printContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `invoice-${invoice.invoiceNumber}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary" />
              Invoice {invoice.invoiceNumber}
            </DialogTitle>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={handlePrint}>
                <Printer className="w-4 h-4 mr-1" />
                Print
              </Button>
              <Button variant="outline" size="sm" onClick={handleDownload}>
                <Download className="w-4 h-4 mr-1" />
                Download
              </Button>
            </div>
          </div>
        </DialogHeader>

        <div className="bg-white dark:bg-gray-900 rounded-lg p-6 border print:border-none">
          {/* Header */}
          <div className="flex justify-between items-start mb-8">
            <div>
              <h1 className="text-3xl font-bold text-foreground">INVOICE</h1>
              <p className="text-muted-foreground mt-1">{invoice.invoiceNumber}</p>
              <Badge variant="secondary" className="mt-2 bg-green-500/10 text-green-600 border-green-500/20">
                Paid
              </Badge>
            </div>
            <div className="text-right">
              <h2 className="text-xl font-semibold text-foreground">{invoice.storeName}</h2>
              {invoice.storeGst && (
                <p className="text-sm text-muted-foreground">GST: {invoice.storeGst}</p>
              )}
            </div>
          </div>

          {/* Bill To & Invoice Details */}
          <div className="grid grid-cols-2 gap-8 mb-8">
            <div>
              <h3 className="text-sm font-semibold text-muted-foreground uppercase mb-2">Bill To</h3>
              <p className="font-medium text-foreground">{invoice.customerName}</p>
              <p className="text-sm text-muted-foreground">{invoice.customerEmail}</p>
              {invoice.customerPhone && (
                <p className="text-sm text-muted-foreground">{invoice.customerPhone}</p>
              )}
            </div>
            <div className="text-right">
              <h3 className="text-sm font-semibold text-muted-foreground uppercase mb-2">Invoice Details</h3>
              <p className="text-sm"><span className="text-muted-foreground">Order Date:</span> {format(new Date(invoice.orderDate), "PPP")}</p>
              <p className="text-sm"><span className="text-muted-foreground">Invoice Date:</span> {format(new Date(invoice.invoiceDate), "PPP")}</p>
              <p className="text-sm"><span className="text-muted-foreground">Order ID:</span> #{invoice.orderId.slice(0, 8)}</p>
            </div>
          </div>

          {/* Shipping Address */}
          {invoice.shippingAddress && (
            <div className="mb-8">
              <h3 className="text-sm font-semibold text-muted-foreground uppercase mb-2">Ship To</h3>
              <p className="text-sm text-foreground">
                {invoice.shippingAddress.line1 || invoice.shippingAddress.address}
              </p>
              <p className="text-sm text-foreground">
                {invoice.shippingAddress.city}, {invoice.shippingAddress.state} {invoice.shippingAddress.pincode}
              </p>
            </div>
          )}

          {/* Items Table */}
          <div className="border rounded-lg overflow-hidden mb-6">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Item</th>
                  <th className="px-4 py-3 text-center text-sm font-semibold text-foreground">Qty</th>
                  <th className="px-4 py-3 text-right text-sm font-semibold text-foreground">Unit Price</th>
                  <th className="px-4 py-3 text-right text-sm font-semibold text-foreground">Amount</th>
                </tr>
              </thead>
              <tbody>
                {invoice.items.map((item, idx) => (
                  <tr key={idx} className="border-t">
                    <td className="px-4 py-3 text-sm text-foreground">{item.name}</td>
                    <td className="px-4 py-3 text-sm text-center text-foreground">{item.quantity}</td>
                    <td className="px-4 py-3 text-sm text-right text-foreground">€{item.price.toFixed(2)}</td>
                    <td className="px-4 py-3 text-sm text-right font-medium text-foreground">
                      €{(item.price * item.quantity).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="flex justify-end">
            <div className="w-64 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="text-foreground">€{invoice.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Shipping</span>
                <span className="text-foreground">€{(invoice.total - invoice.subtotal).toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-semibold text-lg pt-2 border-t">
                <span className="text-foreground">Total</span>
                <span className="text-foreground">€{invoice.total.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-8 pt-6 border-t text-center text-sm text-muted-foreground">
            <p>Thank you for your business!</p>
            <p className="mt-1">This is a computer-generated invoice and does not require a signature.</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
