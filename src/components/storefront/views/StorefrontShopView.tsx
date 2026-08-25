import React, { useState, useMemo } from 'react';
import {
  Filter,
  SlidersHorizontal,
  Search,
  Sparkles,
  ChevronDown,
  X,
  RotateCcw,
  Zap,
  ShieldCheck,
  Tv,
  Check
} from 'lucide-react';
import { useStorefront } from '../StorefrontContext';
import { StorefrontProductCard } from '../StorefrontProductCard';
import { Product } from '../../../types';

interface StorefrontShopViewProps {
  products: Product[];
}

export const StorefrontShopView: React.FC<StorefrontShopViewProps> = ({ products }) => {
  const {
    activeCategory,
    setActiveCategory,
    searchQuery,
    setSearchQuery,
    currency,
    formatPrice,
  } = useStorefront();

  const [selectedSort, setSelectedSort] = useState<'featured' | 'price_asc' | 'price_desc' | 'rating' | 'newest'>('featured');
  const [digitalOnly, setDigitalOnly] = useState(false);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [priceMax, setPriceMax] = useState<number>(300);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  const categories = [
    'All',
    'Smart Projectors',
    'Video Streaming',
    'IPTV Streams',
    'AI Tools',
    'Games',
    'Audio Streaming',
    'Gift Cards',
    'Software',
    'Web Hosting',
    'Top Up',
  ];

  // Filtered & Sorted Products
  const filteredProducts = useMemo(() => {
    return products
      .filter(p => {
        // Category filter
        if (activeCategory !== 'All' && p.category !== activeCategory) return false;
        // Search filter
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchTitle = p.title.toLowerCase().includes(q);
          const matchDesc = p.description.toLowerCase().includes(q);
          const matchCategory = p.category.toLowerCase().includes(q);
          const matchSku = p.sku.toLowerCase().includes(q);
          const matchTags = p.tags.some(t => t.toLowerCase().includes(q));
          if (!matchTitle && !matchDesc && !matchCategory && !matchSku && !matchTags) return false;
        }
        // Digital filter
        if (digitalOnly && !p.isDigital) return false;
        // In-stock filter
        if (inStockOnly && (p.stock === 0 || p.availability === 'out_of_stock')) return false;
        // Max Price filter
        const price = p.salePrice || p.price;
        if (price > priceMax) return false;

        return true;
      })
      .sort((a, b) => {
        const priceA = a.salePrice || a.price;
        const priceB = b.salePrice || b.price;
        if (selectedSort === 'price_asc') return priceA - priceB;
        if (selectedSort === 'price_desc') return priceB - priceA;
        if (selectedSort === 'rating') return (b.rating || 5) - (a.rating || 5);
        return 0; // Default featured
      });
  }, [products, activeCategory, searchQuery, digitalOnly, inStockOnly, priceMax, selectedSort]);

  const resetFilters = () => {
    setActiveCategory('All');
    setSearchQuery('');
    setDigitalOnly(false);
    setInStockOnly(false);
    setPriceMax(300);
    setSelectedSort('featured');
  };

  const hasActiveFilters = activeCategory !== 'All' || searchQuery.trim() !== '' || digitalOnly || inStockOnly || priceMax < 300;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 select-none">
      {/* 1. SHOP HEADER BAR */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              {activeCategory === 'All' ? 'Complete Asset Catalog' : activeCategory}
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 text-xs font-bold font-mono">
              {filteredProducts.length} items
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Browse verified 4K laser hardware, IPTV streams, and enterprise digital passes.
          </p>
        </div>

        {/* Sort & Mobile Filter Toggle */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsMobileFilterOpen(!isMobileFilterOpen)}
            className="md:hidden flex items-center gap-2 px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs font-bold text-slate-200"
          >
            <SlidersHorizontal className="w-4 h-4 text-blue-400" />
            <span>Filters {hasActiveFilters && '•'}</span>
          </button>

          <div className="flex items-center gap-2 bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-300">
            <span className="text-slate-500 text-[11px] font-semibold">Sort by:</span>
            <select
              value={selectedSort}
              onChange={e => setSelectedSort(e.target.value as any)}
              className="bg-transparent text-white font-bold focus:outline-none cursor-pointer"
            >
              <option value="featured" className="bg-slate-900">Featured & Popular</option>
              <option value="price_asc" className="bg-slate-900">Price: Low to High</option>
              <option value="price_desc" className="bg-slate-900">Price: High to Low</option>
              <option value="rating" className="bg-slate-900">Highest Rated</option>
            </select>
          </div>
        </div>
      </div>

      {/* 2. MAIN LAYOUT: SIDEBAR + GRID */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* SIDEBAR FILTERS (DESKTOP + MOBILE) */}
        <aside className={`md:block space-y-6 ${isMobileFilterOpen ? 'block' : 'hidden'}`}>
          {/* Active Filter Badges */}
          {hasActiveFilters && (
            <div className="p-4 bg-slate-900/90 border border-slate-800 rounded-2xl space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-white">Active Filters</span>
                <button
                  onClick={resetFilters}
                  className="text-blue-400 hover:underline flex items-center gap-1 text-[11px]"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset All
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {activeCategory !== 'All' && (
                  <span className="px-2 py-0.5 rounded-lg bg-blue-600/20 text-blue-300 text-[11px] border border-blue-500/30 flex items-center gap-1">
                    {activeCategory}
                    <X className="w-3 h-3 cursor-pointer" onClick={() => setActiveCategory('All')} />
                  </span>
                )}
                {searchQuery && (
                  <span className="px-2 py-0.5 rounded-lg bg-blue-600/20 text-blue-300 text-[11px] border border-blue-500/30 flex items-center gap-1">
                    "{searchQuery}"
                    <X className="w-3 h-3 cursor-pointer" onClick={() => setSearchQuery('')} />
                  </span>
                )}
                {digitalOnly && (
                  <span className="px-2 py-0.5 rounded-lg bg-emerald-600/20 text-emerald-300 text-[11px] border border-emerald-500/30 flex items-center gap-1">
                    Digital Keys
                    <X className="w-3 h-3 cursor-pointer" onClick={() => setDigitalOnly(false)} />
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Categories List */}
          <div className="p-4 bg-slate-900/60 border border-slate-800/80 rounded-2xl space-y-2">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
              Product Categories
            </h3>
            <div className="space-y-0.5">
              {categories.map(cat => {
                const isSelected = activeCategory === cat;
                const count = cat === 'All' ? products.length : products.filter(p => p.category === cat).length;
                return (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      isSelected
                        ? 'bg-blue-600 text-white font-bold shadow-sm'
                        : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                    }`}
                  >
                    <span>{cat}</span>
                    <span className={`text-[10px] font-mono ${isSelected ? 'text-blue-200' : 'text-slate-500'}`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Max Price Range Slider */}
          <div className="p-4 bg-slate-900/60 border border-slate-800/80 rounded-2xl space-y-3">
            <div className="flex items-center justify-between text-xs">
              <h3 className="font-bold text-slate-300 uppercase tracking-wider text-[11px]">
                Max Price
              </h3>
              <span className="font-mono font-bold text-white text-xs">
                {formatPrice(priceMax)}
              </span>
            </div>
            <input
              type="range"
              min="10"
              max="300"
              step="5"
              value={priceMax}
              onChange={e => setPriceMax(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-mono">
              <span>{formatPrice(10)}</span>
              <span>{formatPrice(300)}+</span>
            </div>
          </div>

          {/* Checkbox Toggles */}
          <div className="p-4 bg-slate-900/60 border border-slate-800/80 rounded-2xl space-y-3">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider text-[11px]">
              Delivery & Inventory
            </h3>

            <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={digitalOnly}
                onChange={e => setDigitalOnly(e.target.checked)}
                className="w-4 h-4 rounded border-slate-700 bg-slate-950 text-blue-600 focus:ring-0 cursor-pointer"
              />
              <span>Instant Digital Keys Only</span>
            </label>

            <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={e => setInStockOnly(e.target.checked)}
                className="w-4 h-4 rounded border-slate-700 bg-slate-950 text-blue-600 focus:ring-0 cursor-pointer"
              />
              <span>In Stock Only</span>
            </label>
          </div>
        </aside>

        {/* 3. PRODUCT GRID */}
        <main className="md:col-span-3">
          {filteredProducts.length === 0 ? (
            <div className="p-12 text-center bg-slate-900/40 border border-slate-800 rounded-2xl space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto text-slate-500">
                <Search className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-white">No matching products found</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                We couldn't find any items matching your current filters. Try resetting the category or price range.
              </p>
              <button
                onClick={resetFilters}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-500/20"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredProducts.map(product => (
                <StorefrontProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
