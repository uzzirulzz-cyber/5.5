import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  Filter,
  CheckCircle2,
  DollarSign,
  ShoppingCart,
  Calendar,
  X,
  Plus,
  ShieldCheck,
  Tag,
  Wallet,
  Phone,
  Mail,
  UserCheck,
} from 'lucide-react';
import { Customer } from '../../types.ts';
import { apiFetch } from '../../lib/api.ts';

export const CustomersView: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [walletAdjustment, setWalletAdjustment] = useState(0);
  const [newNote, setNewNote] = useState('');
  const [newTag, setNewTag] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (searchQuery.trim()) params.append('search', searchQuery.trim());

      const data = await apiFetch<Customer[]>(`/api/customers?${params.toString()}`);
      setCustomers(data);
      if (selectedCustomer) {
        const updated = data.find(c => c.id === selectedCustomer.id);
        if (updated) setSelectedCustomer(updated);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [statusFilter, searchQuery]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleToggleStatus = async (id: string, status: Customer['status']) => {
    try {
      await apiFetch(`/api/customers/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      showToast(`Customer account set to ${status}`);
      fetchCustomers();
    } catch (e) {
      console.error(e);
    }
  };

  const handleAdjustWallet = async () => {
    if (!selectedCustomer || walletAdjustment === 0) return;
    try {
      await apiFetch(`/api/customers/${selectedCustomer.id}/wallet`, {
        method: 'POST',
        body: JSON.stringify({ amount: walletAdjustment }),
      });
      setWalletAdjustment(0);
      showToast('Wallet balance updated');
      fetchCustomers();
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddNote = async () => {
    if (!selectedCustomer || !newNote.trim()) return;
    try {
      await apiFetch(`/api/customers/${selectedCustomer.id}/notes`, {
        method: 'POST',
        body: JSON.stringify({ note: newNote }),
      });
      setNewNote('');
      showToast('Internal customer note added');
      fetchCustomers();
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddTag = async () => {
    if (!selectedCustomer || !newTag.trim()) return;
    try {
      await apiFetch(`/api/customers/${selectedCustomer.id}/tags`, {
        method: 'POST',
        body: JSON.stringify({ tag: newTag }),
      });
      setNewTag('');
      showToast('Customer tag attached');
      fetchCustomers();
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
          <h2 className="text-xl font-bold text-white tracking-tight">Customer Accounts & Directory</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Subscriber profiles, wallet balances, lifetime spending value, security flags, and order history.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
          {['all', 'active', 'disabled', 'unverified'].map(st => (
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
            placeholder="Search name, email, phone, tag..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-slate-800 bg-slate-950 py-1.5 pl-8 pr-3 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Customers Table */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/90 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-400">
                <th className="py-3 px-4 font-semibold">Customer</th>
                <th className="py-3 px-4 font-semibold">Contact & Country</th>
                <th className="py-3 px-4 font-semibold text-right">Lifetime Spent</th>
                <th className="py-3 px-4 font-semibold text-right">Wallet Balance</th>
                <th className="py-3 px-4 font-semibold text-center">Orders</th>
                <th className="py-3 px-4 font-semibold">Tags & Badges</th>
                <th className="py-3 px-4 font-semibold text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-200">
              {customers.map(cust => (
                <tr
                  key={cust.id}
                  onClick={() => setSelectedCustomer(cust)}
                  className="hover:bg-slate-800/40 transition-colors cursor-pointer"
                >
                  <td className="py-3 px-4">
                    <div className="font-semibold text-white">{cust.name}</div>
                    <div className="text-[11px] text-slate-400">{cust.email}</div>
                  </td>

                  <td className="py-3 px-4">
                    <div className="text-slate-300">{cust.phone || 'No Phone'}</div>
                    <div className="text-[10px] text-slate-500">{cust.country}</div>
                  </td>

                  <td className="py-3 px-4 text-right font-mono font-bold text-emerald-400">
                    ${cust.totalSpent.toFixed(2)}
                  </td>

                  <td className="py-3 px-4 text-right font-mono font-bold text-indigo-300">
                    ${cust.walletBalance.toFixed(2)}
                  </td>

                  <td className="py-3 px-4 text-center font-mono font-semibold text-white">
                    {cust.ordersCount}
                  </td>

                  <td className="py-3 px-4">
                    <div className="flex flex-wrap gap-1">
                      {cust.tags.map((t, idx) => (
                        <span
                          key={idx}
                          className="rounded bg-slate-950 px-2 py-0.5 text-[9px] font-bold text-slate-300 border border-slate-800"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </td>

                  <td className="py-3 px-4 text-center" onClick={e => e.stopPropagation()}>
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                        cust.status === 'active'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : cust.status === 'disabled'
                          ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                          : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                      }`}
                    >
                      {cust.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Detail Drawer */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-slate-900 border-l border-slate-700 h-full overflow-y-auto p-6 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-base font-bold text-white">{selectedCustomer.name}</h3>
                <span className="text-xs text-slate-400">{selectedCustomer.email}</span>
              </div>
              <button
                onClick={() => setSelectedCustomer(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Account Status Switcher */}
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2 text-xs">
              <span className="font-bold text-slate-400 uppercase tracking-wider">Account State</span>
              <div className="grid grid-cols-3 gap-2 pt-1">
                {(['active', 'disabled', 'unverified'] as const).map(st => (
                  <button
                    key={st}
                    onClick={() => handleToggleStatus(selectedCustomer.id, st)}
                    className={`rounded-lg py-1.5 font-bold uppercase text-[10px] transition-colors ${
                      selectedCustomer.status === st
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-900 text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {/* Wallet Credit Adjuster */}
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-400 uppercase tracking-wider">Customer Store Wallet</span>
                <span className="font-mono font-bold text-sm text-emerald-400">
                  ${selectedCustomer.walletBalance.toFixed(2)}
                </span>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="number"
                  step="1"
                  placeholder="+/- amount"
                  value={walletAdjustment || ''}
                  onChange={e => setWalletAdjustment(parseFloat(e.target.value) || 0)}
                  className="flex-1 rounded-lg border border-slate-700 bg-slate-900 p-2 text-white font-mono"
                />
                <button
                  onClick={handleAdjustWallet}
                  disabled={walletAdjustment === 0}
                  className="rounded-lg bg-indigo-600 px-4 py-2 font-bold text-white disabled:opacity-30 hover:bg-indigo-500"
                >
                  Adjust Balance
                </button>
              </div>
            </div>

            {/* Tags Manager */}
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3 text-xs">
              <span className="font-bold text-slate-400 uppercase tracking-wider">Customer Tags</span>
              <div className="flex flex-wrap gap-1.5">
                {selectedCustomer.tags.map((t, idx) => (
                  <span key={idx} className="rounded bg-slate-800 px-2 py-0.5 font-medium text-slate-300">
                    #{t}
                  </span>
                ))}
              </div>
              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  placeholder="Add custom tag (e.g. VIP, Wholesaler)..."
                  value={newTag}
                  onChange={e => setNewTag(e.target.value)}
                  className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-white"
                />
                <button
                  onClick={handleAddTag}
                  className="rounded-lg bg-indigo-600 px-3 py-1.5 font-bold text-white"
                >
                  Add Tag
                </button>
              </div>
            </div>

            {/* Internal Notes */}
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3 text-xs">
              <span className="font-bold text-slate-400 uppercase tracking-wider">CRM Notes & Log</span>
              <div className="space-y-1.5 max-h-40 overflow-y-auto">
                {selectedCustomer.notes?.map((n, idx) => (
                  <div key={idx} className="rounded bg-slate-900 p-2 text-slate-300 border border-slate-800">
                    {n}
                  </div>
                ))}
              </div>
              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  placeholder="Record customer note or interaction..."
                  value={newNote}
                  onChange={e => setNewNote(e.target.value)}
                  className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-white"
                />
                <button
                  onClick={handleAddNote}
                  className="rounded-lg bg-indigo-600 px-3 py-1.5 font-bold text-white"
                >
                  Save Note
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
