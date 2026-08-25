import React, { useState, useEffect } from 'react';
import {
  Tv,
  RefreshCw,
  Plus,
  CheckCircle2,
  AlertTriangle,
  Radio,
  Play,
  Layers,
  Server,
  Activity,
  X,
  Trash2,
} from 'lucide-react';
import { IptvServer } from '../../types.ts';
import { apiFetch } from '../../lib/api.ts';

export const IptvServersView: React.FC = () => {
  const [servers, setServers] = useState<IptvServer[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncingId, setSyncingId] = useState<string | null>(null);
  const [selectedServer, setSelectedServer] = useState<IptvServer | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // New server form
  const [newServer, setNewServer] = useState({
    name: '',
    provider: 'Xtream-Codes Enterprise',
    hostUrl: 'https://edge-us.playbeat.tv:8443',
    m3uSourceUrl: 'https://source-feed.playbeat.tv/get.php?username=core&password=sec',
  });

  const fetchServers = async () => {
    try {
      setLoading(true);
      const data = await apiFetch<IptvServer[]>('/api/iptv/servers');
      setServers(data);
      if (selectedServer) {
        const updated = data.find(s => s.id === selectedServer.id);
        if (updated) setSelectedServer(updated);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServers();
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleSyncServer = async (id: string) => {
    setSyncingId(id);
    try {
      await apiFetch(`/api/iptv/servers/${id}/sync`, { method: 'POST' });
      showToast('IPTV channels, EPG & category streams synchronized');
      fetchServers();
    } catch (e) {
      console.error(e);
    } finally {
      setSyncingId(null);
    }
  };

  const handleAddServer = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/iptv/servers', {
        method: 'POST',
        body: JSON.stringify(newServer),
      });
      setShowAddModal(false);
      showToast('New IPTV edge server node added');
      fetchServers();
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
          <h2 className="text-xl font-bold text-white tracking-tight">IPTV M3U Servers & Edge Nodes</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time streaming cluster telemetry, playlist ingestion, channel sync, and server health.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-indigo-500 transition-colors shadow-md shadow-indigo-600/20"
        >
          <Plus className="h-4 w-4" />
          <span>Add Server Node</span>
        </button>
      </div>

      {/* Server Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {servers.map(srv => (
          <div
            key={srv.id}
            onClick={() => setSelectedServer(srv)}
            className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/90 p-5 space-y-4 hover:border-slate-700 transition-all cursor-pointer shadow-sm"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="rounded-lg bg-indigo-500/10 p-2 text-indigo-400">
                    <Server className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white line-clamp-1">{srv.name}</h3>
                    <span className="text-[10px] text-slate-400">{srv.provider}</span>
                  </div>
                </div>

                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                    srv.status === 'online'
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : srv.status === 'degraded'
                      ? 'bg-amber-500/20 text-amber-400'
                      : 'bg-rose-500/20 text-rose-400'
                  }`}
                >
                  {srv.status}
                </span>
              </div>

              {/* Server Metrics */}
              <div className="grid grid-cols-2 gap-2 mt-4 text-xs">
                <div className="rounded-lg bg-slate-950 p-2.5 border border-slate-800/80">
                  <span className="text-[10px] text-slate-400 block">Total Channels</span>
                  <span className="text-base font-bold text-white font-mono">
                    {srv.channelCount?.toLocaleString()}
                  </span>
                </div>

                <div className="rounded-lg bg-slate-950 p-2.5 border border-slate-800/80">
                  <span className="text-[10px] text-slate-400 block">Health Score</span>
                  <span
                    className={`text-base font-bold font-mono ${
                      srv.healthScore >= 95
                        ? 'text-emerald-400'
                        : srv.healthScore >= 80
                        ? 'text-amber-400'
                        : 'text-rose-400'
                    }`}
                  >
                    {srv.healthScore}%
                  </span>
                </div>
              </div>

              {/* Host URL */}
              <div className="mt-3 text-[11px] text-slate-400">
                <span className="text-slate-500">Host:</span>{' '}
                <span className="font-mono text-slate-300">{srv.hostUrl}</span>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="flex items-center justify-between pt-3 border-t border-slate-800/80 text-xs">
              <span className="text-[10px] text-slate-500">
                Synced {new Date(srv.lastSyncAt).toLocaleTimeString()}
              </span>

              <button
                onClick={e => {
                  e.stopPropagation();
                  handleSyncServer(srv.id);
                }}
                disabled={syncingId === srv.id}
                className="flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 font-semibold text-slate-200 hover:bg-slate-700 disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${syncingId === srv.id ? 'animate-spin text-indigo-400' : ''}`} />
                <span>{syncingId === srv.id ? 'Syncing...' : 'Sync M3U'}</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Selected Server Details Modal */}
      {selectedServer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-700 bg-slate-900 p-6 space-y-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-white">{selectedServer.name}</h3>
                <span className="text-xs text-indigo-400 font-mono">{selectedServer.hostUrl}</span>
              </div>
              <button
                onClick={() => setSelectedServer(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* M3U Source Configuration */}
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2 text-xs">
              <span className="font-bold text-slate-400 uppercase tracking-wider">M3U Source Ingestion URL</span>
              <div className="rounded bg-slate-900 p-2.5 font-mono text-slate-300 break-all border border-slate-800">
                {selectedServer.m3uSourceUrl}
              </div>
            </div>

            {/* Categories Breakdown */}
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3 text-xs">
              <span className="font-bold text-slate-400 uppercase tracking-wider">
                Category Streams ({selectedServer.categories?.length || 0})
              </span>
              <div className="flex flex-wrap gap-1.5">
                {selectedServer.categories?.map((cat, i) => (
                  <span key={i} className="rounded bg-slate-800 px-2.5 py-1 font-semibold text-slate-200">
                    {cat}
                  </span>
                ))}
              </div>
            </div>

            {/* Sample Channels Monitor */}
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3 text-xs">
              <span className="font-bold text-slate-400 uppercase tracking-wider">Live Stream Test Probe</span>
              <div className="space-y-2">
                {selectedServer.channelsSample?.map((ch, i) => (
                  <div key={i} className="flex items-center justify-between p-2.5 rounded bg-slate-900 border border-slate-800">
                    <div className="flex items-center gap-2">
                      <Radio className="h-3.5 w-3.5 text-emerald-400 animate-pulse" />
                      <div>
                        <div className="font-semibold text-white">{ch.name}</div>
                        <div className="text-[10px] text-slate-400">{ch.category}</div>
                      </div>
                    </div>
                    <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[9px] font-bold text-emerald-400 uppercase">
                      {ch.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Server Node Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <form
            onSubmit={handleAddServer}
            className="w-full max-w-md rounded-xl border border-slate-700 bg-slate-900 p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white">Add IPTV Edge Server Node</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Server Cluster Name</label>
                <input
                  required
                  type="text"
                  value={newServer.name}
                  onChange={e => setNewServer({ ...newServer, name: e.target.value })}
                  placeholder="e.g. AP-Southeast Singapore Hub"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Provider Architecture</label>
                <input
                  type="text"
                  value={newServer.provider}
                  onChange={e => setNewServer({ ...newServer, provider: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Host Edge Endpoint</label>
                <input
                  type="text"
                  value={newServer.hostUrl}
                  onChange={e => setNewServer({ ...newServer, hostUrl: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">M3U Playlist Source Feed URL</label>
                <input
                  type="text"
                  value={newServer.m3uSourceUrl}
                  onChange={e => setNewServer({ ...newServer, m3uSourceUrl: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white font-mono"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-indigo-500"
              >
                Connect Server Node
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
