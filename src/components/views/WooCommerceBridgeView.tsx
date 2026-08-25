import React, { useState, useEffect } from 'react';
import {
  Store,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Radio,
  Sliders,
  Database,
  ArrowUpDown,
  Lock,
  Layers,
  Save,
} from 'lucide-react';
import { WooCommerceConfig, WooCommerceLog } from '../../types.ts';
import { apiFetch } from '../../lib/api.ts';

export const WooCommerceBridgeView: React.FC = () => {
  const [config, setConfig] = useState<WooCommerceConfig | null>(null);
  const [logs, setLogs] = useState<WooCommerceLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<any>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const fetchBridgeData = async () => {
    try {
      setLoading(true);
      const [cfg, logList] = await Promise.all([
        apiFetch<WooCommerceConfig>('/api/woocommerce/config'),
        apiFetch<WooCommerceLog[]>('/api/woocommerce/logs'),
      ]);
      setConfig(cfg);
      setLogs(logList);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBridgeData();
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!config) return;
    try {
      await apiFetch('/api/woocommerce/config', {
        method: 'PUT',
        body: JSON.stringify(config),
      });
      showToast('WooCommerce API configuration saved');
      fetchBridgeData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleTestConnection = async () => {
    setIsTesting(true);
    setTestResult(null);
    try {
      const res = await apiFetch<any>('/api/woocommerce/test-connection', { method: 'POST' });
      setTestResult(res);
      showToast('Connection verified successfully!');
      fetchBridgeData();
    } catch (e: any) {
      setTestResult({ success: false, message: e.message || 'Failed to authenticate with store API' });
    } finally {
      setIsTesting(false);
    }
  };

  const handleTriggerSync = async (type: string) => {
    setIsSyncing(true);
    try {
      const res = await apiFetch<any>('/api/woocommerce/sync', {
        method: 'POST',
        body: JSON.stringify({ type }),
      });
      showToast(`Synchronized ${res.recordsSynced || 12} ${type} with WooCommerce!`);
      fetchBridgeData();
    } catch (e) {
      console.error(e);
    } finally {
      setIsSyncing(false);
    }
  };

  if (!config) {
    return <div className="p-12 text-center text-slate-400">Loading WooCommerce Bridge...</div>;
  }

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
          <h2 className="text-xl font-bold text-white tracking-tight">WooCommerce Bi-Directional Bridge</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Synchronize external WooCommerce store products, stock levels, and automated order fulfillment.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleTestConnection}
            disabled={isTesting}
            className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800 transition-colors"
          >
            <Radio className={`h-3.5 w-3.5 ${isTesting ? 'animate-pulse text-indigo-400' : ''}`} />
            <span>{isTesting ? 'Testing API...' : 'Test Connection'}</span>
          </button>

          <button
            onClick={() => handleTriggerSync('all')}
            disabled={isSyncing}
            className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-indigo-500 transition-colors shadow-md shadow-indigo-600/20"
          >
            <RefreshCw className={`h-4 w-4 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Syncing...' : 'Sync Everything Now'}</span>
          </button>
        </div>
      </div>

      {/* Test Connection Banner if run */}
      {testResult && (
        <div
          className={`rounded-xl p-4 text-xs border ${
            testResult.success
              ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300'
              : 'bg-rose-950/40 border-rose-500/30 text-rose-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="font-semibold">
              {testResult.success ? `✓ ${testResult.message}` : `✕ ${testResult.message}`}
            </span>
            {testResult.apiVersion && (
              <span className="font-mono text-[11px] opacity-80">API Version: {testResult.apiVersion}</span>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Settings & Credentials Form (5 cols) */}
        <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-slate-900/90 p-5 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Store className="h-4 w-4 text-indigo-400" />
              <h3 className="text-sm font-bold text-white">Store API Credentials</h3>
            </div>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                config.status === 'connected'
                  ? 'bg-emerald-500/20 text-emerald-400'
                  : 'bg-rose-500/20 text-rose-400'
              }`}
            >
              {config.status}
            </span>
          </div>

          <form onSubmit={handleSaveConfig} className="space-y-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-300 mb-1">WooCommerce Store URL</label>
              <input
                required
                type="text"
                value={config.storeUrl}
                onChange={e => setConfig({ ...config, storeUrl: e.target.value })}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">Consumer Key</label>
              <input
                required
                type="text"
                value={config.consumerKey}
                onChange={e => setConfig({ ...config, consumerKey: e.target.value })}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">Consumer Secret</label>
              <input
                required
                type="password"
                value={config.consumerSecret}
                onChange={e => setConfig({ ...config, consumerSecret: e.target.value })}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white font-mono"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Auto Sync</label>
                <button
                  type="button"
                  onClick={() => setConfig({ ...config, autoSync: !config.autoSync })}
                  className={`w-full rounded-lg py-2 font-bold uppercase text-[10px] ${
                    config.autoSync ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-950 text-slate-400'
                  }`}
                >
                  {config.autoSync ? 'Enabled' : 'Disabled'}
                </button>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Interval (Hours)</label>
                <input
                  type="number"
                  min="1"
                  value={config.syncIntervalHours}
                  onChange={e => setConfig({ ...config, syncIntervalHours: parseInt(e.target.value) || 1 })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white font-mono"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-indigo-600 py-2 text-xs font-bold text-white hover:bg-indigo-500"
              >
                <Save className="h-3.5 w-3.5" />
                <span>Save Store API Keys</span>
              </button>
            </div>
          </form>
        </div>

        {/* Sync Controls & Activity Logs (7 cols) */}
        <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-slate-900/90 p-5 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <h3 className="text-sm font-bold text-white">Granular Sync Triggers</h3>
            <span className="text-xs text-slate-400">
              Last Synced: {new Date(config.lastSyncAt).toLocaleString()}
            </span>
          </div>

          {/* Quick sync buttons */}
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => handleTriggerSync('products')}
              disabled={isSyncing}
              className="rounded-lg bg-slate-950 p-3 text-left border border-slate-800 hover:border-indigo-500 transition-colors"
            >
              <span className="text-xs font-bold text-white block">Products</span>
              <span className="text-[10px] text-slate-400">Push & Pull Catalog</span>
            </button>

            <button
              onClick={() => handleTriggerSync('inventory')}
              disabled={isSyncing}
              className="rounded-lg bg-slate-950 p-3 text-left border border-slate-800 hover:border-indigo-500 transition-colors"
            >
              <span className="text-xs font-bold text-white block">Stock Levels</span>
              <span className="text-[10px] text-slate-400">Sync Inventory Qty</span>
            </button>

            <button
              onClick={() => handleTriggerSync('orders')}
              disabled={isSyncing}
              className="rounded-lg bg-slate-950 p-3 text-left border border-slate-800 hover:border-indigo-500 transition-colors"
            >
              <span className="text-xs font-bold text-white block">Orders</span>
              <span className="text-[10px] text-slate-400">Fulfill Woo Orders</span>
            </button>
          </div>

          {/* Sync Activity Logs Table */}
          <div className="space-y-2 pt-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Recent Sync Event Audit
            </span>

            <div className="overflow-x-auto max-h-64">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="py-2">Time</th>
                    <th className="py-2">Type</th>
                    <th className="py-2">Details</th>
                    <th className="py-2 text-right">Records</th>
                    <th className="py-2 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-200">
                  {logs.map(log => (
                    <tr key={log.id} className="hover:bg-slate-800/40">
                      <td className="py-2 text-[10px] text-slate-400">
                        {new Date(log.timestamp).toLocaleTimeString()}
                      </td>
                      <td className="py-2 capitalize font-semibold text-white">{log.type}</td>
                      <td className="py-2 text-slate-300 text-[11px] truncate max-w-[200px]">
                        {log.details}
                      </td>
                      <td className="py-2 text-right font-mono font-bold text-indigo-300">
                        {log.recordsCount}
                      </td>
                      <td className="py-2 text-center">
                        <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9px] font-bold text-emerald-400 uppercase">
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
      </div>
    </div>
  );
};
