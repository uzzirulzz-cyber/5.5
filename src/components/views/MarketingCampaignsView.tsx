import React, { useState, useEffect } from 'react';
import {
  Megaphone,
  Plus,
  Search,
  CheckCircle2,
  DollarSign,
  TrendingUp,
  Percent,
  Play,
  Pause,
  Send,
  X,
  Target,
  Sparkles,
} from 'lucide-react';
import { Campaign } from '../../types.ts';
import { apiFetch } from '../../lib/api.ts';

export const MarketingCampaignsView: React.FC = () => {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // New Campaign Form
  const [form, setForm] = useState({
    name: '',
    type: 'social_ads' as const,
    budget: 1000,
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
  });

  const fetchCampaigns = async () => {
    try {
      setLoading(true);
      const data = await apiFetch<Campaign[]>('/api/campaigns');
      setCampaigns(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleToggleStatus = async (id: string, status: Campaign['status']) => {
    try {
      await apiFetch(`/api/campaigns/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      showToast(`Campaign status updated to ${status}`);
      fetchCampaigns();
    } catch (e) {
      console.error(e);
    }
  };

  const handleBroadcast = async (id: string) => {
    try {
      await apiFetch(`/api/campaigns/${id}/broadcast`, { method: 'POST' });
      showToast('Push notifications and email blast dispatched!');
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/campaigns', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          spend: 0,
          revenue: 0,
          conversions: 0,
          roas: 0,
          status: 'active',
        }),
      });
      setShowModal(false);
      showToast('New marketing campaign activated');
      fetchCampaigns();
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
          <h2 className="text-xl font-bold text-white tracking-tight">Marketing Campaigns & ROAS</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Track multi-channel ad spend, conversion attribution, email broadcasts, and return on ad spend.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-indigo-500 transition-colors shadow-md shadow-indigo-600/20"
        >
          <Plus className="h-4 w-4" />
          <span>Create Campaign</span>
        </button>
      </div>

      {/* Campaigns Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {campaigns.map(c => (
          <div
            key={c.id}
            className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/90 p-5 space-y-4 shadow-sm"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="rounded-lg bg-indigo-500/10 p-2 text-indigo-400">
                    <Target className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white line-clamp-1">{c.name}</h3>
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider">{c.type}</span>
                  </div>
                </div>

                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                    c.status === 'sent'
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {c.status}
                </span>
              </div>

              {/* Metrics Box */}
              <div className="grid grid-cols-2 gap-2 mt-4 text-xs">
                <div className="rounded-lg bg-slate-950 p-2.5 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Ad Spend / Budget</span>
                  <span className="font-mono font-bold text-white">
                    ${(c.spend ?? 0).toLocaleString()} / ${(c.budget ?? 0).toLocaleString()}
                  </span>
                </div>

                <div className="rounded-lg bg-slate-950 p-2.5 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Revenue Generated</span>
                  <span className="font-mono font-bold text-emerald-400">
                    ${(c.revenue ?? 0).toLocaleString()}
                  </span>
                </div>

                <div className="rounded-lg bg-slate-950 p-2.5 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Conversions</span>
                  <span className="font-mono font-bold text-indigo-300">{c.conversions ?? 0} Orders</span>
                </div>

                <div className="rounded-lg bg-slate-950 p-2.5 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">ROAS Multiplier</span>
                  <span className="font-mono font-bold text-emerald-300">{c.roas ?? 0}x</span>
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="flex items-center justify-between pt-3 border-t border-slate-800/80 text-xs">
              <button
                onClick={() => handleBroadcast(c.id)}
                className="flex items-center gap-1 text-[11px] font-semibold text-indigo-400 hover:text-indigo-300"
              >
                <Send className="h-3 w-3" />
                <span>Broadcast Blast</span>
              </button>

              <button
                onClick={() => handleToggleStatus(c.id, c.status === 'scheduled' ? 'draft' : 'scheduled')}
                className="rounded bg-slate-800 px-2.5 py-1 text-[10px] font-bold uppercase text-slate-300 hover:bg-slate-700"
              >
                {c.status === 'scheduled' ? 'Pause / Draft' : 'Schedule'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Create Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <form
            onSubmit={handleCreate}
            className="w-full max-w-md rounded-xl border border-slate-700 bg-slate-900 p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white">Create Marketing Campaign</h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Campaign Title</label>
                <input
                  required
                  type="text"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. World Cup 4K Stream Promotion"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Campaign Channel</label>
                <select
                  value={form.type}
                  onChange={e => setForm({ ...form, type: e.target.value as any })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                >
                  <option value="social_ads">Social Ads (TikTok & Meta)</option>
                  <option value="email_blast">Email Newsletter Blast</option>
                  <option value="push_notification">Push Notification</option>
                  <option value="influencer">Influencer Sponsorship</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Allocated Budget ($)</label>
                <input
                  type="number"
                  value={form.budget}
                  onChange={e => setForm({ ...form, budget: parseFloat(e.target.value) || 0 })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white font-mono"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-indigo-500"
              >
                Launch Campaign
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
