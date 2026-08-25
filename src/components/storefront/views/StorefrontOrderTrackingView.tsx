import React, { useState } from 'react';
import {
  Search,
  Package,
  CheckCircle,
  Clock,
  Truck,
  Key,
  ShieldCheck,
  AlertCircle,
  ArrowRight
} from 'lucide-react';
import { useStorefront } from '../StorefrontContext';
import { apiFetch } from '../../../lib/api';
import { Order } from '../../../types';

export const StorefrontOrderTrackingView: React.FC = () => {
  const { formatPrice, setPage } = useStorefront();

  const [orderQuery, setOrderQuery] = useState('');
  const [emailQuery, setEmailQuery] = useState('');
  const [trackedOrder, setTrackedOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderQuery.trim()) return;
    setLoading(true);
    setError(null);
    setTrackedOrder(null);

    try {
      const res = await apiFetch(`/api/storefront/orders/track?orderNumber=${encodeURIComponent(orderQuery.trim())}&email=${encodeURIComponent(emailQuery.trim())}`);
      if (res.order) {
        setTrackedOrder(res.order);
      } else {
        setError(res.message || 'Order not found. Please check your order number.');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to locate order.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-8 select-none">
      {/* Header */}
      <div className="text-center max-w-xl mx-auto space-y-2">
        <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mx-auto text-blue-400">
          <Package className="w-6 h-6" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-white">Live Order Tracking</h1>
        <p className="text-xs text-slate-400">
          Track the live delivery progress of your digital passes or physical 4K Laser Cinema shipments.
        </p>
      </div>

      {/* Search Input Box */}
      <div className="p-6 rounded-2xl bg-[#0b101e] border border-slate-800 shadow-xl">
        <form onSubmit={handleTrack} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">
                Order Number (e.g. ORD-1001)
              </label>
              <input
                type="text"
                required
                value={orderQuery}
                onChange={e => setOrderQuery(e.target.value)}
                placeholder="ORD-..."
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">
                Customer Email (Optional)
              </label>
              <input
                type="email"
                value={emailQuery}
                onChange={e => setEmailQuery(e.target.value)}
                placeholder="name@example.com"
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2 transition-all"
          >
            <Search className="w-4 h-4" />
            <span>{loading ? 'Locating Order...' : 'Track Live Status'}</span>
          </button>
        </form>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-950/40 border border-red-800 text-xs text-red-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* TRACKED ORDER RESULT */}
      {trackedOrder && (
        <div className="p-6 rounded-2xl bg-[#0b101e] border border-slate-800 space-y-6 shadow-xl animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-800">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-black text-white font-mono">{trackedOrder.orderNumber}</h2>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 text-xs font-bold uppercase">
                  {trackedOrder.status}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Placed on {new Date(trackedOrder.createdAt).toLocaleString()}
              </p>
            </div>
            <span className="font-mono text-lg font-black text-emerald-400">
              {formatPrice(trackedOrder.total)}
            </span>
          </div>

          {/* Timeline */}
          <div className="space-y-4 pt-2">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Fulfillment Timeline</h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 bg-slate-900 rounded-xl border border-emerald-500/40 text-emerald-400 space-y-1">
                <div className="flex items-center gap-1.5 font-bold">
                  <CheckCircle className="w-4 h-4" />
                  <span>1. Payment Verified</span>
                </div>
                <p className="text-[11px] text-slate-400">Authorized via {trackedOrder.paymentGateway}</p>
              </div>

              <div className="p-3 bg-slate-900 rounded-xl border border-emerald-500/40 text-emerald-400 space-y-1">
                <div className="flex items-center gap-1.5 font-bold">
                  <Key className="w-4 h-4" />
                  <span>2. Vault Assigned</span>
                </div>
                <p className="text-[11px] text-slate-400">Instant digital credentials bound</p>
              </div>

              <div className="p-3 bg-slate-900 rounded-xl border border-emerald-500/40 text-emerald-400 space-y-1">
                <div className="flex items-center gap-1.5 font-bold">
                  <Truck className="w-4 h-4" />
                  <span>3. Dispatched</span>
                </div>
                <p className="text-[11px] text-slate-400">Tracking: {trackedOrder.trackingNumber || '24/7 Automated'}</p>
              </div>

              <div className="p-3 bg-slate-900 rounded-xl border border-emerald-500/40 text-emerald-400 space-y-1">
                <div className="flex items-center gap-1.5 font-bold">
                  <CheckCircle className="w-4 h-4" />
                  <span>4. Completed</span>
                </div>
                <p className="text-[11px] text-slate-400">Available in Customer Vault</p>
              </div>
            </div>
          </div>

          {/* Quick Vault Reveal if Keys Available */}
          {trackedOrder.licenseKeys && trackedOrder.licenseKeys.length > 0 && (
            <div className="p-4 rounded-xl bg-blue-950/20 border border-blue-900/40 space-y-2">
              <span className="text-xs font-bold text-blue-300 flex items-center gap-1.5">
                <Key className="w-4 h-4 text-blue-400" />
                Active Assigned License Keys:
              </span>
              <div className="space-y-1">
                {trackedOrder.licenseKeys.map((k, idx) => (
                  <div key={idx} className="p-2 bg-slate-950 rounded-lg font-mono text-xs text-emerald-300 font-bold">
                    {k}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-end pt-2">
            <button
              onClick={() => setPage('account')}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5"
            >
              <span>Open Customer Vault</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
