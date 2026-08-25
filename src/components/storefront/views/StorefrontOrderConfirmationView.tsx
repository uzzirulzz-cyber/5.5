import React, { useState } from 'react';
import {
  CheckCircle,
  Copy,
  Check,
  Key,
  ShieldCheck,
  Package,
  ArrowRight,
  Download,
  Printer,
  Sparkles,
  ExternalLink,
  LifeBuoy
} from 'lucide-react';
import { useStorefront } from '../StorefrontContext';

export const StorefrontOrderConfirmationView: React.FC = () => {
  const {
    selectedOrder,
    formatPrice,
    setPage,
  } = useStorefront();

  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (!selectedOrder) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <p className="text-white font-bold text-lg">No recent order to display.</p>
        <button
          onClick={() => setPage('home')}
          className="px-4 py-2 bg-blue-600 text-white rounded-xl font-bold text-xs"
        >
          Return to Storefront
        </button>
      </div>
    );
  }

  const handleCopy = (keyText: string) => {
    navigator.clipboard.writeText(keyText);
    setCopiedKey(keyText);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-8 select-none">
      {/* 1. SUCCESS BANNER */}
      <div className="p-8 rounded-3xl bg-gradient-to-r from-emerald-950/40 via-blue-950/30 to-[#090d18] border border-emerald-500/40 text-center space-y-4 shadow-2xl">
        <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center mx-auto text-emerald-400">
          <CheckCircle className="w-10 h-10" />
        </div>

        <div>
          <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            PAYMENT CONFIRMED & VAULT ACTIVE
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white mt-2">
            Thank You for Your Order!
          </h1>
          <p className="text-xs text-slate-300 max-w-md mx-auto mt-1">
            Order <strong className="text-white font-mono">{selectedOrder.orderNumber}</strong> has been processed successfully. Your digital keys and subscriptions are active below.
          </p>
        </div>
      </div>

      {/* 2. INSTANT DIGITAL LICENSE VAULT REVEAL */}
      {selectedOrder.licenseKeys && selectedOrder.licenseKeys.length > 0 && (
        <div className="p-6 rounded-2xl bg-[#0b101e] border border-blue-500/40 space-y-4 shadow-xl">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Key className="w-5 h-5 text-blue-400" />
              <h2 className="text-base font-black text-white">Your Assigned Digital License Keys</h2>
            </div>
            <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> 24/7 Vault Synced
            </span>
          </div>

          <div className="space-y-3">
            {selectedOrder.licenseKeys.map((k, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-slate-900 border border-slate-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <span className="text-[11px] text-blue-400 font-bold block mb-1">
                    Asset License Key #{idx + 1}
                  </span>
                  <p className="font-mono text-sm sm:text-base font-black text-emerald-300 tracking-wider">
                    {k}
                  </p>
                </div>

                <button
                  onClick={() => handleCopy(k)}
                  className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all self-start sm:self-center ${
                    copiedKey === k
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                  }`}
                >
                  {copiedKey === k ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Key</span>
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. ORDER RECEIPT & DETAILS */}
      <div className="p-6 rounded-2xl bg-[#0b101e] border border-slate-800 space-y-4 shadow-xl">
        <h2 className="text-sm font-black text-white uppercase tracking-wider pb-3 border-b border-slate-800">
          Order Summary & Delivery Details
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <span className="text-slate-400 block">Customer Name</span>
            <span className="text-white font-bold">{selectedOrder.customerName}</span>
          </div>
          <div>
            <span className="text-slate-400 block">Email Address</span>
            <span className="text-white font-bold">{selectedOrder.customerEmail}</span>
          </div>
          <div>
            <span className="text-slate-400 block">Payment Gateway</span>
            <span className="text-white font-mono uppercase font-bold">{selectedOrder.paymentGateway}</span>
          </div>
          <div>
            <span className="text-slate-400 block">Order Date</span>
            <span className="text-white font-bold">{new Date(selectedOrder.createdAt).toLocaleString()}</span>
          </div>
        </div>

        {/* Itemised Breakdown */}
        <div className="pt-4 border-t border-slate-800 space-y-2">
          {selectedOrder.items.map((item, idx) => (
            <div key={idx} className="flex items-center justify-between text-xs py-1">
              <span className="text-slate-300">
                {item.productTitle} <strong className="text-blue-400 font-mono">({item.variantName})</strong> × {item.quantity}
              </span>
              <span className="font-mono text-white font-bold">
                {formatPrice(item.unitPrice * item.quantity)}
              </span>
            </div>
          ))}

          <div className="pt-3 border-t border-slate-800 flex justify-between text-base font-black text-white">
            <span>Total Paid</span>
            <span className="font-mono text-emerald-400 text-lg">
              {formatPrice(selectedOrder.total)}
            </span>
          </div>
        </div>
      </div>

      {/* 4. ACTIONS */}
      <div className="flex flex-wrap gap-4 justify-center pt-2">
        <button
          onClick={() => setPage('account')}
          className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs sm:text-sm rounded-xl shadow-xl shadow-blue-500/20 flex items-center gap-2 transition-all"
        >
          <Key className="w-4 h-4" />
          <span>Go to Customer License Vault</span>
        </button>

        <button
          onClick={() => setPage('tracking')}
          className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-slate-200 hover:text-white font-bold text-xs sm:text-sm rounded-xl border border-slate-700 flex items-center gap-2 transition-all"
        >
          <Package className="w-4 h-4 text-emerald-400" />
          <span>Live Order Tracking</span>
        </button>

        <button
          onClick={() => setPage('shop')}
          className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-slate-200 hover:text-white font-bold text-xs sm:text-sm rounded-xl border border-slate-700 flex items-center gap-2 transition-all"
        >
          <span>Continue Shopping</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
