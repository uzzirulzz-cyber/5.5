import React from 'react';
import { X, Printer, Download, CheckCircle2, ShieldCheck } from 'lucide-react';
import { Order } from '../types.ts';

interface InvoiceModalProps {
  order: Order | null;
  onClose: () => void;
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({ order, onClose }) => {
  if (!order) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="relative w-full max-w-3xl rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl overflow-hidden text-slate-100 print:bg-white print:text-black print:border-none print:shadow-none">
        {/* Modal Actions Bar (Hidden on print) */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950 px-6 py-3.5 print:hidden">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-white">Invoice #{order.invoiceNumber}</span>
            <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-xs font-semibold text-emerald-400">
              {order.paymentStatus.toUpperCase()}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-500 transition-colors"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print / PDF</span>
            </button>
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Printable Invoice Body */}
        <div className="p-8 space-y-8 bg-slate-900 print:bg-white print:text-slate-900">
          {/* Header */}
          <div className="flex items-start justify-between border-b border-slate-800 pb-6 print:border-slate-300">
            <div>
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white font-black">
                  PB
                </div>
                <span className="text-xl font-bold tracking-tight text-white print:text-black">
                  PlayBeat Global Media
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1 print:text-slate-600">
                Enterprise Streaming & Digital Audio Networks
              </p>
              <p className="text-xs text-slate-400 print:text-slate-600">Tax ID: GB-992-881-PLAYBEAT</p>
            </div>

            <div className="text-right">
              <h2 className="text-xl font-black text-indigo-400 print:text-indigo-600 uppercase tracking-wide">
                TAX INVOICE
              </h2>
              <p className="text-xs font-mono font-semibold text-slate-300 print:text-slate-800 mt-1">
                {order.invoiceNumber}
              </p>
              <p className="text-xs text-slate-400 print:text-slate-600">
                Date: {new Date(order.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>

          {/* Customer & Order Metadata */}
          <div className="grid grid-cols-2 gap-8 text-xs">
            <div>
              <span className="font-bold uppercase tracking-wider text-slate-400 print:text-slate-500">
                Billed To
              </span>
              <h3 className="text-sm font-bold text-white print:text-black mt-1">{order.customerName}</h3>
              <p className="text-slate-300 print:text-slate-700">{order.customerEmail}</p>
              {order.customerPhone && (
                <p className="text-slate-400 print:text-slate-600">{order.customerPhone}</p>
              )}
            </div>

            <div className="text-right">
              <span className="font-bold uppercase tracking-wider text-slate-400 print:text-slate-500">
                Order Information
              </span>
              <p className="text-slate-300 print:text-slate-700 mt-1">
                <span className="font-semibold text-white print:text-black">Order Ref:</span> {order.orderNumber}
              </p>
              <p className="text-slate-300 print:text-slate-700">
                <span className="font-semibold text-white print:text-black">Payment Gateway:</span> {order.paymentMethod}
              </p>
              {order.paymentRefNumber && (
                <p className="text-slate-300 print:text-slate-700">
                  <span className="font-semibold text-white print:text-black">Trx Ref:</span> {order.paymentRefNumber}
                </p>
              )}
            </div>
          </div>

          {/* Line Items Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-700 bg-slate-800/60 text-slate-300 print:bg-slate-100 print:text-black print:border-slate-300">
                  <th className="py-2.5 px-3 font-semibold">Item & Plan Details</th>
                  <th className="py-2.5 px-3 font-semibold text-center">Qty</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Unit Price</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 print:divide-slate-200 text-slate-200 print:text-black">
                {order.items.map((item, idx) => (
                  <tr key={idx}>
                    <td className="py-3 px-3">
                      <div className="font-semibold text-white print:text-black">{item.productTitle}</div>
                      <div className="text-[11px] text-slate-400 print:text-slate-600">
                        {item.variantName}
                      </div>
                      {item.licenseKey && (
                        <div className="mt-1 inline-flex items-center gap-1 rounded bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-emerald-400 print:bg-slate-100 print:text-emerald-700">
                          <ShieldCheck className="h-3 w-3" />
                          Key: {item.licenseKey}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-3 text-center">{item.quantity}</td>
                    <td className="py-3 px-3 text-right font-mono">${item.price.toFixed(2)}</td>
                    <td className="py-3 px-3 text-right font-mono font-semibold">
                      ${(item.price * item.quantity).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals Calculation */}
          <div className="flex justify-end border-t border-slate-800 pt-4 print:border-slate-300">
            <div className="w-64 space-y-1.5 text-xs text-slate-300 print:text-black">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span className="font-mono">${order.subtotal.toFixed(2)}</span>
              </div>
              {order.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-400 print:text-emerald-700">
                  <span>Discount ({order.couponCode || 'Promo'}):</span>
                  <span className="font-mono">-${order.discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-slate-800 pt-2 text-sm font-bold text-white print:text-black print:border-slate-300">
                <span>Total Paid:</span>
                <span className="font-mono text-indigo-400 print:text-indigo-700">
                  ${order.totalAmount.toFixed(2)} {order.currency}
                </span>
              </div>
            </div>
          </div>

          {/* Footer note */}
          <div className="border-t border-slate-800/80 pt-4 text-center text-[11px] text-slate-400 print:text-slate-600">
            <p>Thank you for choosing PlayBeat. 24/7 technical assistance is available at support@playbeat.tv.</p>
            <p className="mt-0.5 text-[10px] text-slate-500">
              Electronic tax receipt digitally generated and sealed by PlayBeat Billing Gateway.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
