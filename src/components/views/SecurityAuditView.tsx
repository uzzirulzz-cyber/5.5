import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  Search,
  Filter,
  Download,
  CheckCircle2,
  AlertTriangle,
  Ban,
  Plus,
  Trash2,
  Lock,
  Globe,
  Radio,
  X,
  FileSpreadsheet,
} from 'lucide-react';
import { AuditLog, IpRule } from '../../types.ts';
import { apiFetch } from '../../lib/api.ts';

export const SecurityAuditView: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [ipRules, setIpRules] = useState<IpRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [actionFilter, setActionFilter] = useState('all');
  const [showAddIpModal, setShowAddIpModal] = useState(false);
  const [newIpForm, setNewIpForm] = useState({ ip: '', type: 'blacklist' as 'blacklist' | 'whitelist', reason: '' });
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const fetchSecurityData = async () => {
    try {
      setLoading(true);
      const [logsData, ipData] = await Promise.all([
        apiFetch<AuditLog[]>('/api/security/audit-logs'),
        apiFetch<IpRule[]>('/api/security/ip-rules'),
      ]);
      setLogs(logsData);
      setIpRules(ipData);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSecurityData();
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleAddIpRule = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/security/ip-rules', {
        method: 'POST',
        body: JSON.stringify(newIpForm),
      });
      setShowAddIpModal(false);
      setNewIpForm({ ip: '', type: 'blacklist', reason: '' });
      showToast(`IP rule enforced for ${newIpForm.ip}`);
      fetchSecurityData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteIpRule = async (id: string) => {
    try {
      await apiFetch(`/api/security/ip-rules/${id}`, { method: 'DELETE' });
      showToast('IP rule revoked');
      fetchSecurityData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleExportCSV = () => {
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      ['Timestamp,Actor,Role,Action,Resource,IP,Status']
        .concat(
          logs.map(
            l =>
              `"${l.timestamp}","${l.actorName}","${l.actorRole}","${l.action}","${l.resource}","${l.ipAddress}","${l.status}"`
          )
        )
        .join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `security_audit_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Exported Security Audit Trail');
  };

  const filteredLogs = logs.filter(
    l =>
      (actionFilter === 'all' || l.action.toLowerCase().includes(actionFilter.toLowerCase())) &&
      (l.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
        l.actorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        l.ipAddress.includes(searchQuery))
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
          <h2 className="text-xl font-bold text-white tracking-tight">Security Hardening & Audit Trail</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Immutable SOC2 compliant admin activity logging, session tracing, and firewall IP protection rules.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export Audit Log</span>
          </button>

          <button
            onClick={() => setShowAddIpModal(true)}
            className="flex items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-rose-500 transition-colors shadow-md shadow-rose-600/20"
          >
            <Ban className="h-4 w-4" />
            <span>Block / Whitelist IP</span>
          </button>
        </div>
      </div>

      {/* Security Status Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-4 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-400">2FA Enforcement</span>
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
          </div>
          <span className="text-sm font-bold text-white block">Strict Mandatory</span>
          <span className="text-[10px] text-slate-400">All Super Admins & Staff</span>
        </div>

        <div className="rounded-xl border border-indigo-500/30 bg-indigo-950/20 p-4 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-indigo-400">Cloudflare WAF</span>
            <Globe className="h-4 w-4 text-indigo-400" />
          </div>
          <span className="text-sm font-bold text-white block">Under Attack Mode: Auto</span>
          <span className="text-[10px] text-slate-400">DDoS Rate Limiting 100/s</span>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-300">Active IP Rules</span>
            <Ban className="h-4 w-4 text-rose-400" />
          </div>
          <span className="text-sm font-bold text-white block">{ipRules.length} Active Rules</span>
          <span className="text-[10px] text-slate-400">Firewall Perimeter</span>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-300">AES-256 Vault</span>
            <Lock className="h-4 w-4 text-emerald-400" />
          </div>
          <span className="text-sm font-bold text-white block">Key Ring Encrypted</span>
          <span className="text-[10px] text-slate-400">Hardware Security Module</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* IP Rules Table (4 cols) */}
        <div className="lg:col-span-4 rounded-xl border border-slate-800 bg-slate-900/90 p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <h3 className="text-xs font-bold text-white">Firewall IP Rules</h3>
            <span className="text-[10px] text-slate-400 font-mono">{ipRules.length} Defined</span>
          </div>

          <div className="space-y-2 max-h-[500px] overflow-y-auto">
            {ipRules.map(rule => (
              <div
                key={rule.id}
                className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950 border border-slate-800/80 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-white">{rule.ip}</span>
                    <span
                      className={`rounded px-1.5 py-0.2 text-[9px] font-bold uppercase ${
                        rule.type === 'blacklist' ? 'bg-rose-500/20 text-rose-400' : 'bg-emerald-500/20 text-emerald-400'
                      }`}
                    >
                      {rule.type}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">{rule.reason}</div>
                </div>

                <button
                  onClick={() => handleDeleteIpRule(rule.id)}
                  className="p-1 text-slate-500 hover:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Audit Log Stream (8 cols) */}
        <div className="lg:col-span-8 rounded-xl border border-slate-800 bg-slate-900/90 p-5 space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-white">Immutable Event Trail</h3>
              <Radio className="h-3 w-3 text-emerald-400 animate-pulse" />
            </div>

            <div className="relative max-w-xs">
              <Search className="absolute left-3 top-2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search actor, action, IP..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full rounded-lg border border-slate-800 bg-slate-950 py-1 pl-8 pr-3 text-xs text-white placeholder-slate-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="overflow-x-auto max-h-[500px]">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-2.5">Time</th>
                  <th className="py-2.5">Staff Actor</th>
                  <th className="py-2.5">Action</th>
                  <th className="py-2.5">Target Resource</th>
                  <th className="py-2.5">Origin IP</th>
                  <th className="py-2.5 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-200">
                {filteredLogs.map(log => (
                  <tr key={log.id} className="hover:bg-slate-800/40">
                    <td className="py-2.5 text-[10px] text-slate-400 font-mono">
                      {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </td>

                    <td className="py-2.5">
                      <div className="font-semibold text-white">{log.actorName}</div>
                      <div className="text-[10px] text-indigo-400 uppercase font-mono">{log.actorRole}</div>
                    </td>

                    <td className="py-2.5 font-mono text-slate-300 font-semibold">{log.action}</td>

                    <td className="py-2.5 text-slate-400 truncate max-w-[140px]">{log.resource}</td>

                    <td className="py-2.5 font-mono text-[11px] text-slate-400">{log.ipAddress}</td>

                    <td className="py-2.5 text-center">
                      <span
                        className={`rounded px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                          log.status === 'success' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                        }`}
                      >
                        {log.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add IP Modal */}
      {showAddIpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <form
            onSubmit={handleAddIpRule}
            className="w-full max-w-md rounded-xl border border-slate-700 bg-slate-900 p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white">Create Firewall IP Rule</h3>
              <button
                type="button"
                onClick={() => setShowAddIpModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Rule Policy</label>
                <select
                  value={newIpForm.type}
                  onChange={e => setNewIpForm({ ...newIpForm, type: e.target.value as any })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                >
                  <option value="blacklist">Blacklist (Drop All Traffic)</option>
                  <option value="whitelist">Whitelist (Bypass Rate Limits)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">IP Address / CIDR Subnet</label>
                <input
                  required
                  type="text"
                  value={newIpForm.ip}
                  onChange={e => setNewIpForm({ ...newIpForm, ip: e.target.value })}
                  placeholder="e.g. 192.168.1.1 or 10.0.0.0/24"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Security Reason</label>
                <input
                  required
                  type="text"
                  value={newIpForm.reason}
                  onChange={e => setNewIpForm({ ...newIpForm, reason: e.target.value })}
                  placeholder="e.g. Brute-force botnet attempt on auth endpoint"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setShowAddIpModal(false)}
                className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-rose-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-rose-500"
              >
                Apply Firewall Rule
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
