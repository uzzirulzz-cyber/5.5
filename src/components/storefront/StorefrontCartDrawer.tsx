import React, { useState } from 'react';
import {
  X,
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ShieldCheck,
  Zap,
  Tag,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { useStorefront } from './StorefrontContext';
import { apiFetch } from '../../lib/api';

export const StorefrontCartDrawer: React.FC = () => {
  const {
    isCartDrawerOpen,
    setIsCartDrawerOpen,
    cart,
    updateCartQty,
    removeFromCart,
    clearCart,
    cartSubtotalUsd,
    cartTotalCount,
    formatPrice,
    appliedCoupon,
    couponDiscountUsd,
    applyCoupon,
    removeCoupon,
    setPage,
  } = useStorefront();

  const [couponCodeInput, setCouponCodeInput] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState<string | null>(null);

  if (!isCartDrawerOpen) return null;

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCodeInput.trim()) return;
    setCouponLoading(true);
    setCouponError(null);

    try {
      const res = await apiFetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: couponCodeInput.trim(), orderAmount: cartSubtotalUsd }),
      });
      if (res.valid) {
        applyCoupon(res.coupon, res.discount);
        setCouponCodeInput('');
      } else {
        setCouponError(res.message || 'Invalid coupon code.');
      }
    } catch (err: any) {
      setCouponError(err.message || 'Failed to validate coupon.');
    } finally {
      setCouponLoading(false);
    }
  };

  const finalTotalUsd = Math.max(0, cartSubtotalUsd - couponDiscountUsd);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden select-none">
      {/* Backdrop */}
      <div
        onClick={() => setIsCartDrawerOpen(false)}
        className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm transition-opacity"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#090d16] border-l border-slate-800 text-white shadow-2xl flex flex-col">
          {/* Header */}
          <div className="p-4 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-blue-400" />
              <h2 className="text-base font-bold text-white">Your Cart ({cartTotalCount})</h2>
            </div>
            <button
              onClick={() => setIsCartDrawerOpen(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Delivery & Trust banner */}
          <div className="bg-blue-950/40 border-b border-blue-900/40 px-4 py-2 flex items-center gap-2 text-xs text-blue-300">
            <Zap className="w-4 h-4 text-amber-400 shrink-0" />
            <span>Instant automated delivery on all digital passes & keys</span>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3 text-slate-400">
                <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-600">
                  <ShoppingCart className="w-8 h-8" />
                </div>
                <p className="text-white font-bold text-base">Your cart is empty</p>
                <p className="text-xs max-w-xs">
                  Discover 4K Laser Projectors, high-bitrate IPTV streams, and AI Pro suites in the store.
                </p>
                <button
                  onClick={() => {
                    setIsCartDrawerOpen(false);
                    setPage('shop');
                  }}
                  className="mt-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-500/20"
                >
                  Explore Products
                </button>
              </div>
            ) : (
              cart.map(item => (
                <div
                  key={`${item.productId}-${item.variantId}`}
                  className="p-3 bg-slate-900/90 border border-slate-800 rounded-xl flex gap-3 items-center justify-between"
                >
                  <img
                    src={item.productImage}
                    alt={item.productTitle}
                    className="w-14 h-14 object-cover rounded-lg border border-slate-800 bg-slate-950 shrink-0"
                  />

                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-white line-clamp-1">{item.productTitle}</p>
                    <p className="text-[11px] text-blue-400 font-medium">Variant: {item.variantName}</p>
                    <p className="text-xs font-mono font-bold text-slate-200 mt-1">
                      {formatPrice(item.price)}
                    </p>
                  </div>

                  {/* Quantity & Remove */}
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <button
                      onClick={() => removeFromCart(item.productId, item.variantId)}
                      className="text-slate-400 hover:text-red-400 transition-colors p-1"
                      title="Remove item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                    <div className="flex items-center border border-slate-700 bg-slate-950 rounded-lg overflow-hidden">
                      <button
                        onClick={() => updateCartQty(item.productId, item.variantId, item.quantity - 1)}
                        className="px-2 py-1 text-slate-400 hover:text-white hover:bg-slate-800 text-xs"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2 text-xs font-mono font-bold text-white">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateCartQty(item.productId, item.variantId, item.quantity + 1)}
                        className="px-2 py-1 text-slate-400 hover:text-white hover:bg-slate-800 text-xs"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Cart Footer */}
          {cart.length > 0 && (
            <div className="p-4 border-t border-slate-800 bg-[#070b13] space-y-3">
              {/* Coupon Form */}
              {appliedCoupon ? (
                <div className="flex items-center justify-between p-2 rounded-lg bg-emerald-950/40 border border-emerald-800 text-xs text-emerald-300">
                  <div className="flex items-center gap-1.5 font-bold">
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                    <span>Coupon "{appliedCoupon.code}" Applied</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold">-{formatPrice(couponDiscountUsd)}</span>
                    <button onClick={removeCoupon} className="text-red-400 hover:underline text-[10px]">
                      Remove
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                    <input
                      type="text"
                      value={couponCodeInput}
                      onChange={e => setCouponCodeInput(e.target.value.toUpperCase())}
                      placeholder="Coupon (e.g. PLAYBEAT15)"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-8 pr-2 py-1.5 text-xs text-white uppercase placeholder-slate-400 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={couponLoading || !couponCodeInput}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-lg text-xs transition-colors disabled:opacity-50"
                  >
                    {couponLoading ? '...' : 'Apply'}
                  </button>
                </form>
              )}

              {couponError && (
                <p className="text-[11px] text-red-400 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {couponError}
                </p>
              )}

              {/* Subtotal breakdown */}
              <div className="space-y-1.5 text-xs text-slate-400 pt-1">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-mono text-slate-200">{formatPrice(cartSubtotalUsd)}</span>
                </div>
                {couponDiscountUsd > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Discount</span>
                    <span className="font-mono">-{formatPrice(couponDiscountUsd)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-bold text-white pt-2 border-t border-slate-800">
                  <span>Estimated Total</span>
                  <span className="font-mono text-base text-emerald-400 font-black">
                    {formatPrice(finalTotalUsd)}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-1">
                <button
                  id="drawer-checkout-btn"
                  onClick={() => {
                    setIsCartDrawerOpen(false);
                    setPage('checkout');
                  }}
                  className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-black text-sm rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  onClick={() => {
                    setIsCartDrawerOpen(false);
                    setPage('cart');
                  }}
                  className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 font-semibold text-xs rounded-xl border border-slate-700 transition-colors"
                >
                  View Full Cart & Summary
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
