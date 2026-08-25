import React, { useState, useEffect } from 'react';
import {
  KeyRound,
  Upload,
  Search,
  Filter,
  Eye,
  EyeOff,
  Trash2,
  RotateCcw,
  CheckCircle2,
  ShieldCheck,
  Download,
  AlertTriangle,
  Plus,
  X,
  FileSpreadsheet,
} from 'lucide-react';
import { LicenseKey } from '../../types.ts';
import { apiFetch } from '../../lib/api.ts';

export const LicenseVaultView: React.FC = () => {
  const [licenses, setLicenses] = useState<LicenseKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [revealedKeys, setRevealedKeys] = useState<Record<string, string>>({});
  const [showBatchModal, setShowBatchModal] = useState(false);
  const [batchText, setBatchText] = useState('');
  const [batchProductId, setBatchProductId] = useState('prod_iptv_4k');
  const [batchVariantId, setBatchVariantId] = useState('var_1y');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const fetchLicenses = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (searchQuery.trim()) params.append('search', searchQuery.trim());

      const data = await apiFetch<LicenseKey[]>(`/api/licenses?${params.toString()}`);
      setLicenses(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLicenses();
  }, [statusFilter, searchQuery]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleRevealKey = async (id: string) => {
    if (revealedKeys[id]) {
      const next = { ...revealedKeys };
      delete next[id];
      setRevealedKeys(next);
      return;
    }

    try {
      const res = await apiFetch<{ key: string }>(`/api/licenses/${id}/reveal`, { method: 'POST' });
      setRevealedKeys({ ...revealedKeys, [id]: res.key });
      showToast('Key revealed securely. Action logged in audit trail.');
    } catch (e) {
      console.error(e);
    }
  };

  const handleRevoke = async (id: string) => {
    if (!window.confirm('Are you sure you want to revoke this digital license key?')) return;
    try {
      await apiFetch(`/api/licenses/${id}/revoke`, { method: 'PATCH' });
      showToast('License key revoked and invalidated.');
      fetchLicenses();
    } catch (e) {
      console.error(e);
    }
  };

  const handleBatchUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    const lines = batchText
      .split('\n')
      .map(l => l.trim())
      .filter(Boolean);

    if (lines.length === 0) return;

    try {
      await apiFetch('/api/licenses/batch', {
        method: 'POST',
        body: JSON.stringify({
          productId: batchProductId,
          productTitle: 'PlayBeat IPTV Ultimate 4K',
          variantId: batchVariantId,
          variantName: '1 Year Plan',
          keys: lines,
        }),
      });
      setShowBatchModal(false);
      setBatchText('');
      showToast(`Successfully uploaded and securely encrypted ${lines.length} license keys!`);
      fetchLicenses();
    } catch (e) {
      console.error(e);
    }
  };

  const handleExportCSV = () => {
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      ['ID,Product,Variant,Status,OrderNumber,DeliveredAt']
        .concat(
          licenses.map(
            l =>
              `${l.id},"${l.productTitle}","${l.variantName}",${l.status},${l.orderNumber || ''},${l.deliveredAt || ''}`
          )
        )
        .join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `playbeat_licenses_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Exported licenses CSV report');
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
          <h2 className="text-xl font-bold text-white tracking-tight">Digital License Key Vault</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Encrypted activation codes, stock pools, auto-assignment queue, and key lifecycle security.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800 transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={() => setShowBatchModal(true)}
            className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-indigo-500 transition-colors shadow-md shadow-indigo-600/20"
          >
            <Upload className="h-4 w-4" />
            <span>Batch Upload Keys</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
          {['all', 'unused', 'assigned', 'delivered', 'revoked', 'expired'].map(st => (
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
            placeholder="Search keys, product, order #..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-slate-800 bg-slate-950 py-1.5 pl-8 pr-3 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Licenses Table */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/90 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-400">
                <th className="py-3 px-4 font-semibold">Product & Plan</th>
                <th className="py-3 px-4 font-semibold">License Activation Key</th>
                <th className="py-3 px-4 font-semibold text-center">Status</th>
                <th className="py-3 px-4 font-semibold">Order / Customer</th>
                <th className="py-3 px-4 font-semibold">Delivered Date</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-200">
              {licenses.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500">
                    No activation keys found. Upload a batch to populate the vault.
                  </td>
                </tr>
              ) : (
                licenses.map(lic => {
                  const isRevealed = Boolean(revealedKeys[lic.id]);
                  return (
                    <tr key={lic.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-white">{lic.productTitle}</div>
                        <div className="text-[11px] text-slate-400">{lic.variantName}</div>
                      </td>

                      <td className="py-3 px-4 font-mono">
                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded px-2 py-1 text-xs font-semibold ${
                              isRevealed
                                ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-500/40'
                                : 'bg-slate-950 text-slate-300 border border-slate-800'
                            }`}
                          >
                            {isRevealed ? revealedKeys[lic.id] : lic.keyMasked}
                          </span>
                          <button
                            onClick={() => handleRevealKey(lic.id)}
                            className="text-slate-400 hover:text-white p-1"
                            title={isRevealed ? 'Hide Raw Key' : 'Reveal Raw Key'}
                          >
                            {isRevealed ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                          </button>
                        </div>
                      </td>

                      <td className="py-3 px-4 text-center">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                            lic.status === 'unused'
                              ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                              : lic.status === 'delivered'
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : lic.status === 'assigned'
                              ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                              : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                          }`}
                        >
                          {lic.status}
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        {lic.orderNumber ? (
                          <div>
                            <span className="font-mono text-indigo-400 font-semibold">{lic.orderNumber}</span>
                            <div className="text-[10px] text-slate-400">{lic.customerEmail}</div>
                          </div>
                        ) : (
                          <span className="text-slate-500 italic">Unassigned Pool</span>
                        )}
                      </td>

                      <td className="py-3 px-4 text-slate-400">
                        {lic.deliveredAt ? new Date(lic.deliveredAt).toLocaleDateString() : '—'}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => handleRevoke(lic.id)}
                          disabled={lic.status === 'revoked'}
                          className="rounded p-1.5 text-slate-400 hover:text-rose-400 disabled:opacity-30"
                          title="Revoke License Key"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Batch Upload Modal */}
      {showBatchModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <form
            onSubmit={handleBatchUpload}
            className="w-full max-w-lg rounded-xl border border-slate-700 bg-slate-900 p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white">Batch Upload License Keys</h3>
              <button
                type="button"
                onClick={() => setShowBatchModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Target Product</label>
                <select
                  value={batchProductId}
                  onChange={e => setBatchProductId(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                >
                  <option value="prod_iptv_4k">PlayBeat IPTV Ultimate 4K</option>
                  <option value="prod_music_pass">PlayBeat Hi-Res Music Vault</option>
                  <option value="prod_sports_pro">PlayBeat Sports Pass Pro</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Duration Variant</label>
                <select
                  value={batchVariantId}
                  onChange={e => setBatchVariantId(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                >
                  <option value="var_1m">1 Month Plan</option>
                  <option value="var_3m">3 Months Plan</option>
                  <option value="var_6m">6 Months Plan</option>
                  <option value="var_1y">1 Year Plan</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">
                  License Keys (One key per line)
                </label>
                <textarea
                  required
                  rows={6}
                  value={batchText}
                  onChange={e => setBatchText(e.target.value)}
                  placeholder={`PB-4K-9901-XXXX-YYYY\nPB-4K-9902-AAAA-BBBB\nPB-4K-9903-CCCC-DDDD`}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 font-mono text-xs text-white"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setShowBatchModal(false)}
                className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-indigo-500"
              >
                Ingest & Encrypt Keys
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
