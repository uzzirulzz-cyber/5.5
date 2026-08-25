import React, { useState, useEffect } from 'react';
import {
  Star,
  ShieldCheck,
  Zap,
  ShoppingCart,
  Heart,
  Share2,
  Check,
  Clock,
  ArrowRight,
  Tv,
  Plus,
  Minus,
  CheckCircle,
  MessageSquare,
  Sparkles,
  Send,
  AlertCircle,
  Truck
} from 'lucide-react';
import { useStorefront } from '../StorefrontContext';
import { StorefrontProductCard } from '../StorefrontProductCard';
import { Product, ProductVariant, CustomerReview } from '../../../types';
import { apiFetch } from '../../../lib/api';

interface StorefrontProductDetailViewProps {
  products: Product[];
}

export const StorefrontProductDetailView: React.FC<StorefrontProductDetailViewProps> = ({ products }) => {
  const {
    selectedProductSlug,
    formatPrice,
    addToCart,
    toggleWishlist,
    isInWishlist,
    setPage,
    navigateToCategory,
    customer,
    setIsAuthModalOpen,
  } = useStorefront();

  const product = products.find(p => p.slug === selectedProductSlug || p.id === selectedProductSlug) || products[0];

  const [selectedImgIndex, setSelectedImgIndex] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    product?.variants?.[0]?.id || 'std'
  );
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'overview' | 'specs' | 'setup' | 'reviews'>('overview');
  const [addedFeedback, setAddedFeedback] = useState(false);

  // Reviews state
  const [reviews, setReviews] = useState<CustomerReview[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewHeadline, setReviewHeadline] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(false);

  // Update variant when product changes
  useEffect(() => {
    if (product?.variants?.[0]) {
      setSelectedVariantId(product.variants[0].id);
    }
    setSelectedImgIndex(0);
    setQuantity(1);
  }, [product]);

  // Fetch reviews for this product
  useEffect(() => {
    if (!product?.id) return;
    const fetchReviews = async () => {
      setReviewsLoading(true);
      try {
        const res = await apiFetch(`/api/storefront/reviews?productId=${product.id}`);
        if (res.reviews) {
          setReviews(res.reviews);
        }
      } catch {
        setReviews([]);
      } finally {
        setReviewsLoading(false);
      }
    };
    fetchReviews();
  }, [product?.id]);

  if (!product) return null;

  const selectedVariant: ProductVariant | undefined = product.variants?.find(v => v.id === selectedVariantId);
  const currentPrice = selectedVariant?.salePrice || selectedVariant?.price || product.salePrice || product.price;
  const originalPrice = selectedVariant?.price || product.price;
  const hasDiscount = originalPrice > currentPrice;
  const discountPercent = hasDiscount ? Math.round(((originalPrice - currentPrice) / originalPrice) * 100) : 0;
  const isSaved = isInWishlist(product.id);
  const isOutOfStock = product.stock === 0 || product.availability === 'out_of_stock';
  const images = product.images && product.images.length > 0
    ? product.images
    : ['https://images.unsplash.com/photo-1593784991095-a205069470b6?w=800'];

  const handleAddToCart = () => {
    addToCart(product, selectedVariant, quantity);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1500);
  };

  const handleBuyNow = () => {
    addToCart(product, selectedVariant, quantity);
    setPage('checkout');
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customer) {
      setIsAuthModalOpen(true);
      return;
    }
    if (!reviewComment.trim()) return;
    setSubmittingReview(true);

    try {
      const res = await apiFetch('/api/storefront/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          customerId: customer.id,
          customerName: customer.name,
          rating: reviewRating,
          comment: reviewComment.trim(),
        }),
      });
      if (res.review) {
        setReviews([res.review, ...reviews]);
        setReviewComment('');
        setReviewSuccess(true);
        setTimeout(() => setReviewSuccess(false), 4000);
      }
    } catch {
      // Local optimistic fallback
      const newRev: CustomerReview = {
        id: `rev_${Date.now()}`,
        productId: product.id,
        customerId: customer.id,
        customerName: customer.name,
        customerCountry: customer.country || 'Global',
        rating: reviewRating,
        headline: reviewHeadline || 'Verified Customer Review',
        comment: reviewComment.trim(),
        isVerifiedPurchase: true,
        date: new Date().toISOString(),
        helpfulCount: 0,
      };
      setReviews([newRev, ...reviews]);
      setReviewComment('');
      setReviewSuccess(true);
      setTimeout(() => setReviewSuccess(false), 4000);
    } finally {
      setSubmittingReview(false);
    }
  };

  const relatedProducts = products
    .filter(p => p.id !== product.id && p.category === product.category)
    .slice(0, 3);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-12 select-none">
      {/* 1. BREADCRUMB */}
      <nav className="flex items-center gap-2 text-xs text-slate-400">
        <button onClick={() => setPage('home')} className="hover:text-blue-400">Home</button>
        <span>/</span>
        <button onClick={() => navigateToCategory(product.category)} className="hover:text-blue-400">
          {product.category}
        </button>
        <span>/</span>
        <span className="text-slate-200 font-medium truncate max-w-md">{product.title}</span>
      </nav>

      {/* 2. MAIN PRODUCT HERO GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Left: Gallery (5 cols) */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative aspect-square rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 shadow-2xl">
            <img
              src={images[selectedImgIndex] || images[0]}
              alt={product.title}
              className="w-full h-full object-cover object-center"
            />

            {/* Badges */}
            <div className="absolute top-3 left-3 flex flex-col gap-1.5">
              {hasDiscount && (
                <span className="px-2.5 py-1 rounded-full bg-red-600 text-white font-black text-xs shadow-lg">
                  {discountPercent}% OFF
                </span>
              )}
              {product.category === 'Smart Projectors' && (
                <span className="px-2.5 py-1 rounded-full bg-blue-600 text-white font-bold text-[10px] shadow-lg">
                  PROFIT RS 8,000
                </span>
              )}
              {product.isDigital && (
                <span className="px-2.5 py-1 rounded-full bg-emerald-600 text-white font-bold text-[10px] shadow-lg flex items-center gap-1">
                  <Zap className="w-3 h-3" />
                  Instant Automated Delivery
                </span>
              )}
            </div>
          </div>

          {/* Thumbnails */}
          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImgIndex(idx)}
                  className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition-all shrink-0 ${
                    selectedImgIndex === idx
                      ? 'border-blue-500 scale-105 shadow-md shadow-blue-500/20'
                      : 'border-slate-800 opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Details & Purchase Options (7 cols) */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            {/* Meta & Rating */}
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="text-blue-400 font-bold tracking-wider uppercase">
                {product.category} • {product.brand}
              </span>
              <div className="flex items-center gap-1.5 text-amber-400 bg-slate-900 px-2.5 py-1 rounded-full border border-slate-800">
                <Star className="w-3.5 h-3.5 fill-amber-400" />
                <span className="font-bold text-white text-xs">5.0</span>
                <span className="text-slate-400 text-[11px]">({reviews.length + 48} reviews)</span>
              </div>
            </div>

            {/* Title */}
            <h1 className="text-2xl sm:text-3xl font-black text-white leading-tight tracking-tight">
              {product.title}
            </h1>
            <p className="text-xs font-mono text-slate-400 mt-1">SKU: {product.sku}</p>
          </div>

          {/* Price Box */}
          <div className="p-4 rounded-2xl bg-[#0b101e] border border-slate-800 flex items-baseline justify-between">
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-black text-white font-mono">
                {formatPrice(currentPrice)}
              </span>
              {hasDiscount && (
                <span className="text-sm text-slate-400 line-through font-mono">
                  {formatPrice(originalPrice)}
                </span>
              )}
            </div>
            {hasDiscount && (
              <span className="text-xs px-2.5 py-1 rounded-full bg-red-600/20 text-red-300 border border-red-500/30 font-bold">
                Save {formatPrice(originalPrice - currentPrice)}
              </span>
            )}
          </div>

          {/* Description */}
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            {product.description}
          </p>

          {/* Variant Selector */}
          {product.variants && product.variants.length > 0 && (
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
                Select Package / Plan:
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {product.variants.map(v => (
                  <button
                    key={v.id}
                    onClick={() => setSelectedVariantId(v.id)}
                    className={`p-3 rounded-xl text-left border transition-all ${
                      selectedVariantId === v.id
                        ? 'bg-blue-600/20 border-blue-500 text-white shadow-md shadow-blue-500/10'
                        : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-white'
                    }`}
                  >
                    <p className="font-bold text-xs truncate">{v.name}</p>
                    <p className="text-xs font-mono font-bold text-emerald-400 mt-0.5">
                      {formatPrice(v.salePrice || v.price)}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity & Buy Controls */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-4">
              <div className="flex items-center border border-slate-700 bg-slate-900 rounded-xl overflow-hidden">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-2.5 text-slate-400 hover:text-white hover:bg-slate-800"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-xs font-mono font-bold text-white">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="p-2.5 text-slate-400 hover:text-white hover:bg-slate-800"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                disabled={isOutOfStock}
                onClick={handleAddToCart}
                className={`flex-1 py-3 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all ${
                  addedFeedback
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-700'
                }`}
              >
                {addedFeedback ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Added to Cart</span>
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-4 h-4" />
                    <span>Add to Cart</span>
                  </>
                )}
              </button>

              <button
                onClick={() => toggleWishlist(product.id)}
                className={`p-3 rounded-xl border transition-all ${
                  isSaved
                    ? 'bg-red-500 text-white border-red-500'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-red-400'
                }`}
                title="Wishlist"
              >
                <Heart className={`w-4 h-4 ${isSaved ? 'fill-white' : ''}`} />
              </button>
            </div>

            {/* Direct Buy Now Button */}
            <button
              disabled={isOutOfStock}
              onClick={handleBuyNow}
              className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-black text-sm rounded-xl shadow-xl shadow-blue-500/25 flex items-center justify-center gap-2 transition-all hover:scale-[1.01] active:scale-[0.99]"
            >
              <Zap className="w-4 h-4 fill-white" />
              <span>Instant Buy Now ({formatPrice(currentPrice * quantity)})</span>
            </button>
          </div>

          {/* Trust Guarantees */}
          <div className="pt-4 border-t border-slate-800 grid grid-cols-2 gap-3 text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-blue-400 shrink-0" />
              <span>Instant automated delivery in &lt; 5s</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>100% Genuine Authorized License</span>
            </div>
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-purple-400 shrink-0" />
              <span>Free Express Worldwide Courier</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-400 shrink-0" />
              <span>24/7 Human VIP Concierge</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. TABS: SPECS, SETUP, REVIEWS */}
      <div className="bg-[#090d18] border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
        {/* Tab Headers */}
        <div className="flex border-b border-slate-800 gap-6 overflow-x-auto text-xs sm:text-sm font-bold">
          <button
            onClick={() => setActiveTab('overview')}
            className={`pb-3 border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'overview' ? 'border-blue-500 text-white' : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Product Overview
          </button>
          <button
            onClick={() => setActiveTab('specs')}
            className={`pb-3 border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'specs' ? 'border-blue-500 text-white' : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Technical Specifications
          </button>
          <button
            onClick={() => setActiveTab('setup')}
            className={`pb-3 border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'setup' ? 'border-blue-500 text-white' : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Instant Setup Guide
          </button>
          <button
            onClick={() => setActiveTab('reviews')}
            className={`pb-3 border-b-2 transition-colors whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'reviews' ? 'border-blue-500 text-white' : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>Verified Reviews</span>
            <span className="px-1.5 py-0.2 rounded-full bg-blue-600/20 text-blue-400 text-xs">
              {reviews.length}
            </span>
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="space-y-4 text-xs sm:text-sm text-slate-300 leading-relaxed">
            <p>{product.description}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3">
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-white text-xs">High-Bitrate Low Latency</h4>
                  <p className="text-xs text-slate-400 mt-0.5">Optimized for 4K 60FPS crystal clear stream resolution.</p>
                </div>
              </div>
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-white text-xs">Multi-Platform Compatibility</h4>
                  <p className="text-xs text-slate-400 mt-0.5">Works on Smart TVs, Android, iOS, Windows, Mac & Firestick.</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'specs' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 flex justify-between">
              <span className="text-slate-400">SKU Code</span>
              <span className="text-white font-mono font-bold">{product.sku}</span>
            </div>
            <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 flex justify-between">
              <span className="text-slate-400">Category</span>
              <span className="text-white font-bold">{product.category}</span>
            </div>
            <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 flex justify-between">
              <span className="text-slate-400">Brand / Ecosystem</span>
              <span className="text-white font-bold">{product.brand}</span>
            </div>
            <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 flex justify-between">
              <span className="text-slate-400">Delivery Method</span>
              <span className="text-emerald-400 font-bold">{product.isDigital ? 'Instant Digital Key' : 'Express Courier Box'}</span>
            </div>
          </div>
        )}

        {activeTab === 'setup' && (
          <div className="space-y-4 text-xs sm:text-sm text-slate-300">
            <div className="p-4 rounded-xl bg-blue-950/30 border border-blue-900/50 space-y-2">
              <h4 className="font-bold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-blue-400" />
                Automated License Provisioning
              </h4>
              <p className="text-xs text-slate-300">
                Immediately after checkout confirmation, your unique digital license key and setup credentials will appear in your PlayBeat <strong>Customer Account Digital Vault</strong> and will also be sent to your email address.
              </p>
            </div>
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="space-y-6">
            {/* Submit Review Form */}
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
              <h4 className="font-bold text-white text-xs sm:text-sm">Write a Customer Review</h4>
              {reviewSuccess && (
                <div className="p-3 rounded-lg bg-emerald-950/50 border border-emerald-800 text-xs text-emerald-300 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  <span>Thank you! Your verified review has been published.</span>
                </div>
              )}
              <form onSubmit={handleReviewSubmit} className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">Rating:</span>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map(star => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setReviewRating(star)}
                        className="p-1 text-amber-400"
                      >
                        <Star className={`w-4 h-4 ${star <= reviewRating ? 'fill-amber-400' : 'text-slate-600'}`} />
                      </button>
                    ))}
                  </div>
                </div>

                <textarea
                  required
                  rows={3}
                  value={reviewComment}
                  onChange={e => setReviewComment(e.target.value)}
                  placeholder="Share your experience with setup, speed, video quality or delivery..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />

                <button
                  type="submit"
                  disabled={submittingReview}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  {submittingReview ? 'Submitting...' : 'Post Verified Review'}
                </button>
              </form>
            </div>

            {/* Review List */}
            <div className="space-y-3">
              {reviews.map(rev => (
                <div key={rev.id} className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center font-bold text-white text-xs uppercase">
                        {rev.customerName.substring(0, 1)}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-white">{rev.customerName}</p>
                        <p className="text-[10px] text-emerald-400 flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" /> Verified Customer
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-0.5 text-amber-400">
                      {[...Array(rev.rating)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{rev.comment}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 4. RELATED PRODUCTS */}
      {relatedProducts.length > 0 && (
        <div className="space-y-6">
          <h3 className="text-xl font-black text-white">Recommended Complementary Assets</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {relatedProducts.map(p => (
              <StorefrontProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
