import React, { useState, useEffect } from 'react';
import {
  DollarSign,
  TrendingUp,
  ShoppingCart,
  CheckCircle2,
  AlertCircle,
  Users,
  Package,
  Tv,
  KeyRound,
  FileCheck2,
  LifeBuoy,
  RefreshCw,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
  Calendar,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { apiFetch } from '../../lib/api.ts';
import { NavModule, Order } from '../../types.ts';

interface DashboardProps {
  onNavigate: (module: NavModule) => void;
  onOpenInvoice: (order: Order) => void;
}

export const DashboardView: React.FC<DashboardProps> = ({ onNavigate, onOpenInvoice }) => {
  const [dateRange, setDateRange] = useState<'today' | '7d' | '30d' | '90d' | '1y'>('30d');
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const res = await apiFetch<any>(`/api/dashboard/stats?range=${dateRange}`);
      setData(res);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [dateRange]);

  if (loading && !data) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-slate-400">
          <RefreshCw className="h-8 w-8 animate-spin text-indigo-500" />
          <span className="text-sm font-medium">Loading live executive telemetry...</span>
        </div>
      </div>
    );
  }

  const { metrics, charts, recentOrders } = data || {};

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header & Range Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1F1F23] pb-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Live Operational Telemetry</h2>
          <p className="text-xs text-[#9CA3AF] mt-0.5">
            Real-time multi-cluster sales, IPTV infrastructure, and digital fulfillment metrics.
          </p>
        </div>

        <div className="flex items-center gap-1.5 rounded-lg border border-[#1F1F23] bg-[#0A0A0C] p-1">
          {(['today', '7d', '30d', '90d', '1y'] as const).map(range => (
            <button
              key={range}
              onClick={() => setDateRange(range)}
              className={`rounded-md px-3 py-1 text-xs font-semibold uppercase tracking-wider transition-all ${
                dateRange === range
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-[#9CA3AF] hover:text-white'
              }`}
            >
              {range === 'today' ? 'Today' : range === '7d' ? '7 Days' : range === '30d' ? '30 Days' : range === '90d' ? '90 Days' : '1 Year'}
            </button>
          ))}
        </div>
      </div>

      {/* Primary KPI Cards Grid matching Elegant Dark Theme */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Sales with Progress Bar */}
        <div className="bg-[#121216] border border-[#1F1F23] p-4 rounded-xl shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start mb-2">
            <div className="text-[#6B7280] text-[11px] font-bold uppercase tracking-wider">Total Sales</div>
            <div className="text-[#6B7280] text-xs font-bold">From paid orders</div>
          </div>
          <div className="text-2xl font-bold tracking-tight text-white font-mono">
            ${(metrics?.totalSales ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </div>
          <div className="mt-3 h-1 w-full bg-[#1F1F23] rounded-full overflow-hidden">
            <div className="bg-blue-500 h-full w-[72%]"></div>
          </div>
        </div>

        {/* Today's Revenue */}
        <div className="bg-[#121216] border border-[#1F1F23] p-4 rounded-xl shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start mb-2">
            <div className="text-[#6B7280] text-[11px] font-bold uppercase tracking-wider">Today's Revenue</div>
            <span className="text-blue-500 text-xs font-bold px-1.5 py-0.2 rounded bg-blue-500/10">LIVE</span>
          </div>
          <div className="text-2xl font-bold tracking-tight text-white font-mono">
            ${(metrics?.todayRevenue ?? 0).toFixed(2)}
          </div>
          <div className="mt-1 text-[10px] text-[#4B5563]">Paid orders created today</div>
        </div>

        {/* Active Subs */}
        <div className="bg-[#121216] border border-[#1F1F23] p-4 rounded-xl shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start mb-2">
            <div className="text-[#6B7280] text-[11px] font-bold uppercase tracking-wider">Active Subs</div>
            <div className="text-[#9CA3AF] text-xs font-medium">From database</div>
          </div>
          <div className="text-2xl font-bold tracking-tight text-white font-mono">
            {(metrics?.activeSubscriptions ?? 0).toLocaleString()}
          </div>
          <div className="mt-2 flex gap-1 items-center">
            <div className="h-1.5 w-1.5 rounded-full bg-blue-500"></div>
            <div className="h-1.5 w-1.5 rounded-full bg-blue-500"></div>
            <div className="h-1.5 w-1.5 rounded-full bg-blue-500"></div>
            <div className="h-1.5 w-1.5 rounded-full bg-[#1F1F23]"></div>
            <div className="h-1.5 w-1.5 rounded-full bg-[#1F1F23]"></div>
          </div>
        </div>

        {/* Support Load / Action Items */}
        <div className="bg-[#121216] border border-[#1F1F23] p-4 rounded-xl shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start mb-2">
            <div className="text-[#6B7280] text-[11px] font-bold uppercase tracking-wider">Support Load</div>
            <div className="text-[#9CA3AF] text-xs font-bold">Open</div>
          </div>
          <div className="text-2xl font-bold tracking-tight text-white">
            `${metrics?.openTickets ?? 0} Tickets`
          </div>
          <div className="mt-1 text-[10px] text-[#4B5563]">No response-time tracking configured</div>
        </div>
      </div>

      {/* Real Interactive Charts & Product Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Revenue Trajectory Chart */}
        <div className="lg:col-span-2 rounded-xl border border-[#1F1F23] bg-[#121216] p-5 shadow-sm">
          <div className="flex items-center justify-between pb-4 border-b border-[#1F1F23]">
            <div>
              <h3 className="text-sm font-bold text-white">Revenue & Sales Trajectory</h3>
              <p className="text-xs text-[#9CA3AF]">Live aggregated order billing across all gateways</p>
            </div>
            <span className="rounded-full bg-blue-500/10 px-2.5 py-0.5 text-xs font-semibold text-blue-400 border border-blue-500/20">
              Live DB Stream
            </span>
          </div>

          <div className="mt-4 h-72 w-full">
            {(charts?.revenueChart?.length ?? 0) === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-[#6B7280]">No historical order data available</div>
            ) : <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts.revenueChart}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1F1F23" />
                <XAxis dataKey="label" stroke="#4B5563" fontSize={11} />
                <YAxis stroke="#4B5563" fontSize={11} tickFormatter={v => `$${v}`} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#121216', borderColor: '#1F1F23', borderRadius: '8px', fontSize: '12px', color: '#F3F4F6' }}
                  itemStyle={{ color: '#60A5FA' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#2563EB" strokeWidth={2} fillOpacity={1} fill="url(#colorRev)" />
              </AreaChart>
            </ResponsiveContainer>}
          </div>
        </div>

        {/* Product Performance */}
        <div className="rounded-xl border border-[#1F1F23] bg-[#121216] p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-[#1F1F23]">
              <h3 className="text-sm font-bold text-white">Product Performance</h3>
              <button onClick={() => onNavigate('catalog')} className="text-xs text-blue-400 hover:underline">
                Catalog
              </button>
            </div>

            <div className="mt-3 space-y-3">
              {charts?.productPerformance?.length ? charts.productPerformance.map((p: any) => (
                <div key={p.id} className="rounded-lg bg-[#0A0A0C] p-3 border border-[#1F1F23]">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-white truncate max-w-[180px]">{p.title}</span>
                    <span className="font-mono text-green-400 font-bold">${p.revenue.toFixed(2)}</span>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-[#9CA3AF]">
                    <span>{p.category}</span>
                    <span>Stock: {p.stock} units</span>
                  </div>
                </div>
              )) : <p className="py-6 text-center text-xs text-[#6B7280]">No product performance data available</p>}
            </div>
          </div>

          <div className="mt-4 rounded-lg bg-[#0A0A0C] border border-blue-500/20 p-3 text-xs text-blue-300">
            <div className="flex items-center gap-1.5 font-bold text-blue-400">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Digital Key Health</span>
            </div>
            <p className="mt-1 text-[11px] text-[#9CA3AF]">
              {metrics?.unusedLicenses ?? 0} activation codes available in the vault.
            </p>
          </div>
        </div>
      </div>

      {/* Lower Row: Live Operational Overview Table & Infrastructure / TikTok Leads */}
      <div className="grid grid-cols-12 gap-6">
        {/* Live Operational Overview Table */}
        <div className="col-span-12 lg:col-span-8 bg-[#121216] border border-[#1F1F23] rounded-xl overflow-hidden flex flex-col">
          <div className="p-5 border-b border-[#1F1F23] flex items-center justify-between">
            <h3 className="font-bold text-sm text-white">Live Operational Overview</h3>
            <div className="flex gap-4">
              <div className="flex items-center gap-2 text-[10px] font-bold uppercase text-[#4B5563]">
                <span className="w-2 h-2 rounded-full bg-blue-600"></span> Success
              </div>
              <div className="flex items-center gap-2 text-[10px] font-bold uppercase text-[#4B5563]">
                <span className="w-2 h-2 rounded-full bg-orange-500"></span> Pending
              </div>
            </div>
          </div>

          <div className="p-5 flex-1 overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-[10px] font-bold text-[#4B5563] uppercase border-b border-[#1F1F23]">
                  <th className="pb-3">Order Ref</th>
                  <th className="pb-3">Customer</th>
                  <th className="pb-3">Product</th>
                  <th className="pb-3">Amount</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="text-sm divide-y divide-[#1F1F23]">
                {recentOrders?.length ? recentOrders.map((ord: Order) => (
                  <tr key={ord.id} className="hover:bg-[#16161A] transition-colors group">
                    <td className="py-3.5 font-mono text-xs text-blue-400 font-semibold">{ord.orderNumber}</td>
                    <td className="py-3.5">
                      <div className="font-medium text-white">{ord.customerName}</div>
                      <div className="text-[10px] text-[#9CA3AF]">{ord.customerEmail}</div>
                    </td>
                    <td className="py-3.5 text-xs text-[#D1D5DB]">
                      {ord.items?.[0]?.productTitle || 'Digital License Key'}
                    </td>
                    <td className="py-3.5 font-bold font-mono text-white">${ord.totalAmount.toFixed(2)}</td>
                    <td className="py-3.5">
                      <span
                        className={`px-2 py-1 text-[10px] font-bold rounded uppercase ${
                          ord.status === 'completed' || ord.status === 'paid'
                            ? 'bg-green-500/10 text-green-500 border border-green-500/20'
                            : ord.status === 'pending'
                            ? 'bg-orange-500/10 text-orange-500 border border-orange-500/20'
                            : 'bg-red-500/10 text-red-500 border border-red-500/20'
                        }`}
                      >
                        {ord.status}
                      </span>
                    </td>
                    <td className="py-3.5 text-right">
                      <button
                        onClick={() => onOpenInvoice(ord)}
                        className="text-xs bg-[#1F1F23] hover:bg-blue-600 hover:text-white text-[#D1D5DB] px-3 py-1 rounded border border-[#374151] transition-all"
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                )) : <tr><td colSpan={6} className="py-10 text-center text-sm text-[#6B7280]">No orders yet</td></tr>}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Infrastructure Health & TikTok Leads Hub */}
        <div className="col-span-12 lg:col-span-4 space-y-6">
          {/* Infrastructure Health */}
          <div className="bg-[#121216] border border-[#1F1F23] rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-sm text-white">Infrastructure Health</h3>
              <span className="text-[10px] text-blue-400 font-semibold cursor-pointer hover:underline" onClick={() => onNavigate('iptv')}>
                All Nodes
              </span>
            </div>
            {(metrics?.iptvTotal ?? 0) > 0 ? <div className="space-y-2 text-xs text-[#D1D5DB]">{metrics.iptvOnline} of {metrics.iptvTotal} configured nodes online.</div> : <p className="text-xs text-[#6B7280]">No IPTV servers configured</p>}
            <button
              onClick={() => onNavigate('iptv')}
              className="w-full mt-6 py-2 bg-[#1F1F23] hover:bg-[#2A2A32] text-[#D1D5DB] rounded text-xs font-bold uppercase tracking-wider border border-[#374151] transition-colors"
            >
              Re-Sync All Clusters
            </button>
          </div>

          {/* TikTok Leads Hub Banner */}
          <div className="bg-gradient-to-br from-[#1E1B4B] to-[#121216] border border-[#1F1F23] rounded-xl p-5 relative overflow-hidden">
            <div className="relative z-10">
              <h3 className="font-bold text-sm mb-1 text-white">TikTok Leads Hub</h3>
              <p className="text-[10px] text-[#9CA3AF] mb-4">Captured leads from connected sources</p>
              <div className="flex items-end justify-between">
                <div>
                  <div className="text-2xl font-bold text-white font-mono">{metrics?.tiktokLeads ?? 0}</div>
                  <div className="text-[10px] text-blue-400 font-bold uppercase tracking-wider">Captured Leads</div>
                </div>
              </div>
            </div>
            <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-blue-500/10 rounded-full blur-2xl"></div>
          </div>
        </div>
      </div>
    </div>
  );
};
