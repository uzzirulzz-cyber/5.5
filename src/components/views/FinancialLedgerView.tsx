import React, { useState, useEffect } from 'react';
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Plus,
  Search,
  Filter,
  Download,
  CheckCircle2,
  AlertCircle,
  FileSpreadsheet,
  X,
  CreditCard,
  PieChart,
} from 'lucide-react';
import { LedgerEntry } from '../../types.ts';
import { apiFetch } from '../../lib/api.ts';

export const FinancialLedgerView: React.FC = () => {
  const [entries, setEntries] = useState<LedgerEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // New Ledger Form
  const [form, setForm] = useState({
    type: 'credit' as 'credit' | 'debit',
    category: 'Subscription Revenue',
    amount: 100,
    currency: 'USD',
    description: '',
    referenceId: `REF-${Date.now().toString().slice(-6)}`,
  });

  const fetchLedger = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (typeFilter !== 'all') params.append('type', typeFilter);
      if (searchQuery.trim()) params.append('search', searchQuery.trim());

      const data = await apiFetch<any>(`/api/ledger?${params.toString()}`);
      const list = Array.isArray(data) ? data : (data?.entries || []);
      setEntries(list);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLedger();
  }, [typeFilter, searchQuery]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleCreateEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/ledger', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setShowModal(false);
      showToast('Accounting ledger entry recorded');
      fetchLedger();
    } catch (e) {
      console.error(e);
    }
  };

  const safeEntries = Array.isArray(entries) ? entries : [];

  const totalCredits = safeEntries
    .filter(e => e.type === 'credit')
    .reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);

  const totalDebits = safeEntries
    .filter(e => e.type === 'debit' || e.type === 'fee' || e.type === 'refund' || e.type === 'withdrawal')
    .reduce((acc, curr) => acc + Math.abs(Number(curr.amount) || 0), 0);

  const netBalance = totalCredits - totalDebits;

  const handleExportCSV = () => {
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      ['Date,Reference,Type,Category,Description,Amount,RunningBalance']
        .concat(
          safeEntries.map(
            e =>
              `"${e.timestamp || ''}","${e.referenceId || e.transactionId || ''}",${e.type},"${e.category || ''}","${(e.description || '').replace(/"/g, '""')}",${e.amount || 0},${e.runningBalance ?? 0}`
          )
        )
        .join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `financial_ledger_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Exported Financial Ledger CSV');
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
          <h2 className="text-xl font-bold text-white tracking-tight">Double-Entry Financial Ledger</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Audit trail of all incoming gross sales, gateway processing fees, server node expenses, and profit disbursements.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export Ledger CSV</span>
          </button>

          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-indigo-500 transition-colors shadow-md shadow-indigo-600/20"
          >
            <Plus className="h-4 w-4" />
            <span>Post Ledger Entry</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-4 space-y-1">
          <span className="text-xs text-slate-400 font-medium">Total Credit Inflow</span>
          <div className="flex items-center justify-between">
            <span className="text-xl font-bold font-mono text-emerald-400">
              +${totalCredits.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </span>
            <div className="rounded-lg bg-emerald-500/10 p-2 text-emerald-400">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-4 space-y-1">
          <span className="text-xs text-slate-400 font-medium">Total Debit Outflow / Fees</span>
          <div className="flex items-center justify-between">
            <span className="text-xl font-bold font-mono text-rose-400">
              -${totalDebits.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </span>
            <div className="rounded-lg bg-rose-500/10 p-2 text-rose-400">
              <TrendingDown className="h-5 w-5" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-indigo-500/30 bg-indigo-950/20 p-4 space-y-1">
          <span className="text-xs text-indigo-300 font-medium">Net Realized Treasury Balance</span>
          <div className="flex items-center justify-between">
            <span className="text-xl font-bold font-mono text-white">
              ${netBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </span>
            <div className="rounded-lg bg-indigo-500/10 p-2 text-indigo-400">
              <DollarSign className="h-5 w-5" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1">
          {['all', 'credit', 'debit'].map(st => (
            <button
              key={st}
              onClick={() => setTypeFilter(st)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold uppercase transition-colors ${
                typeFilter === st
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200'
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
            placeholder="Search description, reference #..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-slate-800 bg-slate-950 py-1.5 pl-8 pr-3 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Ledger Table */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/90 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-400">
                <th className="py-3 px-4 font-semibold">Date & Time</th>
                <th className="py-3 px-4 font-semibold">Reference</th>
                <th className="py-3 px-4 font-semibold">Category</th>
                <th className="py-3 px-4 font-semibold">Transaction Description</th>
                <th className="py-3 px-4 font-semibold text-right">Amount</th>
                <th className="py-3 px-4 font-semibold text-right">Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-200">
              {safeEntries.map(e => (
                <tr key={e.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-4 text-slate-400">
                    {e.timestamp ? new Date(e.timestamp).toLocaleDateString() : '—'}{' '}
                    <span className="text-[10px] text-slate-500">
                      {e.timestamp ? new Date(e.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                    </span>
                  </td>

                  <td className="py-3 px-4 font-mono font-semibold text-indigo-400">
                    {e.referenceId || e.transactionId}
                  </td>

                  <td className="py-3 px-4">
                    <span className="rounded bg-slate-950 px-2 py-0.5 text-[10px] font-bold text-slate-300 border border-slate-800">
                      {e.category}
                    </span>
                  </td>

                  <td className="py-3 px-4 text-white font-medium">{e.description}</td>

                  <td className="py-3 px-4 text-right font-mono font-bold">
                    <span className={e.type === 'credit' ? 'text-emerald-400' : 'text-rose-400'}>
                      {e.type === 'credit' ? '+' : '-'}${Math.abs(Number(e.amount) || 0).toFixed(2)}
                    </span>
                  </td>

                  <td className="py-3 px-4 text-right font-mono text-slate-400 font-semibold">
                    ${Number(e.runningBalance ?? 0).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Manual Entry Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <form
            onSubmit={handleCreateEntry}
            className="w-full max-w-md rounded-xl border border-slate-700 bg-slate-900 p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white">Post Financial Ledger Entry</h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Entry Type</label>
                  <select
                    value={form.type}
                    onChange={e => setForm({ ...form, type: e.target.value as any })}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                  >
                    <option value="credit">Credit (Inflow / Revenue)</option>
                    <option value="debit">Debit (Expense / Fee)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Amount ($)</label>
                  <input
                    required
                    type="number"
                    step="0.01"
                    value={form.amount}
                    onChange={e => setForm({ ...form, amount: parseFloat(e.target.value) || 0 })}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Accounting Category</label>
                <select
                  value={form.category}
                  onChange={e => setForm({ ...form, category: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                >
                  <option value="Subscription Revenue">Subscription Revenue</option>
                  <option value="License Sale">License Sale</option>
                  <option value="Payment Gateway Fee">Payment Gateway Fee</option>
                  <option value="IPTV Infrastructure Node">IPTV Infrastructure Node</option>
                  <option value="Affiliate Commission">Affiliate Commission</option>
                  <option value="Customer Refund">Customer Refund</option>
                  <option value="Manual Adjustment">Manual Adjustment</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Description / Memo</label>
                <input
                  required
                  type="text"
                  value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  placeholder="e.g. AWS Edge Node Server Renewal"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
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
                Post to Ledger
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
