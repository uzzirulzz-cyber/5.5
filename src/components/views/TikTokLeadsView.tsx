import React, { useState, useEffect } from 'react';
import {
  Flame,
  Plus,
  Search,
  CheckCircle2,
  DollarSign,
  Phone,
  Mail,
  Calendar,
  X,
  ArrowRight,
  Download,
  Tag,
  Clock,
  Sparkles,
} from 'lucide-react';
import { TikTokLead } from '../../types.ts';
import { apiFetch } from '../../lib/api.ts';

export const TikTokLeadsView: React.FC = () => {
  const [leads, setLeads] = useState<TikTokLead[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');
  const [selectedLead, setSelectedLead] = useState<TikTokLead | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newNote, setNewNote] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // New Lead form
  const [newLeadForm, setNewLeadForm] = useState({
    name: '',
    email: '',
    phone: '',
    campaign: 'TikTok Viral Promo',
    source: 'TikTok Bio' as const,
    valueEstimate: 89.99,
  });

  const fetchLeads = async () => {
    try {
      setLoading(true);
      const data = await apiFetch<TikTokLead[]>('/api/leads');
      setLeads(data);
      if (selectedLead) {
        const updated = data.find(l => l.id === selectedLead.id);
        if (updated) setSelectedLead(updated);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleUpdateStatus = async (id: string, status: TikTokLead['status']) => {
    try {
      await apiFetch(`/api/leads/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      showToast(`Lead moved to ${status}`);
      fetchLeads();
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddNote = async () => {
    if (!selectedLead || !newNote.trim()) return;
    try {
      await apiFetch(`/api/leads/${selectedLead.id}/notes`, {
        method: 'POST',
        body: JSON.stringify({ text: newNote.trim(), author: 'Alexander Sterling' }),
      });
      setNewNote('');
      showToast('CRM note recorded');
      fetchLeads();
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/leads', {
        method: 'POST',
        body: JSON.stringify(newLeadForm),
      });
      setShowCreateModal(false);
      showToast('New TikTok lead ingested into pipeline');
      fetchLeads();
    } catch (e) {
      console.error(e);
    }
  };

  const columns: { id: TikTokLead['status']; label: string; color: string }[] = [
    { id: 'new', label: 'New Inquiries', color: 'border-indigo-500' },
    { id: 'contacted', label: 'Contacted', color: 'border-amber-500' },
    { id: 'qualified', label: 'Qualified Interest', color: 'border-purple-500' },
    { id: 'converted', label: 'Converted / Paid', color: 'border-emerald-500' },
    { id: 'lost', label: 'Lost / Closed', color: 'border-slate-600' },
  ];

  const filteredLeads = leads.filter(
    l =>
      l.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.phone.toLowerCase().includes(searchQuery.toLowerCase())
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
          <h2 className="text-xl font-bold text-white tracking-tight">TikTok Leads CRM Pipeline</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Capture, nurture, qualify, and convert viral traffic from TikTok bio links and livestream campaigns.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setViewMode(viewMode === 'kanban' ? 'list' : 'kanban')}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800"
          >
            {viewMode === 'kanban' ? 'Table View' : 'Kanban Board'}
          </button>

          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-indigo-500 transition-colors shadow-md shadow-indigo-600/20"
          >
            <Plus className="h-4 w-4" />
            <span>Add Lead</span>
          </button>
        </div>
      </div>

      {/* Kanban Board View */}
      {viewMode === 'kanban' && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {columns.map(col => {
            const colLeads = filteredLeads.filter(l => l.status === col.id);
            return (
              <div
                key={col.id}
                className="rounded-xl border border-slate-800 bg-slate-900/70 p-3 flex flex-col space-y-3 min-h-[500px]"
              >
                <div className={`border-t-2 ${col.color} pt-2 flex items-center justify-between`}>
                  <span className="text-xs font-bold text-white">{col.label}</span>
                  <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-300">
                    {colLeads.length}
                  </span>
                </div>

                <div className="space-y-2 flex-1 overflow-y-auto max-h-[550px] pr-0.5">
                  {colLeads.map(lead => (
                    <div
                      key={lead.id}
                      onClick={() => setSelectedLead(lead)}
                      className="rounded-lg border border-slate-800 bg-slate-950/80 p-3 space-y-2 hover:border-slate-700 cursor-pointer transition-all shadow-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-white line-clamp-1">{lead.name}</span>
                        <span className="font-mono text-[11px] font-bold text-emerald-400">
                          ${lead.valueEstimate}
                        </span>
                      </div>

                      <div className="space-y-0.5 text-[10px] text-slate-400">
                        <div className="truncate">{lead.email}</div>
                        <div>{lead.phone}</div>
                      </div>

                      <div className="flex items-center justify-between pt-1 border-t border-slate-800/80 text-[10px]">
                        <span className="rounded bg-slate-900 px-1.5 py-0.5 text-indigo-300 font-medium">
                          {lead.source}
                        </span>
                        <span className="text-slate-500">
                          {new Date(lead.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* List View */}
      {viewMode === 'list' && (
        <div className="rounded-xl border border-slate-800 bg-slate-900/90 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-400">
                  <th className="py-3 px-4 font-semibold">Lead Name</th>
                  <th className="py-3 px-4 font-semibold">Contact Info</th>
                  <th className="py-3 px-4 font-semibold">Source Campaign</th>
                  <th className="py-3 px-4 font-semibold text-right">Estimated Value</th>
                  <th className="py-3 px-4 font-semibold text-center">Pipeline Stage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-200">
                {filteredLeads.map(l => (
                  <tr
                    key={l.id}
                    onClick={() => setSelectedLead(l)}
                    className="hover:bg-slate-800/40 cursor-pointer"
                  >
                    <td className="py-3 px-4 font-semibold text-white">{l.name}</td>
                    <td className="py-3 px-4">
                      <div>{l.email}</div>
                      <div className="text-[10px] text-slate-400">{l.phone}</div>
                    </td>
                    <td className="py-3 px-4 text-slate-300">{l.source}</td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-emerald-400">
                      ${l.valueEstimate.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[10px] font-bold uppercase text-indigo-300">
                        {l.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Selected Lead Drawer */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-slate-900 border-l border-slate-700 h-full overflow-y-auto p-6 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-base font-bold text-white">{selectedLead.name}</h3>
                <span className="text-xs text-indigo-400">{selectedLead.source}</span>
              </div>
              <button
                onClick={() => setSelectedLead(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Stage Selector */}
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2 text-xs">
              <span className="font-bold text-slate-400 uppercase tracking-wider">Pipeline Stage</span>
              <div className="grid grid-cols-3 gap-2 pt-1">
                {(['new', 'contacted', 'qualified', 'converted', 'lost'] as const).map(st => (
                  <button
                    key={st}
                    onClick={() => handleUpdateStatus(selectedLead.id, st)}
                    className={`rounded-lg py-1.5 font-bold uppercase text-[10px] transition-colors ${
                      selectedLead.status === st
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-900 text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {/* Contact Details */}
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2 text-xs">
              <span className="font-bold text-slate-400 uppercase tracking-wider">Contact Coordinates</span>
              <div className="space-y-1.5 text-slate-300 pt-1">
                <div className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-slate-500" />
                  <span>{selectedLead.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-slate-500" />
                  <span>{selectedLead.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <DollarSign className="h-3.5 w-3.5 text-slate-500" />
                  <span>Estimated Deal Value: ${selectedLead.valueEstimate.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* CRM Notes Log */}
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3 text-xs">
              <span className="font-bold text-slate-400 uppercase tracking-wider">Follow-up Notes</span>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {selectedLead.notes?.map(n => (
                  <div key={n.id} className="rounded bg-slate-900 p-2.5 text-slate-300 border border-slate-800">
                    <p>{n.text}</p>
                    <span className="text-[9px] text-slate-500 mt-1 block">
                      {n.author} • {new Date(n.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  placeholder="Record customer follow-up notes..."
                  value={newNote}
                  onChange={e => setNewNote(e.target.value)}
                  className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-white"
                />
                <button
                  onClick={handleAddNote}
                  className="rounded-lg bg-indigo-600 px-3 py-1.5 font-bold text-white"
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Lead Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <form
            onSubmit={handleCreateLead}
            className="w-full max-w-md rounded-xl border border-slate-700 bg-slate-900 p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white">Add TikTok Inbound Lead</h3>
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
                <label className="block font-semibold text-slate-300 mb-1">Lead Full Name</label>
                <input
                  required
                  type="text"
                  value={newLeadForm.name}
                  onChange={e => setNewLeadForm({ ...newLeadForm, name: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Email</label>
                <input
                  required
                  type="email"
                  value={newLeadForm.email}
                  onChange={e => setNewLeadForm({ ...newLeadForm, email: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Phone / WhatsApp</label>
                <input
                  type="text"
                  value={newLeadForm.phone}
                  onChange={e => setNewLeadForm({ ...newLeadForm, phone: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Origin Channel</label>
                <select
                  value={newLeadForm.source}
                  onChange={e => setNewLeadForm({ ...newLeadForm, source: e.target.value as any })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                >
                  <option value="TikTok Ads">TikTok Paid Ads</option>
                  <option value="TikTok Bio">TikTok Profile Bio</option>
                  <option value="TikTok Live">TikTok Live Stream</option>
                  <option value="Organic Video">Organic Video Comment</option>
                </select>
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
                Ingest Lead
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
