import React, { useState } from 'react';
import {
  X,
  Star,
  ShieldCheck,
  Zap,
  ShoppingCart,
  Check,
  Clock,
  ArrowRight,
  Tv,
  Plus,
  Minus
} from 'lucide-react';
import { useStorefront } from './StorefrontContext';
import { ProductVariant } from '../../types';

export const StorefrontQuickViewModal: React.FC = () => {
  const {
    quickViewProduct,
    setQuickViewProduct,
    formatPrice,
    addToCart,
    setPage,
    navigateToProduct,
  } = useStorefront();

  if (!quickViewProduct) return null;

  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    quickViewProduct.variants?.[0]?.id || 'std'
  );
  const [selectedImgIndex, setSelectedImgIndex] = useState<number>(0);
  const [quantity, setQuantity] = useState<number>(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const selectedVariant: ProductVariant | undefined = quickViewProduct.variants?.find(v => v.id === selectedVariantId);
  const currentPrice = selectedVariant?.salePrice || selectedVariant?.price || quickViewProduct.salePrice || quickViewProduct.price;
  const originalPrice = selectedVariant?.price || quickViewProduct.price;
  const hasDiscount = originalPrice > currentPrice;
  const isOutOfStock = quickViewProduct.stock === 0 || quickViewProduct.availability === 'out_of_stock';
  const images = quickViewProduct.images && quickViewProduct.images.length > 0
    ? quickViewProduct.images
    : ['https://images.unsplash.com/photo-1593784991095-a205069470b6?w=800'];

  const handleAddToCart = () => {
    addToCart(quickViewProduct, selectedVariant, quantity);
    setAddedFeedback(true);
    setTimeout(() => {
      setAddedFeedback(false);
      setQuickViewProduct(null);
    }, 800);
  };

  const handleBuyNow = () => {
    addToCart(quickViewProduct, selectedVariant, quantity);
    setQuickViewProduct(null);
    setPage('checkout');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto p-4 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm">
      <div
        id="quick-view-dialog"
        className="relative w-full max-w-3xl bg-[#090d16] border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden text-white animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Close Button */}
        <button
          onClick={() => setQuickViewProduct(null)}
          className="absolute top-4 right-4 z-10 p-1.5 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Left: Image Gallery */}
          <div className="p-6 bg-slate-950/60 flex flex-col justify-between border-b md:border-b-0 md:border-r border-slate-800">
            <div className="aspect-square rounded-xl overflow-hidden border border-slate-800 bg-slate-900 mb-4">
              <img
                src={images[selectedImgIndex] || images[0]}
                alt={quickViewProduct.title}
                className="w-full h-full object-cover object-center"
              />
            </div>

            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImgIndex(idx)}
                    className={`w-14 h-14 rounded-lg overflow-hidden border-2 transition-all shrink-0 ${
                      selectedImgIndex === idx ? 'border-blue-500 scale-105' : 'border-slate-800 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Product Details & Variant Select */}
          <div className="p-6 flex flex-col justify-between space-y-4">
            <div>
              {/* Category & Rating */}
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-blue-400 font-bold uppercase tracking-wider">
                  {quickViewProduct.category}
                </span>
                <div className="flex items-center gap-1 text-amber-400">
                  <Star className="w-3.5 h-3.5 fill-amber-400" />
                  <span className="font-bold text-white">5.0</span>
                  <span className="text-slate-400">(48 verified reviews)</span>
                </div>
              </div>

              {/* Title */}
              <h2 className="text-lg font-black text-white leading-snug mb-2">
                {quickViewProduct.title}
              </h2>

              <p className="text-xs text-slate-400 line-clamp-3 mb-4 leading-relaxed">
                {quickViewProduct.description}
              </p>

              {/* Pricing Display */}
              <div className="flex items-baseline gap-2 mb-4 p-3 bg-slate-900/80 border border-slate-800 rounded-xl">
                <span className="text-2xl font-black text-white font-mono">
                  {formatPrice(currentPrice)}
                </span>
                {hasDiscount && (
                  <span className="text-sm text-slate-400 line-through font-mono">
                    {formatPrice(originalPrice)}
                  </span>
                )}
                {hasDiscount && (
                  <span className="ml-auto text-xs px-2 py-0.5 rounded bg-red-600 font-bold text-white">
                    SAVE {Math.round(((originalPrice - currentPrice) / originalPrice) * 100)}%
                  </span>
                )}
              </div>

              {/* Variant Picker */}
              {quickViewProduct.variants && quickViewProduct.variants.length > 0 && (
                <div className="space-y-1.5 mb-4">
                  <label className="text-xs font-bold text-slate-300">
                    Select Plan / Duration / Model:
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {quickViewProduct.variants.map(v => (
                      <button
                        key={v.id}
                        onClick={() => setSelectedVariantId(v.id)}
                        className={`p-2 rounded-lg text-xs font-semibold text-left border transition-all ${
                          selectedVariantId === v.id
                            ? 'bg-blue-600/20 border-blue-500 text-white shadow-sm'
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                        }`}
                      >
                        <p className="font-bold text-xs truncate">{v.name}</p>
                        <p className="text-[11px] font-mono text-emerald-400 font-bold">
                          {formatPrice(v.salePrice || v.price)}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity Selector */}
              <div className="flex items-center justify-between gap-4 mb-4">
                <span className="text-xs font-bold text-slate-300">Quantity:</span>
                <div className="flex items-center border border-slate-700 bg-slate-900 rounded-lg overflow-hidden">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-2 text-slate-400 hover:text-white hover:bg-slate-800"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-4 text-xs font-mono font-bold text-white">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="p-2 text-slate-400 hover:text-white hover:bg-slate-800"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-2 pt-2 border-t border-slate-800">
              <div className="grid grid-cols-2 gap-2">
                <button
                  disabled={isOutOfStock}
                  onClick={handleAddToCart}
                  className={`py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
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
                  disabled={isOutOfStock}
                  onClick={handleBuyNow}
                  className="py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-black text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-lg shadow-blue-500/20 transition-transform active:scale-95"
                >
                  <Zap className="w-4 h-4 fill-white" />
                  <span>Buy Now</span>
                </button>
              </div>

              <button
                onClick={() => {
                  setQuickViewProduct(null);
                  navigateToProduct(quickViewProduct.slug);
                }}
                className="w-full text-center text-xs text-blue-400 hover:underline py-1"
              >
                View Full Product Specs & Reviews &rarr;
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
