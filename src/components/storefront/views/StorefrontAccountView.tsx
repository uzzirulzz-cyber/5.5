import React, { useState, useEffect } from 'react';
import {
  User,
  Key,
  Package,
  Repeat,
  Copy,
  Check,
  ShieldCheck,
  Zap,
  ExternalLink,
  LifeBuoy,
  Clock,
  LogOut,
  Sparkles,
  AlertCircle
} from 'lucide-react';
import { useStorefront } from '../StorefrontContext';
import { apiFetch } from '../../../lib/api';
import { Order, Subscription, LicenseKey } from '../../../types';

export const StorefrontAccountView: React.FC = () => {
  const {
    customer,
    logoutCustomer,
    setIsAuthModalOpen,
    formatPrice,
    setPage,
  } = useStorefront();

  const [activeTab, setActiveTab] = useState<'vault' | 'orders' | 'subscriptions'>('vault');
  const [vaultData, setVaultData] = useState<{
    orders: Order[];
    subscriptions: Subscription[];
    licenseKeys: LicenseKey[];
  }>({ orders: [], subscriptions: [], licenseKeys: [] });
  const [loading, setLoading] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    if (!customer) return;
    const fetchVault = async () => {
      setLoading(true);
      try {
        const res = await apiFetch(`/api/storefront/customer/${customer.id}/vault`);
        if (res) {
          setVaultData({
            orders: res.orders || [],
            subscriptions: res.subscriptions || [],
            licenseKeys: res.licenseKeys || [],
          });
        }
      } catch (err) {
        console.error('Error fetching vault:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchVault();
  }, [customer]);

  if (!customer) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4 select-none">
        <div className="w-16 h-16 rounded-3xl bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto text-blue-400">
          <User className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-black text-white">Customer Account Login Required</h2>
        <p className="text-xs text-slate-400">
          Sign in to access your 24/7 Digital License Vault, active subscriptions, and live order tracking.
        </p>
        <button
          onClick={() => setIsAuthModalOpen(true)}
          className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-500/20"
        >
          Sign In / Register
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
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8 select-none">
      {/* 1. CUSTOMER PROFILE HEADER */}
      <div className="p-6 rounded-2xl bg-[#0b101e] border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white font-black text-xl shadow-lg uppercase">
            {customer.name.substring(0, 1)}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-white">{customer.name}</h1>
              <span className="px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 text-[10px] font-bold">
                VIP MEMBER
              </span>
            </div>
            <p className="text-xs text-slate-400">{customer.email} • {customer.country}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setPage('support')}
            className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <LifeBuoy className="w-3.5 h-3.5 text-blue-400" />
            Support
          </button>
          <button
            onClick={logoutCustomer}
            className="px-3 py-1.5 rounded-xl bg-red-950/40 hover:bg-red-900/40 text-red-300 border border-red-800/60 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {/* 2. TABS: VAULT, ORDERS, SUBSCRIPTIONS */}
      <div className="flex border-b border-slate-800 gap-6 text-xs sm:text-sm font-bold">
        <button
          onClick={() => setActiveTab('vault')}
          className={`pb-3 border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === 'vault' ? 'border-blue-500 text-white' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Key className="w-4 h-4 text-blue-400" />
          <span>Digital License Vault</span>
          <span className="px-1.5 py-0.2 rounded-full bg-blue-600/20 text-blue-400 text-xs">
            {vaultData.licenseKeys.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('orders')}
          className={`pb-3 border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === 'orders' ? 'border-blue-500 text-white' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Package className="w-4 h-4 text-amber-400" />
          <span>Order History</span>
          <span className="px-1.5 py-0.2 rounded-full bg-amber-600/20 text-amber-400 text-xs">
            {vaultData.orders.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('subscriptions')}
          className={`pb-3 border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === 'subscriptions' ? 'border-blue-500 text-white' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Repeat className="w-4 h-4 text-purple-400" />
          <span>Active Subscriptions</span>
          <span className="px-1.5 py-0.2 rounded-full bg-purple-600/20 text-purple-400 text-xs">
            {vaultData.subscriptions.length}
          </span>
        </button>
      </div>

      {/* 3. TAB PANELS */}
      {activeTab === 'vault' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-blue-950/20 border border-blue-900/40 flex items-center justify-between text-xs text-blue-300">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400 shrink-0" />
              <span>All active digital credentials, activation codes, and M3U links are preserved securely here 24/7.</span>
            </div>
          </div>

          {vaultData.licenseKeys.length === 0 ? (
            <div className="p-12 text-center bg-slate-900/40 border border-slate-800 rounded-2xl space-y-3">
              <Key className="w-8 h-8 text-slate-600 mx-auto" />
              <p className="text-white font-bold text-sm">No Digital Licenses in Vault</p>
              <p className="text-xs text-slate-400">Order an IPTV pass or AI workspace to view instant keys.</p>
              <button
                onClick={() => setPage('shop')}
                className="px-4 py-2 bg-blue-600 text-white font-bold text-xs rounded-xl"
              >
                Browse Shop
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {vaultData.licenseKeys.map(k => (
                <div
                  key={k.id}
                  className="p-5 rounded-2xl bg-[#0b101e] border border-slate-800 space-y-3 shadow-lg"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-blue-400 uppercase">
                      Product ID: {k.productId}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 text-[10px] font-bold uppercase">
                      {k.status}
                    </span>
                  </div>

                  <div className="p-3 bg-slate-950 border border-slate-700 rounded-xl flex items-center justify-between gap-2">
                    <span className="font-mono text-sm font-black text-emerald-300 tracking-wider truncate">
                      {k.key}
                    </span>
                    <button
                      onClick={() => handleCopy(k.key)}
                      className="p-1.5 text-slate-400 hover:text-white bg-slate-800 rounded-lg shrink-0"
                    >
                      {copiedKey === k.key ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                    <span>Assigned: {new Date(k.assignedAt || k.createdAt).toLocaleDateString()}</span>
                    <span>SLA: Lifetime Active</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="space-y-4">
          {vaultData.orders.length === 0 ? (
            <div className="p-12 text-center bg-slate-900/40 border border-slate-800 rounded-2xl space-y-3">
              <Package className="w-8 h-8 text-slate-600 mx-auto" />
              <p className="text-white font-bold text-sm">No Orders Found</p>
              <button
                onClick={() => setPage('shop')}
                className="px-4 py-2 bg-blue-600 text-white font-bold text-xs rounded-xl"
              >
                Place Your First Order
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {vaultData.orders.map(order => (
                <div
                  key={order.id}
                  className="p-5 rounded-2xl bg-[#0b101e] border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-white font-mono">{order.orderNumber}</h3>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 text-[10px] font-bold uppercase">
                        {order.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      {order.items.length} item(s) • Gateway: {order.paymentGateway?.toUpperCase()} • {new Date(order.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-4 self-end sm:self-center">
                    <span className="font-mono text-base font-black text-white">
                      {formatPrice(order.total)}
                    </span>
                    <button
                      onClick={() => setPage('tracking')}
                      className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-blue-400 border border-slate-700 rounded-xl text-xs font-semibold"
                    >
                      Track
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'subscriptions' && (
        <div className="space-y-4">
          {vaultData.subscriptions.length === 0 ? (
            <div className="p-12 text-center bg-slate-900/40 border border-slate-800 rounded-2xl space-y-3">
              <Repeat className="w-8 h-8 text-slate-600 mx-auto" />
              <p className="text-white font-bold text-sm">No Active Recurring Subscriptions</p>
              <p className="text-xs text-slate-400">Recurring passes renew automatically.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {vaultData.subscriptions.map(sub => (
                <div
                  key={sub.id}
                  className="p-5 rounded-2xl bg-[#0b101e] border border-slate-800 space-y-3 shadow-lg"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-white uppercase">{sub.plan}</h3>
                    <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 text-[10px] font-bold uppercase">
                      {sub.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    Product ID: <strong className="text-slate-200">{sub.productId}</strong>
                  </p>
                  <div className="flex justify-between text-xs pt-2 border-t border-slate-800">
                    <span className="text-slate-400">Next Billing: {new Date(sub.nextBilling).toLocaleDateString()}</span>
                    <span className="font-mono font-bold text-white">{formatPrice(sub.amount)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
