import React, { useState, useEffect } from 'react';
import {
  ShoppingCart,
  Search,
  Filter,
  Eye,
  FileText,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Clock,
  Send,
  Plus,
  X,
  CreditCard,
  User,
  ShieldCheck,
  Tag,
  Download,
} from 'lucide-react';
import { Order, OrderTimeline } from '../../types.ts';
import { apiFetch } from '../../lib/api.ts';

interface OrdersViewProps {
  onOpenInvoice: (order: Order) => void;
}

export const OrdersView: React.FC<OrdersViewProps> = ({ onOpenInvoice }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showRefundModal, setShowRefundModal] = useState(false);
  const [refundReason, setRefundReason] = useState('');
  const [newNote, setNewNote] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // New manual order state
  const [newOrderForm, setNewOrderForm] = useState({
    customerName: '',
    customerEmail: '',
    productTitle: 'PlayBeat IPTV Ultimate 4K',
    variantName: '1 Year Plan',
    price: 89.99,
    paymentMethod: 'Stripe' as const,
    status: 'paid' as const,
  });

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (paymentFilter !== 'all') params.append('paymentMethod', paymentFilter);
      if (searchQuery.trim()) params.append('search', searchQuery.trim());

      const data = await apiFetch<Order[]>(`/api/orders?${params.toString()}`);
      setOrders(data);
      if (selectedOrder) {
        const updated = data.find(o => o.id === selectedOrder.id);
        if (updated) setSelectedOrder(updated);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [statusFilter, paymentFilter, searchQuery]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleUpdateStatus = async (orderId: string, status: Order['status']) => {
    try {
      await apiFetch(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status, note: `Status transitioned to ${status}` }),
      });
      showToast(`Order status updated to ${status}`);
      fetchOrders();
    } catch (e) {
      console.error(e);
    }
  };

  const handleRefund = async () => {
    if (!selectedOrder) return;
    try {
      await apiFetch(`/api/orders/${selectedOrder.id}/refund`, {
        method: 'POST',
        body: JSON.stringify({ reason: refundReason || 'Customer requested refund' }),
      });
      setShowRefundModal(false);
      setRefundReason('');
      showToast('Order refunded and ledger updated successfully');
      fetchOrders();
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddNote = async () => {
    if (!selectedOrder || !newNote.trim()) return;
    try {
      await apiFetch(`/api/orders/${selectedOrder.id}/notes`, {
        method: 'POST',
        body: JSON.stringify({ note: newNote }),
      });
      setNewNote('');
      showToast('Internal note saved to order history');
      fetchOrders();
    } catch (e) {
      console.error(e);
    }
  };

  const handleResendDelivery = async (orderId: string) => {
    try {
      await apiFetch(`/api/orders/${orderId}/resend-delivery`, { method: 'POST' });
      showToast('Digital activation email & license keys resent to customer!');
      fetchOrders();
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          customerId: `cust_${Date.now()}`,
          customerName: newOrderForm.customerName,
          customerEmail: newOrderForm.customerEmail,
          items: [
            {
              productId: 'prod_iptv_4k',
              productTitle: newOrderForm.productTitle,
              variantId: 'var_1y',
              variantName: newOrderForm.variantName,
              price: newOrderForm.price,
              quantity: 1,
            },
          ],
          paymentMethod: newOrderForm.paymentMethod,
          status: newOrderForm.status,
        }),
      });
      setShowCreateModal(false);
      showToast('Manual order registered and license auto-assigned');
      fetchOrders();
    } catch (e) {
      console.error(e);
    }
  };

  const tabs = [
    { id: 'all', label: 'All Orders' },
    { id: 'pending', label: 'Pending' },
    { id: 'paid', label: 'Paid' },
    { id: 'processing', label: 'Processing' },
    { id: 'fulfilled', label: 'Fulfilled' },
    { id: 'completed', label: 'Completed' },
    { id: 'refunded', label: 'Refunded' },
  ];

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
          <h2 className="text-xl font-bold text-white tracking-tight">Orders & Auto-Fulfillment</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Monitor incoming purchases, instant digital key dispatches, invoices, and refunds.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-indigo-500 transition-colors shadow-md shadow-indigo-600/20"
          >
            <Plus className="h-4 w-4" />
            <span>Create Manual Order</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1 overflow-x-auto pb-1 lg:pb-0 scrollbar-none">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                statusFilter === tab.id
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search customer, order #..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-slate-800 bg-slate-950 py-1.5 pl-8 pr-3 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <select
            value={paymentFilter}
            onChange={e => setPaymentFilter(e.target.value)}
            className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-300 focus:border-indigo-500"
          >
            <option value="all">All Gateways</option>
            <option value="Stripe">Stripe</option>
            <option value="Lemon Squeezy">Lemon Squeezy</option>
            <option value="JazzCash">JazzCash</option>
            <option value="EasyPaisa">EasyPaisa</option>
            <option value="Bank Transfer">Bank Transfer</option>
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/90 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-400">
                <th className="py-3 px-4 font-semibold">Order ID</th>
                <th className="py-3 px-4 font-semibold">Customer</th>
                <th className="py-3 px-4 font-semibold">Items / Plan</th>
                <th className="py-3 px-4 font-semibold">Gateway</th>
                <th className="py-3 px-4 font-semibold text-right">Amount</th>
                <th className="py-3 px-4 font-semibold text-center">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-200">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-500">
                    No orders found matching the filter criteria.
                  </td>
                </tr>
              ) : (
                orders.map(ord => (
                  <tr
                    key={ord.id}
                    onClick={() => setSelectedOrder(ord)}
                    className="hover:bg-slate-800/50 transition-colors cursor-pointer"
                  >
                    <td className="py-3 px-4">
                      <span className="font-mono font-bold text-indigo-400">{ord.orderNumber}</span>
                      <div className="text-[10px] text-slate-500">
                        {new Date(ord.createdAt).toLocaleDateString()}
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-semibold text-white">{ord.customerName}</div>
                      <div className="text-[11px] text-slate-400">{ord.customerEmail}</div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-200 truncate max-w-[200px]">
                        {ord.items.map(i => i.productTitle).join(', ')}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {ord.items.map(i => i.variantName).join(' | ')}
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-medium text-slate-300">
                        {ord.paymentMethod}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-right font-mono font-bold text-white">
                      ${ord.totalAmount.toFixed(2)}
                    </td>

                    <td className="py-3 px-4 text-center">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          ord.status === 'completed' || ord.status === 'fulfilled'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : ord.status === 'paid'
                            ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                            : ord.status === 'pending'
                            ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}
                      >
                        {ord.status.toUpperCase()}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-right" onClick={e => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => onOpenInvoice(ord)}
                          className="rounded p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                          title="Generate / Print Invoice"
                        >
                          <FileText className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => setSelectedOrder(ord)}
                          className="rounded p-1.5 text-indigo-400 hover:bg-slate-800 hover:text-indigo-300"
                          title="View Order Details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail Drawer */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-xl bg-slate-900 border-l border-slate-700 h-full overflow-y-auto p-6 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-white">Order {selectedOrder.orderNumber}</h3>
                  <span className="rounded-full bg-indigo-500/20 px-2 py-0.5 text-[10px] font-bold text-indigo-400 uppercase">
                    {selectedOrder.status}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Placed on {new Date(selectedOrder.createdAt).toLocaleString()}
                </p>
              </div>

              <button
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Quick Actions Bar */}
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => onOpenInvoice(selectedOrder)}
                className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700"
              >
                <FileText className="h-3.5 w-3.5" />
                <span>Print Invoice</span>
              </button>

              <button
                onClick={() => handleResendDelivery(selectedOrder.id)}
                className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-indigo-300 hover:bg-slate-700"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Resend Digital Key</span>
              </button>

              {selectedOrder.status !== 'refunded' && (
                <button
                  onClick={() => setShowRefundModal(true)}
                  className="flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-400 hover:bg-rose-500/20"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Issue Refund</span>
                </button>
              )}
            </div>

            {/* Status Workflow Progress Selector */}
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Fulfillment Workflow Transition
              </span>
              <div className="grid grid-cols-3 gap-2 pt-1 text-xs">
                {(['pending', 'paid', 'processing', 'fulfilled', 'completed', 'cancelled'] as const).map(
                  st => (
                    <button
                      key={st}
                      onClick={() => handleUpdateStatus(selectedOrder.id, st)}
                      className={`rounded-lg py-1.5 text-center font-bold capitalize transition-colors ${
                        selectedOrder.status === st
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      {st}
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Customer Details */}
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2 text-xs">
              <span className="font-bold text-slate-400 uppercase tracking-wider">Customer Information</span>
              <div className="grid grid-cols-2 gap-2 text-slate-300 pt-1">
                <div>
                  <span className="text-slate-500">Name:</span> {selectedOrder.customerName}
                </div>
                <div>
                  <span className="text-slate-500">Email:</span> {selectedOrder.customerEmail}
                </div>
                <div>
                  <span className="text-slate-500">Gateway:</span> {selectedOrder.paymentMethod}
                </div>
                {selectedOrder.paymentRefNumber && (
                  <div>
                    <span className="text-slate-500">Trx Ref:</span> {selectedOrder.paymentRefNumber}
                  </div>
                )}
              </div>
            </div>

            {/* Order Items & License Keys */}
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3 text-xs">
              <span className="font-bold text-slate-400 uppercase tracking-wider">Ordered Items</span>
              <div className="divide-y divide-slate-800">
                {selectedOrder.items.map((item, idx) => (
                  <div key={idx} className="py-2.5 space-y-1">
                    <div className="flex justify-between font-semibold text-white">
                      <span>{item.productTitle}</span>
                      <span className="font-mono">${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                    <div className="text-[11px] text-slate-400">{item.variantName} (Qty: {item.quantity})</div>
                    {item.licenseKey && (
                      <div className="mt-1 flex items-center gap-1.5 rounded bg-slate-900 p-2 font-mono text-emerald-400 text-[11px] border border-emerald-500/20">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        <span>Activation Key: {item.licenseKey}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Timeline Audit */}
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3 text-xs">
              <span className="font-bold text-slate-400 uppercase tracking-wider">Audit Timeline</span>
              <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                {selectedOrder.timeline?.map((evt: OrderTimeline) => (
                  <div key={evt.id} className="flex items-start gap-2 text-slate-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                    <div className="flex-1">
                      <div className="flex justify-between text-[10px] text-slate-500">
                        <span>{evt.actor}</span>
                        <span>{new Date(evt.timestamp).toLocaleTimeString()}</span>
                      </div>
                      <p className="font-medium text-white">{evt.action}</p>
                      {evt.note && <p className="text-[11px] text-slate-400">{evt.note}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Internal Notes */}
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3 text-xs">
              <span className="font-bold text-slate-400 uppercase tracking-wider">Internal Admin Notes</span>
              <div className="space-y-1.5">
                {selectedOrder.notesInternal?.map((n, i) => (
                  <div key={i} className="rounded bg-slate-900 p-2 text-slate-300 border border-slate-800">
                    {n}
                  </div>
                ))}
              </div>

              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  placeholder="Add private internal note..."
                  value={newNote}
                  onChange={e => setNewNote(e.target.value)}
                  className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-white focus:outline-none"
                />
                <button
                  onClick={handleAddNote}
                  className="rounded-lg bg-indigo-600 px-3 py-1.5 font-bold text-white hover:bg-indigo-500"
                >
                  Add
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Refund Confirmation Modal */}
      {showRefundModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-700 bg-slate-900 p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-rose-400">Issue Refund & Revoke Keys</h3>
            <p className="text-xs text-slate-300">
              Refunding order <span className="font-bold text-white">{selectedOrder?.orderNumber}</span> will record a
              debit in the financial ledger and revoke any issued digital activation keys.
            </p>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Reason for Refund</label>
              <textarea
                rows={3}
                value={refundReason}
                onChange={e => setRefundReason(e.target.value)}
                placeholder="e.g. Device incompatible, customer requested cancellation within 24h"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-xs text-white"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowRefundModal(false)}
                className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-300"
              >
                Cancel
              </button>
              <button
                onClick={handleRefund}
                className="rounded-lg bg-rose-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-rose-500"
              >
                Process Refund (${selectedOrder?.totalAmount.toFixed(2)})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Manual Order Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <form
            onSubmit={handleCreateOrder}
            className="w-full max-w-lg rounded-xl border border-slate-700 bg-slate-900 p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white">Create Manual Customer Order</h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Customer Full Name</label>
                <input
                  required
                  type="text"
                  value={newOrderForm.customerName}
                  onChange={e => setNewOrderForm({ ...newOrderForm, customerName: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                  placeholder="e.g. David Sterling"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Customer Email</label>
                <input
                  required
                  type="email"
                  value={newOrderForm.customerEmail}
                  onChange={e => setNewOrderForm({ ...newOrderForm, customerEmail: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                  placeholder="david@example.com"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Product</label>
                <select
                  value={newOrderForm.productTitle}
                  onChange={e => setNewOrderForm({ ...newOrderForm, productTitle: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                >
                  <option value="PlayBeat IPTV Ultimate 4K">PlayBeat IPTV Ultimate 4K</option>
                  <option value="PlayBeat Hi-Res Music Vault">PlayBeat Hi-Res Music Vault</option>
                  <option value="PlayBeat Sports Pass Pro">PlayBeat Sports Pass Pro</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Duration Variant</label>
                <select
                  value={newOrderForm.variantName}
                  onChange={e => setNewOrderForm({ ...newOrderForm, variantName: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                >
                  <option value="1 Month Plan">1 Month Plan ($14.99)</option>
                  <option value="3 Months Plan">3 Months Plan ($34.99)</option>
                  <option value="6 Months Plan">6 Months Plan ($59.99)</option>
                  <option value="1 Year Plan">1 Year Plan ($89.99)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Payment Method</label>
                <select
                  value={newOrderForm.paymentMethod}
                  onChange={e => setNewOrderForm({ ...newOrderForm, paymentMethod: e.target.value as any })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                >
                  <option value="Stripe">Stripe</option>
                  <option value="Lemon Squeezy">Lemon Squeezy</option>
                  <option value="JazzCash">JazzCash</option>
                  <option value="EasyPaisa">EasyPaisa</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Order Amount ($)</label>
                <input
                  type="number"
                  step="0.01"
                  value={newOrderForm.price}
                  onChange={e => setNewOrderForm({ ...newOrderForm, price: parseFloat(e.target.value) || 0 })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white font-mono"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-indigo-500"
              >
                Create & Fulfill Order
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
