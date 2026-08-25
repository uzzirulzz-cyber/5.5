import React, { useState, useEffect } from 'react';
import {
  Users,
  Award,
  CheckCircle2,
  DollarSign,
  Plus,
  Search,
  ArrowUpRight,
  TrendingUp,
  Percent,
  X,
  CreditCard,
} from 'lucide-react';
import { Affiliate } from '../../types.ts';
import { apiFetch } from '../../lib/api.ts';

export const AffiliatesView: React.FC = () => {
  const [affiliates, setAffiliates] = useState<Affiliate[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAffiliate, setSelectedAffiliate] = useState<Affiliate | null>(null);
  const [payoutAmount, setPayoutAmount] = useState(0);
  const [showPayoutModal, setShowPayoutModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // New affiliate form
  const [newAffiliate, setNewAffiliate] = useState({
    name: '',
    email: '',
    referralCode: '',
    commissionRate: 15,
    tier: 'Silver' as const,
    paymentMethod: 'PayPal',
    payoutAddress: '',
  });

  const fetchAffiliates = async () => {
    try {
      setLoading(true);
      const data = await apiFetch<Affiliate[]>('/api/affiliates');
      setAffiliates(data);
      if (selectedAffiliate) {
        const updated = data.find(a => a.id === selectedAffiliate.id);
        if (updated) setSelectedAffiliate(updated);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAffiliates();
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleDisbursePayout = async () => {
    if (!selectedAffiliate || payoutAmount <= 0) return;
    try {
      await apiFetch(`/api/affiliates/${selectedAffiliate.id}/payout`, {
        method: 'POST',
        body: JSON.stringify({ amount: payoutAmount }),
      });
      setShowPayoutModal(false);
      showToast(`Disbursed $${payoutAmount.toFixed(2)} to ${selectedAffiliate.name}`);
      fetchAffiliates();
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreateAffiliate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/affiliates', {
        method: 'POST',
        body: JSON.stringify({
          ...newAffiliate,
          totalReferrals: 0,
          totalEarnings: 0,
          unpaidBalance: 0,
          status: 'active',
        }),
      });
      setShowCreateModal(false);
      showToast('New affiliate partner onboarded');
      fetchAffiliates();
    } catch (e) {
      console.error(e);
    }
  };

  const filtered = affiliates.filter(
    a =>
      a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.referralCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
          <h2 className="text-xl font-bold text-white tracking-tight">Affiliate & Partner Network</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Manage influencer referral codes, tiered revenue sharing rates, and commission disbursements.
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-indigo-500 transition-colors shadow-md shadow-indigo-600/20"
        >
          <Plus className="h-4 w-4" />
          <span>Onboard Affiliate</span>
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-xs">
        <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
        <input
          type="text"
          placeholder="Search affiliate name, code..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="w-full rounded-lg border border-slate-800 bg-slate-950 py-1.5 pl-8 pr-3 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
        />
      </div>

      {/* Affiliates Table */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/90 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-400">
                <th className="py-3 px-4 font-semibold">Partner</th>
                <th className="py-3 px-4 font-semibold">Referral Code</th>
                <th className="py-3 px-4 font-semibold text-center">Tier & Rate</th>
                <th className="py-3 px-4 font-semibold text-center">Total Referrals</th>
                <th className="py-3 px-4 font-semibold text-right">Lifetime Earnings</th>
                <th className="py-3 px-4 font-semibold text-right">Unpaid Balance</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-200">
              {filtered.map(aff => (
                <tr key={aff.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-4">
                    <div className="font-semibold text-white">{aff.name}</div>
                    <div className="text-[10px] text-slate-400">{aff.email}</div>
                  </td>

                  <td className="py-3 px-4 font-mono font-bold text-indigo-400">
                    {aff.referralCode}
                  </td>

                  <td className="py-3 px-4 text-center">
                    <span
                      className={`inline-block rounded px-2 py-0.5 text-[10px] font-bold ${
                        aff.tier === 'Diamond'
                          ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                          : aff.tier === 'Gold'
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {aff.tier} ({aff.commissionRate}%)
                    </span>
                  </td>

                  <td className="py-3 px-4 text-center font-mono font-semibold text-white">
                    {aff.totalReferrals}
                  </td>

                  <td className="py-3 px-4 text-right font-mono font-bold text-emerald-400">
                    ${aff.totalEarnings.toFixed(2)}
                  </td>

                  <td className="py-3 px-4 text-right font-mono font-bold text-amber-400">
                    ${aff.unpaidBalance.toFixed(2)}
                  </td>

                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => {
                        setSelectedAffiliate(aff);
                        setPayoutAmount(aff.unpaidBalance);
                        setShowPayoutModal(true);
                      }}
                      disabled={aff.unpaidBalance <= 0}
                      className="rounded-lg bg-indigo-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-indigo-500 disabled:opacity-30"
                    >
                      Disburse Payout
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payout Modal */}
      {showPayoutModal && selectedAffiliate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-700 bg-slate-900 p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white">Disburse Partner Commission</h3>
              <button
                onClick={() => setShowPayoutModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <p className="text-slate-300">
                Disburse commission to <strong className="text-white">{selectedAffiliate.name}</strong> via{' '}
                <span className="font-semibold text-indigo-400">{selectedAffiliate.paymentMethod}</span> (
                {selectedAffiliate.payoutAddress}).
              </p>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Disbursement Amount ($)</label>
                <input
                  type="number"
                  step="0.01"
                  max={selectedAffiliate.unpaidBalance}
                  value={payoutAmount}
                  onChange={e => setPayoutAmount(parseFloat(e.target.value) || 0)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white font-mono"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                onClick={() => setShowPayoutModal(false)}
                className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-300"
              >
                Cancel
              </button>
              <button
                onClick={handleDisbursePayout}
                className="rounded-lg bg-emerald-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-emerald-500"
              >
                Confirm & Record Payout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Onboard Affiliate Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <form
            onSubmit={handleCreateAffiliate}
            className="w-full max-w-md rounded-xl border border-slate-700 bg-slate-900 p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white">Onboard Affiliate Partner</h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Partner Full Name</label>
                <input
                  required
                  type="text"
                  value={newAffiliate.name}
                  onChange={e => setNewAffiliate({ ...newAffiliate, name: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Email Address</label>
                <input
                  required
                  type="email"
                  value={newAffiliate.email}
                  onChange={e => setNewAffiliate({ ...newAffiliate, email: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Referral Promo Code</label>
                  <input
                    required
                    type="text"
                    value={newAffiliate.referralCode}
                    onChange={e => setNewAffiliate({ ...newAffiliate, referralCode: e.target.value.toUpperCase() })}
                    placeholder="e.g. ALEX15"
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white font-mono uppercase"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Commission Rate (%)</label>
                  <input
                    required
                    type="number"
                    value={newAffiliate.commissionRate}
                    onChange={e => setNewAffiliate({ ...newAffiliate, commissionRate: parseInt(e.target.value) || 0 })}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Payout Method & Address</label>
                <input
                  required
                  type="text"
                  value={newAffiliate.payoutAddress}
                  onChange={e => setNewAffiliate({ ...newAffiliate, payoutAddress: e.target.value })}
                  placeholder="PayPal email or USDT TRC20 address"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-indigo-500"
              >
                Enroll Partner
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
