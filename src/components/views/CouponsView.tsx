import React, { useState, useEffect } from 'react';
import {
  Tag,
  Plus,
  Search,
  CheckCircle2,
  Trash2,
  Copy,
  Percent,
  DollarSign,
  Calendar,
  Sparkles,
  X,
  AlertCircle,
} from 'lucide-react';
import { Coupon } from '../../types.ts';
import { apiFetch } from '../../lib/api.ts';

export const CouponsView: React.FC = () => {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Tester Tool State
  const [testCode, setTestCode] = useState('PLAYBEAT20');
  const [testAmount, setTestAmount] = useState(89.99);
  const [testResult, setTestResult] = useState<any>(null);

  const initialCouponForm: Coupon = {
    id: '',
    code: '',
    type: 'percentage',
    value: 20,
    minOrder: 0,
    maxDiscount: 100,
    usageLimit: 500,
    usageCount: 0,
    perCustomerLimit: 1,
    validFrom: new Date().toISOString(),
    validTo: new Date(Date.now() + 90 * 86400000).toISOString(),
    firstOrderOnly: false,
    subscriptionOnly: false,
    active: true,
  };

  const [formData, setFormData] = useState<Coupon>(initialCouponForm);

  const fetchCoupons = async () => {
    try {
      setLoading(true);
      const data = await apiFetch<Coupon[]>('/api/coupons');
      setCoupons(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleSaveCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/coupons', {
        method: 'POST',
        body: JSON.stringify(formData),
      });
      setShowModal(false);
      showToast(`Coupon code ${formData.code.toUpperCase()} created!`);
      fetchCoupons();
    } catch (e) {
      console.error(e);
    }
  };

  const handleToggle = async (id: string) => {
    try {
      await apiFetch(`/api/coupons/${id}/toggle`, { method: 'PATCH' });
      showToast('Coupon status updated');
      fetchCoupons();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this promotional coupon code?')) return;
    try {
      await apiFetch(`/api/coupons/${id}`, { method: 'DELETE' });
      showToast('Coupon deleted');
      fetchCoupons();
    } catch (e) {
      console.error(e);
    }
  };

  const handleTestCoupon = async () => {
    try {
      const res = await apiFetch('/api/coupons/validate', {
        method: 'POST',
        body: JSON.stringify({ code: testCode, orderAmount: testAmount }),
      });
      setTestResult(res);
    } catch (e: any) {
      setTestResult({ valid: false, message: e.message || 'Invalid coupon code' });
    }
  };

  const filteredCoupons = coupons.filter(c =>
    c.code.toLowerCase().includes(searchQuery.toLowerCase())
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
          <h2 className="text-xl font-bold text-white tracking-tight">Discounts & Coupon Engine</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Configure percentage and fixed price discount promotions, checkout thresholds, and usage limits.
          </p>
        </div>

        <button
          onClick={() => {
            setFormData({ ...initialCouponForm, id: `coup_${Date.now()}` });
            setShowModal(true);
          }}
          className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-indigo-500 transition-colors shadow-md shadow-indigo-600/20"
        >
          <Plus className="h-4 w-4" />
          <span>Create Coupon</span>
        </button>
      </div>

      {/* Real-time Coupon Testing Sandbox */}
      <div className="rounded-xl border border-indigo-500/30 bg-indigo-950/20 p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-indigo-400" />
          <h3 className="text-sm font-bold text-white">Live Coupon Validation Tester</h3>
        </div>
        <p className="text-xs text-slate-400">
          Verify backend discount calculation and qualification rules against mock cart amounts in real-time.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <input
            type="text"
            value={testCode}
            onChange={e => setTestCode(e.target.value.toUpperCase())}
            placeholder="Coupon Code"
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-mono font-bold text-indigo-300 uppercase"
          />

          <div className="flex items-center gap-1">
            <span className="text-xs text-slate-400">Cart Amount:</span>
            <input
              type="number"
              step="0.01"
              value={testAmount}
              onChange={e => setTestAmount(parseFloat(e.target.value) || 0)}
              className="w-24 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-mono text-white"
            />
          </div>

          <button
            onClick={handleTestCoupon}
            className="rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-indigo-500"
          >
            Test Code
          </button>
        </div>

        {testResult && (
          <div
            className={`mt-2 rounded-lg p-3 text-xs border ${
              testResult.valid
                ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300'
                : 'bg-rose-950/40 border-rose-500/30 text-rose-300'
            }`}
          >
            {testResult.valid ? (
              <div className="flex items-center justify-between">
                <span>
                  ✓ Valid Coupon! Discount applied: <strong className="font-mono">${testResult.discountAmount.toFixed(2)}</strong> (
                  {testResult.coupon.type === 'percentage' ? `${testResult.coupon.value}% off` : `$${testResult.coupon.value} flat off`})
                </span>
                <span className="font-bold text-white font-mono">
                  Final Payable: ${(testAmount - testResult.discountAmount).toFixed(2)}
                </span>
              </div>
            ) : (
              <span>✕ {testResult.message}</span>
            )}
          </div>
        )}
      </div>

      {/* Search */}
      <div className="relative max-w-xs">
        <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
        <input
          type="text"
          placeholder="Filter coupon codes..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="w-full rounded-lg border border-slate-800 bg-slate-950 py-1.5 pl-8 pr-3 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
        />
      </div>

      {/* Coupons Table */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/90 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-400">
                <th className="py-3 px-4 font-semibold">Promo Code</th>
                <th className="py-3 px-4 font-semibold">Discount Type</th>
                <th className="py-3 px-4 font-semibold">Value</th>
                <th className="py-3 px-4 font-semibold">Min Order</th>
                <th className="py-3 px-4 font-semibold">Redemptions</th>
                <th className="py-3 px-4 font-semibold">Valid Until</th>
                <th className="py-3 px-4 font-semibold text-center">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-200">
              {filteredCoupons.map(c => (
                <tr key={c.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-sm text-indigo-400 tracking-wider">
                        {c.code}
                      </span>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(c.code);
                          showToast(`Copied ${c.code} to clipboard`);
                        }}
                        className="text-slate-500 hover:text-white"
                        title="Copy Code"
                      >
                        <Copy className="h-3 w-3" />
                      </button>
                    </div>
                  </td>

                  <td className="py-3 px-4 capitalize text-slate-300">{c.type}</td>

                  <td className="py-3 px-4 font-mono font-bold text-emerald-400">
                    {c.type === 'percentage' ? `${c.value}% OFF` : `$${c.value} FLAT`}
                  </td>

                  <td className="py-3 px-4 font-mono text-slate-300">
                    {c.minOrder > 0 ? `$${c.minOrder}` : 'No Minimum'}
                  </td>

                  <td className="py-3 px-4 font-mono">
                    <span className="text-white font-bold">{c.usageCount}</span> /{' '}
                    <span className="text-slate-400">{c.usageLimit}</span>
                  </td>

                  <td className="py-3 px-4 text-slate-300">
                    {new Date(c.validTo).toLocaleDateString()}
                  </td>

                  <td className="py-3 px-4 text-center">
                    <button
                      onClick={() => handleToggle(c.id)}
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        c.active ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-500'
                      }`}
                    >
                      {c.active ? 'ACTIVE' : 'DISABLED'}
                    </button>
                  </td>

                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => handleDelete(c.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-400 rounded hover:bg-slate-800"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <form
            onSubmit={handleSaveCoupon}
            className="w-full max-w-lg rounded-xl border border-slate-700 bg-slate-900 p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white">Create New Promotional Coupon</h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="col-span-2">
                <label className="block font-semibold text-slate-300 mb-1">Coupon Code</label>
                <input
                  required
                  type="text"
                  value={formData.code}
                  onChange={e => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  placeholder="e.g. SUMMER4K"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 font-mono uppercase text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Discount Type</label>
                <select
                  value={formData.type}
                  onChange={e => setFormData({ ...formData, type: e.target.value as any })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed Amount ($)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">
                  Discount Value ({formData.type === 'percentage' ? '%' : '$'})
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.value}
                  onChange={e => setFormData({ ...formData, value: parseFloat(e.target.value) || 0 })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Minimum Order ($)</label>
                <input
                  type="number"
                  value={formData.minOrder}
                  onChange={e => setFormData({ ...formData, minOrder: parseFloat(e.target.value) || 0 })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Total Usage Limit</label>
                <input
                  type="number"
                  value={formData.usageLimit}
                  onChange={e => setFormData({ ...formData, usageLimit: parseInt(e.target.value) || 0 })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white font-mono"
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
                Save Coupon Code
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
