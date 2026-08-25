import React, { useState } from 'react';
import {
  ShoppingCart,
  Heart,
  Eye,
  Star,
  Check,
  Zap,
  Shield,
  Clock
} from 'lucide-react';
import { Product, ProductVariant } from '../../types';
import { useStorefront } from './StorefrontContext';

interface StorefrontProductCardProps {
  product: Product;
  featured?: boolean;
}

export const StorefrontProductCard: React.FC<StorefrontProductCardProps> = ({ product, featured = false }) => {
  const {
    formatPrice,
    addToCart,
    toggleWishlist,
    isInWishlist,
    setQuickViewProduct,
    navigateToProduct,
  } = useStorefront();

  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    product.variants?.[0]?.id || 'std'
  );
  const [addedFeedback, setAddedFeedback] = useState(false);

  const selectedVariant: ProductVariant | undefined = product.variants?.find(v => v.id === selectedVariantId);
  const currentPrice = selectedVariant?.salePrice || selectedVariant?.price || product.salePrice || product.price;
  const originalPrice = selectedVariant?.price || product.price;
  const hasDiscount = originalPrice > currentPrice;
  const discountPercent = hasDiscount ? Math.round(((originalPrice - currentPrice) / originalPrice) * 100) : 0;
  const isSaved = isInWishlist(product.id);
  const isLowStock = product.stock > 0 && product.stock <= 15;
  const isOutOfStock = product.stock === 0 || product.availability === 'out_of_stock';

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart(product, selectedVariant, 1);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1500);
  };

  const handleQuickView = (e: React.MouseEvent) => {
    e.stopPropagation();
    setQuickViewProduct(product);
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  return (
    <div
      id={`product-card-${product.id}`}
      onClick={() => navigateToProduct(product.slug)}
      className="group relative bg-[#0b101d] border border-slate-800/90 hover:border-blue-500/60 rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl hover:shadow-blue-500/10 transition-all duration-300 flex flex-col cursor-pointer"
    >
      {/* 1. IMAGE CONTAINER */}
      <div className="relative aspect-[4/3] bg-slate-950 overflow-hidden">
        <img
          src={product.images?.[0] || undefined}
          alt={product.title}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        {!product.images?.[0] && <div className="flex h-full items-center justify-center text-xs text-slate-500">No image configured</div>}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b101d] via-transparent to-transparent opacity-80" />

        {/* Top Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 z-10">
          {hasDiscount && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-600/90 text-white font-black text-[10px] tracking-wide shadow-md">
              <Zap className="w-2.5 h-2.5 fill-white" />
              {discountPercent}% OFF
            </span>
          )}
          {product.category === 'Smart Projectors' && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-blue-600/90 text-white font-bold text-[9px] tracking-wider shadow-md">
              PROFIT RS 8,000
            </span>
          )}
          {product.isDigital && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-600/90 text-white font-bold text-[9px] shadow-md">
              <Zap className="w-2.5 h-2.5" />
              Instant Keys
            </span>
          )}
        </div>

        {/* Top Right Action Icons */}
        <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5 z-10">
          <button
            onClick={handleToggleWishlist}
            className={`p-2 rounded-full backdrop-blur-md transition-all ${
              isSaved
                ? 'bg-red-500 text-white shadow-lg shadow-red-500/30 scale-105'
                : 'bg-slate-900/80 text-slate-300 hover:text-red-400 hover:bg-slate-800'
            }`}
            title="Wishlist"
          >
            <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-white' : ''}`} />
          </button>
          <button
            onClick={handleQuickView}
            className="p-2 rounded-full bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-blue-400 backdrop-blur-md transition-colors"
            title="Quick View"
          >
            <Eye className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Stock / Availability Status Bottom overlay */}
        <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between text-[10px]">
          {isOutOfStock ? (
            <span className="px-2 py-0.5 rounded-full bg-red-950/80 border border-red-500/40 text-red-300 font-semibold">
              Out of Stock
            </span>
          ) : isLowStock ? (
            <span className="px-2 py-0.5 rounded-full bg-amber-950/80 border border-amber-500/40 text-amber-300 font-semibold flex items-center gap-1">
              <Clock className="w-2.5 h-2.5" />
              Only {product.stock} left!
            </span>
          ) : (
            <span className="px-2 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 font-semibold flex items-center gap-1">
              <Shield className="w-2.5 h-2.5" />
              Verified In Stock
            </span>
          )}
          <span className="text-slate-400 font-mono text-[9px] bg-slate-900/80 px-1.5 py-0.5 rounded">
            {product.brand}
          </span>
        </div>
      </div>

      {/* 2. CARD BODY */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Category & Rating */}
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-blue-400 font-semibold text-[11px] uppercase tracking-wider">
              {product.category}
            </span>
            <div className="flex items-center gap-1 text-amber-400">
              <Star className="w-3 h-3 fill-amber-400" />
              <span className="text-xs font-bold text-slate-200">5.0</span>
              <span className="text-[10px] text-slate-400">(48)</span>
            </div>
          </div>

          {/* Title */}
          <h3 className="text-sm font-bold text-white group-hover:text-blue-400 transition-colors line-clamp-2 leading-snug mb-2">
            {product.title}
          </h3>

          {/* Variant Selector Pills if multiple */}
          {product.variants && product.variants.length > 1 && (
            <div className="mb-3 flex flex-wrap gap-1" onClick={e => e.stopPropagation()}>
              {product.variants.map(v => (
                <button
                  key={v.id}
                  onClick={() => setSelectedVariantId(v.id)}
                  className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-colors ${
                    selectedVariantId === v.id
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-800/80 text-slate-400 hover:bg-slate-700 hover:text-white'
                  }`}
                >
                  {v.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 3. PRICE & ACTIONS */}
        <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2 mt-auto">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-base font-black text-white">
                {formatPrice(currentPrice)}
              </span>
              {hasDiscount && (
                <span className="text-xs text-slate-400 line-through">
                  {formatPrice(originalPrice)}
                </span>
              )}
            </div>
            <p className="text-[10px] text-slate-400">
              {product.isDigital ? 'Instant 24/7 Delivery' : 'Free Express Courier'}
            </p>
          </div>

          <button
            id={`add-to-cart-btn-${product.id}`}
            disabled={isOutOfStock}
            onClick={handleAddToCart}
            className={`px-3 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all shadow-md ${
              isOutOfStock
                ? 'bg-slate-800 text-slate-400 cursor-not-allowed'
                : addedFeedback
                ? 'bg-emerald-600 text-white shadow-emerald-600/30'
                : 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-600/30 hover:scale-105 active:scale-95'
            }`}
          >
            {addedFeedback ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Added</span>
              </>
            ) : (
              <>
                <ShoppingCart className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Add</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
