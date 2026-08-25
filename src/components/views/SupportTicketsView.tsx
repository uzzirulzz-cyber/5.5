import React, { useState, useEffect } from 'react';
import {
  LifeBuoy,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Send,
  Lock,
  User,
  Plus,
  X,
  MessageSquare,
  Shield,
} from 'lucide-react';
import { SupportTicket, TicketMessage } from '../../types.ts';
import { apiFetch } from '../../lib/api.ts';

export const SupportTicketsView: React.FC = () => {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [replyText, setReplyText] = useState('');
  const [internalNoteText, setInternalNoteText] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // New ticket form
  const [newTicketForm, setNewTicketForm] = useState({
    customerName: '',
    customerEmail: '',
    subject: '',
    department: 'Technical / IPTV' as const,
    priority: 'high' as const,
    message: '',
  });

  const fetchTickets = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.append('status', statusFilter);

      const data = await apiFetch<SupportTicket[]>(`/api/tickets?${params.toString()}`);
      setTickets(data);
      if (selectedTicket) {
        const updated = data.find(t => t.id === selectedTicket.id);
        if (updated) setSelectedTicket(updated);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, [statusFilter]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleSendReply = async () => {
    if (!selectedTicket || !replyText.trim()) return;
    try {
      await apiFetch(`/api/tickets/${selectedTicket.id}/messages`, {
        method: 'POST',
        body: JSON.stringify({
          sender: 'admin',
          senderName: 'Alexander Sterling (Super Admin)',
          message: replyText.trim(),
        }),
      });
      setReplyText('');
      showToast('Support reply dispatched to customer email');
      fetchTickets();
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddInternalNote = async () => {
    if (!selectedTicket || !internalNoteText.trim()) return;
    try {
      await apiFetch(`/api/tickets/${selectedTicket.id}/internal-note`, {
        method: 'POST',
        body: JSON.stringify({
          text: internalNoteText.trim(),
          author: 'Alexander Sterling',
        }),
      });
      setInternalNoteText('');
      showToast('Private staff note saved');
      fetchTickets();
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdateStatus = async (status: SupportTicket['status']) => {
    if (!selectedTicket) return;
    try {
      await apiFetch(`/api/tickets/${selectedTicket.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      showToast(`Ticket status updated to ${status}`);
      fetchTickets();
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/tickets', {
        method: 'POST',
        body: JSON.stringify({
          customerId: `cust_${Date.now()}`,
          ...newTicketForm,
        }),
      });
      setShowCreateModal(false);
      showToast('New ticket created & SLA timer initialized');
      fetchTickets();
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
          <h2 className="text-xl font-bold text-white tracking-tight">Support Helpdesk & Tickets</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Omnichannel subscriber support, IPTV stream troubleshooting, key replacements, and SLA tracking.
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-indigo-500 transition-colors shadow-md shadow-indigo-600/20"
        >
          <Plus className="h-4 w-4" />
          <span>Open New Ticket</span>
        </button>
      </div>

      {/* Main Grid: Ticket Roster + Chat Conversation View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Ticket List (5 cols) */}
        <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-slate-900/90 p-4 space-y-3">
          <div className="flex items-center gap-1 overflow-x-auto pb-1 border-b border-slate-800">
            {['all', 'open', 'in_progress', 'resolved', 'closed'].map(st => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold uppercase transition-colors ${
                  statusFilter === st
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-950 text-slate-400 hover:text-slate-200'
                }`}
              >
                {st.replace('_', ' ')}
              </button>
            ))}
          </div>

          <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
            {tickets.map(t => {
              const isSelected = selectedTicket?.id === t.id;
              return (
                <div
                  key={t.id}
                  onClick={() => setSelectedTicket(t)}
                  className={`rounded-xl p-3.5 border transition-all cursor-pointer space-y-2 ${
                    isSelected
                      ? 'border-indigo-500 bg-indigo-950/30'
                      : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-mono font-bold text-indigo-400">{t.ticketNumber}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase ${
                        t.priority === 'urgent'
                          ? 'bg-rose-500/20 text-rose-400'
                          : t.priority === 'high'
                          ? 'bg-amber-500/20 text-amber-400'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {t.priority}
                    </span>
                  </div>

                  <h4 className="text-xs font-bold text-white line-clamp-1">{t.subject}</h4>

                  <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-800/80">
                    <span className="truncate max-w-[120px]">{t.customerName}</span>
                    <span className="font-semibold text-slate-300 uppercase">{t.department}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Active Ticket Conversation View (7 cols) */}
        <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-slate-900/90 p-5 flex flex-col justify-between min-h-[500px]">
          {selectedTicket ? (
            <>
              {/* Ticket Top Info */}
              <div className="border-b border-slate-800 pb-3 space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-bold text-indigo-400">
                        {selectedTicket.ticketNumber}
                      </span>
                      <h3 className="text-sm font-bold text-white">{selectedTicket.subject}</h3>
                    </div>
                    <p className="text-xs text-slate-400">
                      {selectedTicket.customerName} ({selectedTicket.customerEmail})
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {(['open', 'in_progress', 'resolved', 'closed'] as const).map(st => (
                      <button
                        key={st}
                        onClick={() => handleUpdateStatus(st)}
                        className={`rounded px-2 py-1 text-[10px] font-bold uppercase ${
                          selectedTicket.status === st
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-950 text-slate-400 hover:text-white'
                        }`}
                      >
                        {st.replace('_', ' ')}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Message Thread */}
              <div className="flex-1 overflow-y-auto py-4 space-y-3 max-h-96 pr-2">
                {selectedTicket.messages.map(msg => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${msg.sender === 'admin' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-xl p-3 text-xs space-y-1 ${
                        msg.sender === 'admin'
                          ? 'bg-indigo-600 text-white rounded-br-none'
                          : 'bg-slate-950 text-slate-200 border border-slate-800 rounded-bl-none'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-4 text-[10px] opacity-75 font-semibold">
                        <span>{msg.senderName}</span>
                        <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <p className="whitespace-pre-wrap">{msg.message}</p>
                    </div>
                  </div>
                ))}

                {/* Staff Private Notes */}
                {selectedTicket.internalNotes?.map(note => (
                  <div key={note.id} className="rounded-lg bg-amber-950/30 border border-amber-500/20 p-3 text-xs text-amber-200 space-y-1">
                    <div className="flex items-center gap-1 text-[10px] font-bold text-amber-400">
                      <Lock className="h-3 w-3" />
                      <span>Internal Private Staff Note • {note.author}</span>
                    </div>
                    <p>{note.text}</p>
                  </div>
                ))}
              </div>

              {/* Reply Box */}
              <div className="pt-3 border-t border-slate-800 space-y-2">
                <div className="flex gap-2">
                  <textarea
                    rows={2}
                    value={replyText}
                    onChange={e => setReplyText(e.target.value)}
                    placeholder="Type official customer reply..."
                    className="flex-1 rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                  />
                  <button
                    onClick={handleSendReply}
                    className="flex items-center justify-center rounded-lg bg-indigo-600 px-4 text-white hover:bg-indigo-500"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={internalNoteText}
                    onChange={e => setInternalNoteText(e.target.value)}
                    placeholder="Or add internal private note (invisible to customer)..."
                    className="flex-1 rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs text-amber-300 placeholder-slate-600 focus:outline-none"
                  />
                  <button
                    onClick={handleAddInternalNote}
                    className="rounded-lg bg-amber-600/30 border border-amber-500/30 px-3 py-1 text-xs font-bold text-amber-300 hover:bg-amber-600/50"
                  >
                    Save Note
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex h-full items-center justify-center text-slate-500 text-xs">
              Select a ticket from the left column to review messages and dispatch replies.
            </div>
          )}
        </div>
      </div>

      {/* Create Ticket Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <form
            onSubmit={handleCreateTicket}
            className="w-full max-w-lg rounded-xl border border-slate-700 bg-slate-900 p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white">Open Support Ticket</h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Customer Name</label>
                <input
                  required
                  type="text"
                  value={newTicketForm.customerName}
                  onChange={e => setNewTicketForm({ ...newTicketForm, customerName: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Customer Email</label>
                <input
                  required
                  type="email"
                  value={newTicketForm.customerEmail}
                  onChange={e => setNewTicketForm({ ...newTicketForm, customerEmail: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                />
              </div>

              <div className="col-span-2">
                <label className="block font-semibold text-slate-300 mb-1">Subject / Issue Summary</label>
                <input
                  required
                  type="text"
                  value={newTicketForm.subject}
                  onChange={e => setNewTicketForm({ ...newTicketForm, subject: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Department</label>
                <select
                  value={newTicketForm.department}
                  onChange={e => setNewTicketForm({ ...newTicketForm, department: e.target.value as any })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                >
                  <option value="Billing">Billing & Payments</option>
                  <option value="Technical / IPTV">Technical / IPTV</option>
                  <option value="License Issue">License Issue</option>
                  <option value="General">General Inquiries</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Priority</label>
                <select
                  value={newTicketForm.priority}
                  onChange={e => setNewTicketForm({ ...newTicketForm, priority: e.target.value as any })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent (1h SLA)</option>
                </select>
              </div>

              <div className="col-span-2">
                <label className="block font-semibold text-slate-300 mb-1">Opening Inquiry Details</label>
                <textarea
                  required
                  rows={3}
                  value={newTicketForm.message}
                  onChange={e => setNewTicketForm({ ...newTicketForm, message: e.target.value })}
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
                Create Support Ticket
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
