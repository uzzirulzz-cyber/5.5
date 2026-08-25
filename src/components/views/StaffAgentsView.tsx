import React, { useState, useEffect } from 'react';
import {
  Bot,
  UserCheck,
  Plus,
  Search,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  DollarSign,
  TrendingUp,
  X,
  Shield,
} from 'lucide-react';
import { StaffAgent } from '../../types.ts';
import { apiFetch } from '../../lib/api.ts';

export const StaffAgentsView: React.FC = () => {
  const [agents, setAgents] = useState<StaffAgent[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // New Agent Form
  const [form, setForm] = useState({
    name: '',
    email: '',
    role: 'sales_rep' as 'support_agent' | 'sales_rep' | 'moderator' | 'ai_assistant',
    commissionRate: 10,
    status: 'active' as const,
  });

  const fetchAgents = async () => {
    try {
      setLoading(true);
      const data = await apiFetch<StaffAgent[]>('/api/staff');
      setAgents(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAgents();
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleToggleStatus = async (id: string, status: StaffAgent['status']) => {
    try {
      await apiFetch(`/api/staff/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: status === 'active' ? 'offline' : 'active' }),
      });
      showToast('Agent operational state updated');
      fetchAgents();
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreateAgent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/staff', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          salesClosed: 0,
          revenueGenerated: 0,
          conversionRate: 0,
        }),
      });
      setShowModal(false);
      showToast('New staff / AI agent deployed');
      fetchAgents();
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
          <h2 className="text-xl font-bold text-white tracking-tight">Staff & AI Autonomous Agents</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Manage human support dispatchers, sales closers, and autonomous AI lead conversion copilots.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-indigo-500 transition-colors shadow-md shadow-indigo-600/20"
        >
          <Plus className="h-4 w-4" />
          <span>Deploy Agent</span>
        </button>
      </div>

      {/* Agents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {agents.map(agent => {
          const isAI = agent.role === 'ai_assistant';
          return (
            <div
              key={agent.id}
              className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/90 p-5 space-y-4 shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`rounded-lg p-2 ${
                        isAI ? 'bg-purple-500/10 text-purple-400' : 'bg-indigo-500/10 text-indigo-400'
                      }`}
                    >
                      {isAI ? <Bot className="h-5 w-5" /> : <UserCheck className="h-5 w-5" />}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                        {agent.name}
                        {isAI && (
                          <span className="rounded bg-purple-500/20 px-1.5 py-0.2 text-[9px] font-bold text-purple-300">
                            AI COPILOT
                          </span>
                        )}
                      </h3>
                      <span className="text-[10px] text-slate-400">{agent.email}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleToggleStatus(agent.id, agent.status)}
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase transition-colors ${
                      agent.status === 'active' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-500'
                    }`}
                  >
                    {agent.status}
                  </button>
                </div>

                {/* Performance Metrics */}
                <div className="grid grid-cols-3 gap-2 mt-4 text-xs text-center">
                  <div className="rounded bg-slate-950 p-2 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block">Deals Closed</span>
                    <span className="font-mono font-bold text-white">{agent.salesClosed}</span>
                  </div>

                  <div className="rounded bg-slate-950 p-2 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block">Revenue</span>
                    <span className="font-mono font-bold text-emerald-400">
                      ${agent.revenueGenerated?.toLocaleString()}
                    </span>
                  </div>

                  <div className="rounded bg-slate-950 p-2 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block">Win Rate</span>
                    <span className="font-mono font-bold text-indigo-300">{agent.conversionRate}%</span>
                  </div>
                </div>
              </div>

              {/* Commission Rate & Role */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-800/80 text-xs">
                <span className="rounded bg-slate-950 px-2 py-0.5 text-[10px] font-bold text-slate-400 uppercase border border-slate-800">
                  {agent.role.replace('_', ' ')}
                </span>
                <span className="text-slate-400 text-[11px]">
                  Commission: <strong className="text-white font-mono">{agent.commissionRate}%</strong>
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Deploy Agent Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <form
            onSubmit={handleCreateAgent}
            className="w-full max-w-md rounded-xl border border-slate-700 bg-slate-900 p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white">Deploy Staff / AI Agent</h3>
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
                <label className="block font-semibold text-slate-300 mb-1">Agent Name</label>
                <input
                  required
                  type="text"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Maya AI Closer"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Email Coordinates</label>
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Operational Role</label>
                <select
                  value={form.role}
                  onChange={e => setForm({ ...form, role: e.target.value as any })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                >
                  <option value="ai_assistant">AI Autonomous Copilot</option>
                  <option value="sales_rep">Live Sales Specialist</option>
                  <option value="support_agent">Technical Support Dispatcher</option>
                  <option value="moderator">Community Moderator</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Sales Commission Rate (%)</label>
                <input
                  required
                  type="number"
                  value={form.commissionRate}
                  onChange={e => setForm({ ...form, commissionRate: parseInt(e.target.value) || 0 })}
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
                Deploy Now
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
