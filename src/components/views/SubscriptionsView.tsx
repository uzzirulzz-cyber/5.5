import React, { useState, useEffect } from 'react';
import {
  RefreshCw,
  Search,
  Filter,
  Calendar,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Play,
  Pause,
  XCircle,
  Plus,
  ArrowRight,
  Receipt,
  Tv,
} from 'lucide-react';
import { Subscription } from '../../types.ts';
import { apiFetch } from '../../lib/api.ts';

export const SubscriptionsView: React.FC = () => {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSub, setSelectedSub] = useState<Subscription | null>(null);
  const [showExtendModal, setShowExtendModal] = useState(false);
  const [extendDays, setExtendDays] = useState(30);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const fetchSubscriptions = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (searchQuery.trim()) params.append('search', searchQuery.trim());

      const data = await apiFetch<Subscription[]>(`/api/subscriptions?${params.toString()}`);
      setSubscriptions(data);
      if (selectedSub) {
        const updated = data.find(s => s.id === selectedSub.id);
        if (updated) setSelectedSub(updated);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscriptions();
  }, [statusFilter, searchQuery]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleToggleAutoRenew = async (id: string) => {
    try {
      await apiFetch(`/api/subscriptions/${id}/toggle-renew`, { method: 'PATCH' });
      showToast('Auto-renew state toggled');
      fetchSubscriptions();
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdateStatus = async (id: string, status: Subscription['status']) => {
    try {
      await apiFetch(`/api/subscriptions/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      showToast(`Subscription status changed to ${status}`);
      fetchSubscriptions();
    } catch (e) {
      console.error(e);
    }
  };

  const handleExtend = async () => {
    if (!selectedSub) return;
    try {
      await apiFetch(`/api/subscriptions/${selectedSub.id}/extend`, {
        method: 'POST',
        body: JSON.stringify({ days: extendDays }),
      });
      setShowExtendModal(false);
      showToast(`Extended subscription by ${extendDays} days!`);
      fetchSubscriptions();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-2xl">
          <CheckCircle2 className="h-4 w-4" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Recurring Subscriptions</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Monitor active IPTV access plans, auto-billing cycles, expirations, and manual renewals.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
          {['all', 'active', 'expiring', 'paused', 'cancelled', 'expired'].map(st => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap capitalize transition-colors ${
                statusFilter === st
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="relative flex-1 sm:max-w-xs">
          <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search subscriptions, customer..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-slate-800 bg-slate-950 py-1.5 pl-8 pr-3 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Subscriptions Table */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/90 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-400">
                <th className="py-3 px-4 font-semibold">Sub #</th>
                <th className="py-3 px-4 font-semibold">Customer</th>
                <th className="py-3 px-4 font-semibold">Plan & Billing Cycle</th>
                <th className="py-3 px-4 font-semibold text-right">Recurring Fee</th>
                <th className="py-3 px-4 font-semibold">Next Renewal Date</th>
                <th className="py-3 px-4 font-semibold text-center">Auto-Renew</th>
                <th className="py-3 px-4 font-semibold text-center">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-200">
              {subscriptions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-500">
                    No subscriptions matching filter criteria.
                  </td>
                </tr>
              ) : (
                subscriptions.map(sub => (
                  <tr
                    key={sub.id}
                    onClick={() => setSelectedSub(sub)}
                    className="hover:bg-slate-800/40 transition-colors cursor-pointer"
                  >
                    <td className="py-3 px-4 font-mono font-bold text-indigo-400">
                      {sub.subscriptionNumber}
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-semibold text-white">{sub.customerName}</div>
                      <div className="text-[10px] text-slate-400">{sub.customerEmail}</div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-semibold text-white">{sub.planName}</div>
                      <div className="text-[10px] text-slate-400">{sub.billingCycle} Cycle</div>
                    </td>

                    <td className="py-3 px-4 text-right font-mono font-bold text-white">
                      ${sub.amount.toFixed(2)}
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-200">
                        {new Date(sub.nextRenewalDate).toLocaleDateString()}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        Started {new Date(sub.startDate).toLocaleDateString()}
                      </div>
                    </td>

                    <td className="py-3 px-4 text-center" onClick={e => e.stopPropagation()}>
                      <button
                        onClick={() => handleToggleAutoRenew(sub.id)}
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold transition-colors ${
                          sub.autoRenew
                            ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30'
                            : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                        }`}
                      >
                        {sub.autoRenew ? 'ACTIVE' : 'OFF'}
                      </button>
                    </td>

                    <td className="py-3 px-4 text-center">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                          sub.status === 'active'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : sub.status === 'expiring'
                            ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                            : sub.status === 'paused'
                            ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}
                      >
                        {sub.status}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-right" onClick={e => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => {
                            setSelectedSub(sub);
                            setShowExtendModal(true);
                          }}
                          className="rounded bg-indigo-600/30 px-2 py-1 text-[10px] font-semibold text-indigo-300 hover:bg-indigo-600/50"
                        >
                          + Extend
                        </button>
                        {sub.status === 'active' ? (
                          <button
                            onClick={() => handleUpdateStatus(sub.id, 'paused')}
                            className="p-1 text-slate-400 hover:text-amber-400"
                            title="Pause Subscription"
                          >
                            <Pause className="h-3.5 w-3.5" />
                          </button>
                        ) : (
                          <button
                            onClick={() => handleUpdateStatus(sub.id, 'active')}
                            className="p-1 text-slate-400 hover:text-emerald-400"
                            title="Resume Subscription"
                          >
                            <Play className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Subscription Detail Drawer */}
      {selectedSub && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-slate-900 border-l border-slate-700 h-full overflow-y-auto p-6 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-base font-bold text-white">
                  Subscription {selectedSub.subscriptionNumber}
                </h3>
                <span className="text-xs text-indigo-400 font-semibold">{selectedSub.planName}</span>
              </div>
              <button
                onClick={() => setSelectedSub(null)}
                className="text-slate-400 hover:text-white"
              >
                <XCircle className="h-5 w-5" />
              </button>
            </div>

            {/* Quick Extension Trigger */}
            <div className="flex items-center justify-between rounded-xl bg-indigo-950/40 p-4 border border-indigo-500/20">
              <div>
                <div className="text-xs font-bold text-white">Expiration Countdown</div>
                <div className="text-sm font-black text-indigo-300 mt-0.5">
                  Expires: {new Date(selectedSub.nextRenewalDate).toLocaleDateString()}
                </div>
              </div>
              <button
                onClick={() => setShowExtendModal(true)}
                className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-500"
              >
                Add Days
              </button>
            </div>

            {/* IPTV Edge Server Binding */}
            {selectedSub.serverDetails && (
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2 text-xs">
                <div className="flex items-center gap-1.5 font-bold text-white">
                  <Tv className="h-4 w-4 text-indigo-400" />
                  <span>Assigned Streaming Node</span>
                </div>
                <div className="font-semibold text-slate-300">{selectedSub.serverDetails.serverName}</div>
                <div className="rounded bg-slate-900 p-2 font-mono text-[10px] text-slate-400 break-all border border-slate-800">
                  {selectedSub.serverDetails.m3uUrl}
                </div>
              </div>
            )}

            {/* Payment History Invoices */}
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3 text-xs">
              <span className="font-bold text-slate-400 uppercase tracking-wider">
                Recurring Billing History
              </span>
              <div className="divide-y divide-slate-800">
                {selectedSub.paymentHistory?.map((p, i) => (
                  <div key={i} className="py-2.5 flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-white">{new Date(p.date).toLocaleDateString()}</div>
                      <div className="text-[10px] text-slate-400">{p.invoiceId}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono font-bold text-white">${p.amount.toFixed(2)}</div>
                      <span className="text-[9px] font-bold text-emerald-400 uppercase">{p.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Extend Days Modal */}
      {showExtendModal && selectedSub && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-700 bg-slate-900 p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white">Extend Access Duration</h3>
            <p className="text-xs text-slate-400">
              Add extra access days to customer <span className="text-white font-bold">{selectedSub.customerName}</span> without interrupting their current streaming stream.
            </p>

            <div className="grid grid-cols-3 gap-2">
              {[30, 90, 365].map(d => (
                <button
                  key={d}
                  onClick={() => setExtendDays(d)}
                  className={`rounded-lg py-2 text-xs font-bold transition-all ${
                    extendDays === d
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-950 text-slate-400 border border-slate-800'
                  }`}
                >
                  +{d === 365 ? '1 Year' : `${d} Days`}
                </button>
              ))}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowExtendModal(false)}
                className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-300"
              >
                Cancel
              </button>
              <button
                onClick={handleExtend}
                className="rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-indigo-500"
              >
                Confirm Extension
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
