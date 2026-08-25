import React, { useState } from 'react';
import {
  CreditCard,
  Lock,
  ShieldCheck,
  Zap,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  Truck,
  Building,
  Smartphone,
  Sparkles,
  HelpCircle
} from 'lucide-react';
import { useStorefront } from '../StorefrontContext';
import { apiFetch } from '../../../lib/api';

export const StorefrontCheckoutView: React.FC = () => {
  const {
    cart,
    clearCart,
    cartSubtotalUsd,
    formatPrice,
    appliedCoupon,
    couponDiscountUsd,
    customer,
    loginCustomer,
    setSelectedOrder,
    setPage,
  } = useStorefront();

  // Customer & Shipping Form State
  const [customerName, setCustomerName] = useState(customer?.name || 'David Miller');
  const [customerEmail, setCustomerEmail] = useState(customer?.email || 'david.miller@gmail.com');
  const [customerPhone, setCustomerPhone] = useState(customer?.phone || '+1 555 0192');
  const [country, setCountry] = useState(customer?.country || 'United States');
  const [shippingAddress, setShippingAddress] = useState('742 Evergreen Terrace, Springfield, OR 97477');
  const [selectedGateway, setSelectedGateway] = useState<string>('stripe');
  const [paymentAccountRef, setPaymentAccountRef] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasPhysicalProducts = cart.some(item => !item.isDigital);
  const finalTotalUsd = Math.max(0, cartSubtotalUsd - couponDiscountUsd);

  if (cart.length === 0) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <p className="text-white font-bold text-lg">Your cart is empty</p>
        <button
          onClick={() => setPage('shop')}
          className="px-4 py-2 bg-blue-600 text-white rounded-xl font-bold text-xs"
        >
          Return to Shop
        </button>
      </div>
    );
  }

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerEmail || !customerName) {
      setError('Please provide your full name and email address.');
      return;
    }
    if (!agreeTerms) {
      setError('Please agree to the digital delivery terms.');
      return;
    }

    setProcessing(true);
    setError(null);

    try {
      const payload = {
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim(),
        customerPhone: customerPhone.trim(),
        country,
        shippingAddress: hasPhysicalProducts ? shippingAddress.trim() : undefined,
        items: cart.map(item => ({
          productId: item.productId,
          variantId: item.variantId,
          quantity: item.quantity,
          unitPrice: item.price,
        })),
        couponCode: appliedCoupon?.code,
        paymentGateway: selectedGateway,
        paymentRef: paymentAccountRef || `TXN_${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
      };

      const res = await apiFetch('/api/storefront/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.order) {
        if (res.customer && !customer) {
          loginCustomer(res.customer);
        }
        setSelectedOrder(res.order);
        clearCart();
        setPage('order_confirmation');
      } else {
        throw new Error(res.message || 'Failed to place order.');
      }
    } catch (err: any) {
      setError(err.message || 'Payment or order processing failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 select-none">
      <div className="text-center max-w-xl mx-auto mb-8 space-y-1">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 text-xs font-bold">
          <Lock className="w-3.5 h-3.5" /> 256-Bit SSL Encrypted Secure Checkout
        </span>
        <h1 className="text-2xl sm:text-3xl font-black text-white">Complete Your Order</h1>
        <p className="text-xs text-slate-400">
          Instant digital credentials will be dispatched to your account vault upon payment confirmation.
        </p>
      </div>

      {error && (
        <div className="max-w-2xl mx-auto mb-6 p-4 rounded-xl bg-red-950/50 border border-red-800 text-xs text-red-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handlePlaceOrder}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Customer & Payment Details (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            {/* 1. Customer Info */}
            <div className="p-6 rounded-2xl bg-[#0b101e] border border-slate-800 space-y-4 shadow-xl">
              <h2 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs">1</span>
                Customer & Contact Details
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={e => setCustomerName(e.target.value)}
                    placeholder="e.g. David Miller"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">Email (For Vault Dispatch)</label>
                  <input
                    type="email"
                    required
                    value={customerEmail}
                    onChange={e => setCustomerEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">Phone Number (WhatsApp)</label>
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={e => setCustomerPhone(e.target.value)}
                    placeholder="+1 555 0192"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">Country</label>
                  <select
                    value={country}
                    onChange={e => setCountry(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-2 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                  >
                    <option value="United States">United States</option>
                    <option value="Pakistan">Pakistan</option>
                    <option value="United Arab Emirates">United Arab Emirates</option>
                    <option value="United Kingdom">United Kingdom</option>
                    <option value="Saudi Arabia">Saudi Arabia</option>
                    <option value="Germany">Germany</option>
                    <option value="Canada">Canada</option>
                  </select>
                </div>
              </div>

              {/* Physical Shipping Address if hardware is in cart */}
              {hasPhysicalProducts && (
                <div className="pt-2 border-t border-slate-800">
                  <div className="flex items-center gap-1.5 text-xs text-amber-400 font-bold mb-2">
                    <Truck className="w-4 h-4" />
                    <span>Physical Hardware Courier Delivery Address:</span>
                  </div>
                  <textarea
                    rows={2}
                    required
                    value={shippingAddress}
                    onChange={e => setShippingAddress(e.target.value)}
                    placeholder="House/Street, Area, City, Postal Code"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>
              )}
            </div>

            {/* 2. Payment Gateway Selection */}
            <div className="p-6 rounded-2xl bg-[#0b101e] border border-slate-800 space-y-4 shadow-xl">
              <h2 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs">2</span>
                Select Payment Method
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Stripe */}
                <label
                  onClick={() => setSelectedGateway('stripe')}
                  className={`p-4 rounded-xl border flex flex-col justify-between cursor-pointer transition-all ${
                    selectedGateway === 'stripe'
                      ? 'bg-blue-600/10 border-blue-500 shadow-md shadow-blue-500/10'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-blue-400" />
                      <span className="text-xs font-bold text-white">Stripe / Credit Card</span>
                    </div>
                    <input
                      type="radio"
                      name="payment_gw"
                      checked={selectedGateway === 'stripe'}
                      onChange={() => setSelectedGateway('stripe')}
                      className="accent-blue-500"
                    />
                  </div>
                  <p className="text-[11px] text-slate-400">Visa, Mastercard, Amex, Apple Pay (Global Instant)</p>
                </label>

                {/* JazzCash */}
                <label
                  onClick={() => setSelectedGateway('jazzcash')}
                  className={`p-4 rounded-xl border flex flex-col justify-between cursor-pointer transition-all ${
                    selectedGateway === 'jazzcash'
                      ? 'bg-amber-600/10 border-amber-500 shadow-md'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Smartphone className="w-4 h-4 text-amber-400" />
                      <span className="text-xs font-bold text-white">JazzCash Mobile Wallet</span>
                    </div>
                    <input
                      type="radio"
                      name="payment_gw"
                      checked={selectedGateway === 'jazzcash'}
                      onChange={() => setSelectedGateway('jazzcash')}
                      className="accent-amber-500"
                    />
                  </div>
                  <p className="text-[11px] text-slate-400">Instant PKR payment via JazzCash mobile account or voucher</p>
                </label>

                {/* EasyPaisa */}
                <label
                  onClick={() => setSelectedGateway('easypaisa')}
                  className={`p-4 rounded-xl border flex flex-col justify-between cursor-pointer transition-all ${
                    selectedGateway === 'easypaisa'
                      ? 'bg-emerald-600/10 border-emerald-500 shadow-md'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Smartphone className="w-4 h-4 text-emerald-400" />
                      <span className="text-xs font-bold text-white">EasyPaisa Account</span>
                    </div>
                    <input
                      type="radio"
                      name="payment_gw"
                      checked={selectedGateway === 'easypaisa'}
                      onChange={() => setSelectedGateway('easypaisa')}
                      className="accent-emerald-500"
                    />
                  </div>
                  <p className="text-[11px] text-slate-400">Direct mobile wallet or OTP approval</p>
                </label>

                {/* Lemon Squeezy / Bank Wire */}
                <label
                  onClick={() => setSelectedGateway('lemonsqueezy')}
                  className={`p-4 rounded-xl border flex flex-col justify-between cursor-pointer transition-all ${
                    selectedGateway === 'lemonsqueezy'
                      ? 'bg-purple-600/10 border-purple-500 shadow-md'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Building className="w-4 h-4 text-purple-400" />
                      <span className="text-xs font-bold text-white">Lemon Squeezy / Wire</span>
                    </div>
                    <input
                      type="radio"
                      name="payment_gw"
                      checked={selectedGateway === 'lemonsqueezy'}
                      onChange={() => setSelectedGateway('lemonsqueezy')}
                      className="accent-purple-500"
                    />
                  </div>
                  <p className="text-[11px] text-slate-400">International Merchant of Record & Wire</p>
                </label>
              </div>

              {/* Gateway input details */}
              <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
                <label className="text-xs font-bold text-slate-300 block">
                  {selectedGateway === 'stripe'
                    ? 'Credit / Debit Card Number (Auto-simulated for test)'
                    : selectedGateway === 'jazzcash'
                    ? 'JazzCash Account / Mobile Number'
                    : selectedGateway === 'easypaisa'
                    ? 'EasyPaisa Mobile Number'
                    : 'Account / Reference Identifier'}
                </label>
                <input
                  type="text"
                  value={paymentAccountRef}
                  onChange={e => setPaymentAccountRef(e.target.value)}
                  placeholder={
                    selectedGateway === 'stripe'
                      ? '4242 •••• •••• 4242 (Instant auto-approval)'
                      : '0300 1234567'
                  }
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 font-mono focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Right: Order Review & Submit (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 rounded-2xl bg-[#0b101e] border border-slate-800 space-y-4 shadow-xl">
              <h2 className="text-sm font-black text-white uppercase tracking-wider pb-3 border-b border-slate-800">
                Order Review ({cart.length} items)
              </h2>

              {/* Mini Item List */}
              <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                {cart.map(item => (
                  <div key={`${item.productId}-${item.variantId}`} className="flex items-center justify-between text-xs gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <img src={item.productImage} alt="" className="w-10 h-10 object-cover rounded-lg border border-slate-800 shrink-0" />
                      <div className="min-w-0">
                        <p className="font-bold text-white truncate">{item.productTitle}</p>
                        <p className="text-[11px] text-blue-400">{item.variantName} × {item.quantity}</p>
                      </div>
                    </div>
                    <span className="font-mono font-bold text-slate-200 shrink-0">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Price totals */}
              <div className="space-y-2 pt-3 border-t border-slate-800 text-xs text-slate-400">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-mono text-slate-200">{formatPrice(cartSubtotalUsd)}</span>
                </div>
                {couponDiscountUsd > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Discount ({appliedCoupon?.code})</span>
                    <span className="font-mono font-bold">-{formatPrice(couponDiscountUsd)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Delivery SLA</span>
                  <span className="text-emerald-400 font-bold">Instant &lt; 5s Automated</span>
                </div>

                <div className="flex justify-between text-base font-black text-white pt-3 border-t border-slate-800">
                  <span>Total Amount Due</span>
                  <span className="font-mono text-xl text-emerald-400">
                    {formatPrice(finalTotalUsd)}
                  </span>
                </div>
              </div>

              {/* Terms Checkbox */}
              <label className="flex items-start gap-2.5 text-xs text-slate-300 cursor-pointer pt-2">
                <input
                  type="checkbox"
                  required
                  checked={agreeTerms}
                  onChange={e => setAgreeTerms(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-700 bg-slate-950 text-blue-600 focus:ring-0 cursor-pointer mt-0.5"
                />
                <span className="leading-snug">
                  I understand that digital passes & license keys are generated immediately and stored in my 24/7 Digital Vault.
                </span>
              </label>

              {/* Place Order CTA */}
              <button
                id="place-order-submit-btn"
                type="submit"
                disabled={processing}
                className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-50 text-white font-black text-sm rounded-xl shadow-xl shadow-blue-500/25 flex items-center justify-center gap-2 transition-all hover:scale-[1.01] active:scale-[0.99]"
              >
                {processing ? (
                  <>
                    <Sparkles className="w-4 h-4 animate-spin" />
                    <span>Authorizing & Assigning Keys...</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>Pay {formatPrice(finalTotalUsd)} & Dispatch Keys</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
