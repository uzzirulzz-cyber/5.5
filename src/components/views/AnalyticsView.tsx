import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  Users,
  Eye,
  ShoppingCart,
  CheckCircle2,
  TrendingUp,
  Globe,
  Smartphone,
  Monitor,
  Tv,
  ArrowRight,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { apiFetch } from '../../lib/api.ts';

export const AnalyticsView: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('30d');

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const res = await apiFetch<any>(`/api/analytics?range=${timeRange}`);
      setData(res);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [timeRange]);

  if (loading && !data) {
    return <div className="p-12 text-center text-slate-400">Loading live storefront analytics...</div>;
  }

  const { overview, trafficSources, devices, countries } = data || {};

  const funnelSteps = [
    { name: 'Unique Visitors', value: overview?.uniqueVisitors ?? 0, color: '#6366f1' },
    { name: 'Product Views', value: overview?.productViews ?? 0, color: '#818cf8' },
    { name: 'Add to Cart', value: overview?.addToCarts ?? 0, color: '#a855f7' },
    { name: 'Checkout Starts', value: overview?.checkoutStarts ?? 0, color: '#ec4899' },
    { name: 'Purchases Completed', value: overview?.completedPurchases ?? 0, color: '#10b981' },
  ];

  const DEVICE_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899'];

  return (
    <div className="space-y-6 pb-12">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Analytics & Storefront Traffic</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time customer journey, conversion funnels, device distribution, and traffic attribution.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950 p-1">
          {['7d', '30d', '90d', '1y'].map(r => (
            <button
              key={r}
              onClick={() => setTimeRange(r)}
              className={`rounded-md px-3 py-1 text-xs font-semibold uppercase ${
                timeRange === r ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total Visitors</span>
            <Users className="h-4 w-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-black text-white mt-1">
            {(overview?.visitors ?? 0).toLocaleString()}
          </div>
          <span className="text-[11px] text-emerald-400 font-medium">
            {(overview?.uniqueVisitors ?? 0).toLocaleString()} Unique
          </span>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total Page Views</span>
            <Eye className="h-4 w-4 text-purple-400" />
          </div>
          <div className="text-2xl font-black text-white mt-1">
            {(overview?.pageViews ?? 0).toLocaleString()}
          </div>
          <span className="text-[11px] text-slate-400">No session tracking configured</span>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Cart Additions</span>
            <ShoppingCart className="h-4 w-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-white mt-1">
            {(overview?.addToCarts ?? 0).toLocaleString()}
          </div>
          <span className="text-[11px] text-amber-400 font-medium">
            {(overview?.checkoutStarts ?? 0).toLocaleString()} Initiated Checkouts
          </span>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Conversion Rate</span>
            <TrendingUp className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-white mt-1 font-mono">
            {overview?.conversionRate ?? 0}%
          </div>
          <span className="text-[11px] text-emerald-400 font-medium">
            ${(overview?.totalRevenue ?? 0).toFixed(2)} Paid order revenue
          </span>
        </div>
      </div>

      {/* Conversion Funnel */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-5 space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-slate-800">
          <div>
            <h3 className="text-sm font-bold text-white">Full-Funnel Customer Journey</h3>
            <p className="text-xs text-slate-400">From initial storefront impression to completed key dispatch</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 pt-2">
          {funnelSteps.map((step, idx) => (
            <div key={idx} className="relative rounded-lg bg-slate-950/60 p-3 border border-slate-800 space-y-1">
              <span className="text-[11px] font-semibold text-slate-400">{step.name}</span>
              <div className="text-xl font-bold text-white font-mono">{step.value.toLocaleString()}</div>
              {idx > 0 && (
                <span className="text-[10px] text-indigo-400">
                  {((step.value / funnelSteps[idx - 1].value) * 100).toFixed(1)}% step retention
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Traffic Sources & Device Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Traffic Sources Table */}
        <div className="lg:col-span-2 rounded-xl border border-slate-800 bg-slate-900/90 p-5 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <h3 className="text-sm font-bold text-white">Traffic Sources & Revenue Attribution</h3>
            <span className="text-xs text-indigo-400 font-mono">UTM Verified</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-2">Source / Channel</th>
                  <th className="py-2 text-right">Visitors</th>
                  <th className="py-2 text-right">Share</th>
                  <th className="py-2 text-right">Attributed Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-200">
                {trafficSources?.map((ts: any, i: number) => (
                  <tr key={i} className="hover:bg-slate-800/40">
                    <td className="py-2.5 font-semibold text-white">{ts.source}</td>
                    <td className="py-2.5 text-right font-mono">{ts.visitors.toLocaleString()}</td>
                    <td className="py-2.5 text-right">
                      <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold text-indigo-300">
                        {ts.percentage}%
                      </span>
                    </td>
                    <td className="py-2.5 text-right font-mono font-bold text-emerald-400">
                      ${ts.revenue.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Device Types */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-5 space-y-3 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white">Device Breakdown</h3>
            </div>

            <div className="mt-3 space-y-2.5 text-xs">
              {devices?.map((dev: any, i: number) => (
                <div key={i} className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950/60 border border-slate-800">
                  <div className="flex items-center gap-2">
                    {dev.device.includes('Mobile') && <Smartphone className="h-4 w-4 text-indigo-400" />}
                    {dev.device.includes('Desktop') && <Monitor className="h-4 w-4 text-emerald-400" />}
                    {dev.device.includes('TV') && <Tv className="h-4 w-4 text-purple-400" />}
                    {!dev.device.includes('Mobile') && !dev.device.includes('Desktop') && !dev.device.includes('TV') && (
                      <Smartphone className="h-4 w-4 text-amber-400" />
                    )}
                    <span className="font-semibold text-slate-200">{dev.device}</span>
                  </div>
                  <span className="font-mono font-bold text-white">{dev.percentage}%</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg bg-slate-950 p-3 text-[11px] text-slate-400 border border-slate-800">
            <span className="font-semibold text-white">Top Geographic Markets:</span>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {countries?.map((c: any) => (
                <span key={c.code} className="rounded bg-slate-800 px-2 py-0.5 text-slate-300 font-mono text-[10px]">
                  {c.country} ({c.visitors.toLocaleString()})
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
