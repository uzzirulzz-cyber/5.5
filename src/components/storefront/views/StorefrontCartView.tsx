import React, { useState } from 'react';
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ShieldCheck,
  Zap,
  Tag,
  CheckCircle,
  AlertCircle,
  ArrowLeft
} from 'lucide-react';
import { useStorefront } from '../StorefrontContext';
import { apiFetch } from '../../../lib/api';

export const StorefrontCartView: React.FC = () => {
  const {
    cart,
    updateCartQty,
    removeFromCart,
    clearCart,
    cartSubtotalUsd,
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

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4 select-none">
        <div className="w-20 h-20 rounded-3xl bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto text-slate-500 shadow-xl">
          <ShoppingCart className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-black text-white">Your Cart is Currently Empty</h2>
        <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto">
          Explore our collection of 4K laser smart projectors, instant IPTV keys, AI developer workspaces, and gaming passes.
        </p>
        <button
          onClick={() => setPage('shop')}
          className="mt-4 px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs sm:text-sm rounded-xl shadow-xl shadow-blue-500/20 inline-flex items-center gap-2 transition-all"
        >
          <span>Explore All Assets</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8 select-none">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">Shopping Cart</h1>
          <p className="text-xs text-slate-400 mt-1">Review your selected digital assets and cinema hardware.</p>
        </div>
        <button
          onClick={clearCart}
          className="text-xs text-red-400 hover:underline flex items-center gap-1 font-semibold"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Clear Cart
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Items List (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          {cart.map(item => (
            <div
              key={`${item.productId}-${item.variantId}`}
              className="p-4 rounded-2xl bg-[#0b101e] border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg"
            >
              <div className="flex items-center gap-4 min-w-0">
                <img
                  src={item.productImage}
                  alt={item.productTitle}
                  className="w-16 h-16 rounded-xl object-cover border border-slate-800 bg-slate-950 shrink-0"
                />
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-white line-clamp-1">{item.productTitle}</h3>
                  <p className="text-xs text-blue-400 font-medium mt-0.5">
                    Plan / Variant: {item.variantName}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {item.isDigital ? '⚡ Instant Automated Delivery' : '📦 Free Express Courier'}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-800/80">
                {/* Quantity Spinner */}
                <div className="flex items-center border border-slate-700 bg-slate-900 rounded-xl overflow-hidden">
                  <button
                    onClick={() => updateCartQty(item.productId, item.variantId, item.quantity - 1)}
                    className="p-2 text-slate-400 hover:text-white hover:bg-slate-800"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-3 text-xs font-mono font-bold text-white">{item.quantity}</span>
                  <button
                    onClick={() => updateCartQty(item.productId, item.variantId, item.quantity + 1)}
                    className="p-2 text-slate-400 hover:text-white hover:bg-slate-800"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Price */}
                <div className="text-right min-w-[80px]">
                  <p className="text-sm font-black text-white font-mono">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                  <p className="text-[10px] text-slate-400">
                    {formatPrice(item.price)} each
                  </p>
                </div>

                {/* Remove button */}
                <button
                  onClick={() => removeFromCart(item.productId, item.variantId)}
                  className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-lg transition-colors"
                  title="Remove"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}

          <button
            onClick={() => setPage('shop')}
            className="flex items-center gap-2 text-xs font-bold text-blue-400 hover:text-blue-300 pt-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Continue Shopping</span>
          </button>
        </div>

        {/* Right: Summary Box (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-6 rounded-2xl bg-[#0b101e] border border-slate-800 space-y-4 shadow-xl">
            <h2 className="text-base font-black text-white pb-3 border-b border-slate-800">
              Order Summary
            </h2>

            {/* Coupon input */}
            <div>
              {appliedCoupon ? (
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-950/40 border border-emerald-800 text-xs text-emerald-300">
                  <div className="flex items-center gap-2 font-bold">
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                    <span>"{appliedCoupon.code}" applied</span>
                  </div>
                  <button onClick={removeCoupon} className="text-red-400 hover:underline text-[10px]">
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="space-y-2">
                  <div className="relative">
                    <Tag className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={couponCodeInput}
                      onChange={e => setCouponCodeInput(e.target.value.toUpperCase())}
                      placeholder="Coupon (e.g. PLAYBEAT15)"
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 uppercase focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={couponLoading || !couponCodeInput}
                    className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-xl text-xs transition-colors disabled:opacity-50"
                  >
                    {couponLoading ? 'Validating...' : 'Apply Coupon'}
                  </button>
                </form>
              )}

              {couponError && (
                <p className="text-[11px] text-red-400 mt-2 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {couponError}
                </p>
              )}
            </div>

            {/* Calculations */}
            <div className="space-y-2 pt-2 border-t border-slate-800 text-xs text-slate-400">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-mono text-slate-200 font-bold">{formatPrice(cartSubtotalUsd)}</span>
              </div>
              {couponDiscountUsd > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>Coupon Discount</span>
                  <span className="font-mono font-bold">-{formatPrice(couponDiscountUsd)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Automated Dispatch</span>
                <span className="text-emerald-400 font-bold">FREE ($0.00)</span>
              </div>

              <div className="flex justify-between text-base font-black text-white pt-3 border-t border-slate-800">
                <span>Grand Total</span>
                <span className="font-mono text-xl text-emerald-400">
                  {formatPrice(finalTotalUsd)}
                </span>
              </div>
            </div>

            {/* Checkout CTA */}
            <button
              id="cart-proceed-checkout-btn"
              onClick={() => setPage('checkout')}
              className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-black text-sm rounded-xl flex items-center justify-center gap-2 shadow-xl shadow-blue-500/25 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
