import React, { useState, useEffect } from 'react';
import {
  FileCheck2,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Eye,
  AlertTriangle,
  ZoomIn,
  DollarSign,
  Calendar,
  X,
  CreditCard,
} from 'lucide-react';
import { PaymentProof } from '../../types.ts';
import { apiFetch } from '../../lib/api.ts';

export const PaymentProofsView: React.FC = () => {
  const [proofs, setProofs] = useState<PaymentProof[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedProof, setSelectedProof] = useState<PaymentProof | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const fetchProofs = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.append('status', statusFilter);

      const data = await apiFetch<PaymentProof[]>(`/api/payment-proofs?${params.toString()}`);
      setProofs(data);
      if (selectedProof) {
        const updated = data.find(p => p.id === selectedProof.id);
        if (updated) setSelectedProof(updated);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProofs();
  }, [statusFilter]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleApprove = async (id: string) => {
    try {
      await apiFetch(`/api/payment-proofs/${id}/approve`, { method: 'POST' });
      showToast('Payment proof approved! Order fulfilled & licenses released.');
      fetchProofs();
    } catch (e) {
      console.error(e);
    }
  };

  const handleReject = async () => {
    if (!selectedProof) return;
    try {
      await apiFetch(`/api/payment-proofs/${selectedProof.id}/reject`, {
        method: 'POST',
        body: JSON.stringify({ reason: rejectReason || 'Transaction ID not verified on bank ledger' }),
      });
      setShowRejectModal(false);
      setRejectReason('');
      showToast('Payment proof rejected. Notification dispatched.');
      fetchProofs();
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
          <h2 className="text-xl font-bold text-white tracking-tight">Manual Payment Proofs Verification</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Review screenshots and wire slips for Zelle, Crypto, and Direct Bank Transfer orders.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-1">
        {['all', 'pending', 'approved', 'rejected'].map(st => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold uppercase transition-colors ${
              statusFilter === st
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {/* Proofs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {proofs.map(proof => (
          <div
            key={proof.id}
            className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/90 overflow-hidden shadow-sm hover:border-slate-700 transition-all"
          >
            {/* Screenshot preview */}
            <div
              className="relative h-44 bg-slate-950 cursor-pointer group"
              onClick={() => setSelectedProof(proof)}
            >
              <img
                src={proof.imageUrl}
                alt="Payment Receipt"
                className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                <span className="flex items-center gap-1 rounded-lg bg-black/70 px-3 py-1.5 text-xs font-bold text-white">
                  <ZoomIn className="h-4 w-4" />
                  <span>Inspect Receipt</span>
                </span>
              </div>
            </div>

            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-indigo-400">
                  {proof.orderNumber}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                    proof.status === 'approved'
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : proof.status === 'pending'
                      ? 'bg-amber-500/20 text-amber-400'
                      : 'bg-rose-500/20 text-rose-400'
                  }`}
                >
                  {proof.status}
                </span>
              </div>

              <div>
                <h4 className="text-sm font-bold text-white">{proof.customerName}</h4>
                <div className="text-[11px] text-slate-400">Method: {proof.paymentMethod}</div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-xs">
                <span className="text-slate-400">Claimed Amount:</span>
                <span className="font-mono font-bold text-white">${proof.amount.toFixed(2)}</span>
              </div>
            </div>

            {/* Actions */}
            {proof.status === 'pending' && (
              <div className="grid grid-cols-2 gap-2 p-4 pt-0">
                <button
                  onClick={() => {
                    setSelectedProof(proof);
                    setShowRejectModal(true);
                  }}
                  className="rounded-lg bg-rose-950/40 border border-rose-500/30 py-2 text-xs font-bold text-rose-300 hover:bg-rose-900/50"
                >
                  Reject
                </button>
                <button
                  onClick={() => handleApprove(proof.id)}
                  className="rounded-lg bg-emerald-600 py-2 text-xs font-bold text-white hover:bg-emerald-500"
                >
                  Approve & Fulfill
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Proof Lightbox Modal */}
      {selectedProof && !showRejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-700 bg-slate-900 p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-white">Payment Receipt Proof</h3>
                <span className="text-xs text-indigo-400 font-mono">
                  {selectedProof.orderNumber} • ${selectedProof.amount.toFixed(2)} ({selectedProof.paymentMethod})
                </span>
              </div>
              <button
                onClick={() => setSelectedProof(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="h-96 w-full rounded-xl overflow-hidden bg-black flex items-center justify-center">
              <img
                src={selectedProof.imageUrl}
                alt="Receipt Full"
                className="max-h-full max-w-full object-contain"
              />
            </div>

            {selectedProof.notes && (
              <p className="text-xs text-slate-300 bg-slate-950 p-3 rounded-lg border border-slate-800">
                <strong>Customer Notes:</strong> {selectedProof.notes}
              </p>
            )}

            {selectedProof.status === 'pending' && (
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  onClick={() => setShowRejectModal(true)}
                  className="rounded-lg bg-rose-600/30 border border-rose-500/30 px-4 py-2 text-xs font-bold text-rose-300 hover:bg-rose-600/50"
                >
                  Reject Proof
                </button>
                <button
                  onClick={() => {
                    handleApprove(selectedProof.id);
                    setSelectedProof(null);
                  }}
                  className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500"
                >
                  Approve Proof & Dispatch Credentials
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Reject Reason Modal */}
      {showRejectModal && selectedProof && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-700 bg-slate-900 p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white">Reject Payment Proof</h3>
            <p className="text-xs text-slate-400">
              Provide a reason to notify customer <span className="text-white font-bold">{selectedProof.customerName}</span> so they can re-upload valid bank confirmation.
            </p>

            <textarea
              required
              rows={3}
              value={rejectReason}
              onChange={e => setRejectReason(e.target.value)}
              placeholder="e.g. Transaction amount does not match order total ($89.99)..."
              className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-xs text-white"
            />

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowRejectModal(false)}
                className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-300"
              >
                Cancel
              </button>
              <button
                onClick={handleReject}
                className="rounded-lg bg-rose-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-rose-500"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
