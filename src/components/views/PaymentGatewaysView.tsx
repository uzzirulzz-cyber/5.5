import React, { useState, useEffect } from 'react';
import {
  CreditCard,
  CheckCircle2,
  AlertTriangle,
  Radio,
  Sliders,
  Lock,
  Save,
  Send,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  X,
} from 'lucide-react';
import { PaymentGateway } from '../../types.ts';
import { apiFetch } from '../../lib/api.ts';

export const PaymentGatewaysView: React.FC = () => {
  const [gateways, setGateways] = useState<PaymentGateway[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedGateway, setSelectedGateway] = useState<PaymentGateway | null>(null);
  const [testWebhookStatus, setTestWebhookStatus] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const fetchGateways = async () => {
    try {
      setLoading(true);
      const data = await apiFetch<PaymentGateway[]>('/api/gateways');
      setGateways(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGateways();
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleToggleActive = async (id: string, currentEnabled: boolean) => {
    try {
      await apiFetch(`/api/gateways/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ enabled: !currentEnabled }),
      });
      showToast('Gateway status updated');
      fetchGateways();
    } catch (e) {
      console.error(e);
    }
  };

  const handleSaveGateway = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGateway) return;
    try {
      await apiFetch(`/api/gateways/${selectedGateway.id}`, {
        method: 'PATCH',
        body: JSON.stringify(selectedGateway),
      });
      setSelectedGateway(null);
      showToast('Gateway credentials & settings saved successfully');
      fetchGateways();
    } catch (e) {
      console.error(e);
    }
  };

  const handleTestWebhook = async (id: string) => {
    setTestWebhookStatus(id);
    try {
      await apiFetch(`/api/gateways/${id}/test-webhook`, { method: 'POST' });
      showToast('Mock payment_intent.succeeded webhook fired & processed!');
    } catch (e) {
      console.error(e);
    } finally {
      setTestWebhookStatus(null);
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
          <h2 className="text-xl font-bold text-white tracking-tight">Payment Gateways & Routing</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Configure Stripe, PayPal, Crypto and manual bank deposit rails, API keys, webhook signing secrets.
          </p>
        </div>
      </div>

      {/* Gateway Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {gateways.map(gw => (
          <div
            key={gw.id}
            className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/90 p-5 space-y-4 shadow-sm"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="rounded-lg bg-indigo-500/10 p-2 text-indigo-400">
                    <CreditCard className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">{gw.name}</h3>
                    <span className="text-[10px] text-slate-400 uppercase font-mono">{gw.code}</span>
                  </div>
                </div>

                <button
                  onClick={() => handleToggleActive(gw.id, gw.enabled)}
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase transition-colors ${
                    gw.enabled ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-500'
                  }`}
                >
                  {gw.enabled ? 'Active' : 'Disabled'}
                </button>
              </div>

              {/* Status / Env */}
              <div className="grid grid-cols-2 gap-2 mt-4 text-xs">
                <div className="rounded-lg bg-slate-950 p-2.5 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Environment</span>
                  <span className="font-mono font-bold text-indigo-300 uppercase">{gw.mode}</span>
                </div>

                <div className="rounded-lg bg-slate-950 p-2.5 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Gateway Fee</span>
                  <span className="font-mono font-bold text-white">{gw.feePercentage}%</span>
                </div>
              </div>

              {/* Webhook Endpoint */}
              <div className="mt-3 space-y-1 text-xs">
                <span className="text-[10px] text-slate-400 block">Webhook Ingestion Endpoint</span>
                <div className="rounded bg-slate-950 p-2 font-mono text-[10px] text-slate-400 truncate border border-slate-800">
                  {gw.webhookUrl}
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="flex items-center justify-between pt-3 border-t border-slate-800/80 text-xs">
              <button
                onClick={() => handleTestWebhook(gw.id)}
                disabled={testWebhookStatus === gw.id}
                className="flex items-center gap-1 text-[11px] font-semibold text-indigo-400 hover:text-indigo-300 disabled:opacity-50"
              >
                <Send className="h-3 w-3" />
                <span>{testWebhookStatus === gw.id ? 'Firing Webhook...' : 'Test Webhook'}</span>
              </button>

              <button
                onClick={() => setSelectedGateway(gw)}
                className="rounded-lg bg-slate-800 px-3 py-1.5 font-bold text-slate-200 hover:bg-slate-700"
              >
                Configure
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Edit Config Modal */}
      {selectedGateway && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <form
            onSubmit={handleSaveGateway}
            className="w-full max-w-lg rounded-xl border border-slate-700 bg-slate-900 p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white">Configure {selectedGateway.name}</h3>
              <button
                type="button"
                onClick={() => setSelectedGateway(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Operating Mode</label>
                  <select
                    value={selectedGateway.mode}
                    onChange={e =>
                      setSelectedGateway({
                        ...selectedGateway,
                        mode: e.target.value as 'sandbox' | 'live',
                      })
                    }
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white uppercase"
                  >
                    <option value="sandbox">Sandbox (Testing)</option>
                    <option value="live">Live (Production)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Fee Percentage (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={selectedGateway.feePercentage}
                    onChange={e =>
                      setSelectedGateway({
                        ...selectedGateway,
                        feePercentage: parseFloat(e.target.value) || 0,
                      })
                    }
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Publishable / Client Key</label>
                <input
                  type="text"
                  value={selectedGateway.credentials.publishableKey || ''}
                  onChange={e =>
                    setSelectedGateway({
                      ...selectedGateway,
                      credentials: { ...selectedGateway.credentials, publishableKey: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Secret API Key</label>
                <input
                  type="password"
                  value={selectedGateway.credentials.secretKey || ''}
                  onChange={e =>
                    setSelectedGateway({
                      ...selectedGateway,
                      credentials: { ...selectedGateway.credentials, secretKey: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Webhook Signing Secret</label>
                <input
                  type="password"
                  value={selectedGateway.credentials.webhookSecret || ''}
                  onChange={e =>
                    setSelectedGateway({
                      ...selectedGateway,
                      credentials: { ...selectedGateway.credentials, webhookSecret: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white font-mono"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setSelectedGateway(null)}
                className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-indigo-500"
              >
                <Save className="h-3.5 w-3.5" />
                <span>Save Gateway Config</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
