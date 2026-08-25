import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  ShoppingCart,
  Heart,
  User,
  ChevronDown,
  Sparkles,
  Zap,
  ShieldCheck,
  Headphones,
  SlidersHorizontal,
  LogOut,
  Package,
  Key,
  Repeat,
  LifeBuoy,
  Tv,
  Film,
  Bot,
  Gamepad2,
  Gift,
  HardDrive,
  Globe,
  Radio,
  ExternalLink,
  Check,
  Flame,
  ArrowRight
} from 'lucide-react';
import { useStorefront } from './StorefrontContext';
import { Product, CMSConfig } from '../../types';
import { PlayBeatBrandLogo } from '../common/PlayBeatBrandLogo';

interface StorefrontHeaderProps {
  products: Product[];
  cmsConfig?: CMSConfig;
}

export const StorefrontHeader: React.FC<StorefrontHeaderProps> = ({ products, cmsConfig }) => {
  const {
    page,
    setPage,
    activeCategory,
    setActiveCategory,
    searchQuery,
    setSearchQuery,
    currency,
    setCurrency,
    formatPrice,
    cartTotalCount,
    cartSubtotalUsd,
    wishlistIds,
    customer,
    logoutCustomer,
    setIsAuthModalOpen,
    setIsCartDrawerOpen,
    navigateToProduct,
    navigateToCategory,
    navigateToShop,
    onSwitchToAdmin,
  } = useStorefront();

  const [isCategoryMenuOpen, setIsCategoryMenuOpen] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isCurrencyMenuOpen, setIsCurrencyMenuOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const categoryMenuRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const currencyMenuRef = useRef<HTMLDivElement>(null);

  // Keyboard shortcut '/' for search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement !== searchInputRef.current) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Click outside listeners
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (categoryMenuRef.current && !categoryMenuRef.current.contains(e.target as Node)) {
        setIsCategoryMenuOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setIsUserMenuOpen(false);
      }
      if (currencyMenuRef.current && !currencyMenuRef.current.contains(e.target as Node)) {
        setIsCurrencyMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const categories = [
    { name: 'All', icon: Sparkles, badge: 'EXPLORE' },
    { name: 'Smart Projectors', icon: Tv, badge: 'PROFIT RS 8,000' },
    { name: 'Video Streaming', icon: Film, badge: '4K UHD' },
    { name: 'IPTV Streams', icon: Radio, badge: '18,000+ CH' },
    { name: 'AI Tools', icon: Bot, badge: 'CLAUDE 3.7' },
    { name: 'Games', icon: Gamepad2, badge: 'VIP KEYS' },
    { name: 'Audio Streaming', icon: Headphones, badge: 'FLAC 24-BIT' },
    { name: 'Gift Cards', icon: Gift, badge: 'GLOBAL' },
    { name: 'Software', icon: ShieldCheck, badge: '10GBPS VPN' },
    { name: 'Web Hosting', icon: HardDrive, badge: 'NVMe RYZEN' },
    { name: 'Top Up', icon: Zap, badge: 'INSTANT' },
  ];

  // Quick category pills on secondary bar
  const navPills = [
    { label: 'All Assets', category: 'All' },
    { label: 'Limited-Time Offers', category: 'All', badge: 'HOT', badgeColor: 'bg-red-500/20 text-red-400 border-red-500/30' },
    { label: 'Flash Deals', category: 'All', badge: '50% OFF', badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30' },
    { label: 'Trending This Week', category: 'All', badge: 'TRENDING', badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/30' },
    { label: 'Best Sellers', category: 'All', badge: 'BESTSELLER', badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' },
    { label: '4K Smart Projectors', category: 'Smart Projectors', badge: 'PROFIT RS 8,000', badgeColor: 'bg-blue-500/20 text-blue-300 border-blue-500/30' },
    { label: 'Video Streaming', category: 'Video Streaming' },
    { label: 'Games', category: 'Games' },
    { label: 'AI Tools', category: 'AI Tools' },
    { label: 'Software', category: 'Software' },
  ];

  // Filter search matches
  const searchMatches = searchQuery.trim().length > 1
    ? products.filter(p =>
        p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
      ).slice(0, 6)
    : [];

  return (
    <header className="sticky top-0 z-40 w-full bg-[#090d16]/95 backdrop-blur-md border-b border-slate-800/80 text-white select-none">
      {/* 1. TOP TICKER ANNOUNCEMENT BAR */}
      <div className="bg-gradient-to-r from-blue-950 via-indigo-950 to-slate-950 border-b border-indigo-900/40 text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-hidden whitespace-nowrap">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-blue-500/20 border border-blue-400/40 text-blue-300 font-semibold text-[10px] tracking-wide animate-pulse">
              <Zap className="w-3 h-3 text-amber-400 fill-amber-400" />
              FLASH OFFER
            </span>
            <p className="text-slate-300 text-xs truncate">
              {cmsConfig?.announcementBar?.text || '⚡ LIMITED TIME FLASH SALE: Get 15% OFF across all digital keys & Smart Projectors with code "PLAYBEAT15" — Instant 24/7 Automated Delivery'}
            </p>
          </div>

          <div className="hidden md:flex items-center gap-4 text-slate-400 text-xs shrink-0">
            <button
              onClick={() => setPage('support')}
              className="hover:text-blue-400 transition-colors flex items-center gap-1"
            >
              <LifeBuoy className="w-3.5 h-3.5 text-blue-400" />
              24/7 Help Desk
            </button>
            <button
              onClick={() => setPage('tracking')}
              className="hover:text-blue-400 transition-colors flex items-center gap-1"
            >
              <Package className="w-3.5 h-3.5 text-emerald-400" />
              Track Order
            </button>
            <div className="h-3 w-px bg-slate-700" />
            <button
              onClick={onSwitchToAdmin}
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-blue-300 font-medium text-xs border border-slate-700 transition-colors"
            >
              <SlidersHorizontal className="w-3 h-3 text-blue-400" />
              Super Admin
            </button>
          </div>
        </div>
      </div>

      {/* 2. MAIN NAVIGATION ROW */}
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-3 md:gap-6">
        {/* LOGO */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => setPage('home')}
            className="flex items-center text-left group focus:outline-none cursor-pointer"
          >
            <PlayBeatBrandLogo
              branding={cmsConfig?.branding}
              customHeight={cmsConfig?.branding?.logoHeight || 38}
              showDomain={true}
            />
          </button>
        </div>

        {/* CATEGORIES BUTTON & MEGA DROPDOWN */}
        <div className="relative" ref={categoryMenuRef}>
          <button
            id="storefront-categories-btn"
            onClick={() => setIsCategoryMenuOpen(!isCategoryMenuOpen)}
            className={`hidden lg:flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold border transition-all ${
              isCategoryMenuOpen
                ? 'bg-blue-600/20 border-blue-500 text-blue-300 shadow-sm shadow-blue-500/20'
                : 'bg-slate-800/80 border-slate-700 hover:border-slate-600 text-slate-200'
            }`}
          >
            <Sparkles className="w-4 h-4 text-blue-400" />
            <span>CATEGORIES</span>
            <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isCategoryMenuOpen ? 'rotate-180 text-blue-400' : ''}`} />
          </button>

          {/* Categories Dropdown Menu */}
          {isCategoryMenuOpen && (
            <div className="absolute left-0 top-full mt-2 w-72 bg-[#0d1322] border border-slate-700/80 rounded-xl shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="px-3 py-2 text-[11px] font-bold tracking-wider text-slate-400 uppercase border-b border-slate-800">
                Explore Digital Assets & Hardware
              </div>
              <div className="py-1 space-y-0.5">
                {categories.map(cat => {
                  const Icon = cat.icon;
                  const isActive = activeCategory === cat.name;
                  return (
                    <button
                      key={cat.name}
                      onClick={() => {
                        navigateToCategory(cat.name);
                        setIsCategoryMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                        isActive
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-blue-400'}`} />
                        <span>{cat.name}</span>
                      </div>
                      {cat.badge && (
                        <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-semibold ${
                          isActive ? 'bg-blue-800 text-white' : 'bg-slate-800 text-blue-400 border border-slate-700'
                        }`}>
                          {cat.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* SEARCH BAR WITH LIVE AUTOCOMPLETE */}
        <div className="relative flex-1 max-w-xl">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            <input
              ref={searchInputRef}
              id="storefront-search-input"
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  navigateToShop();
                  setIsSearchFocused(false);
                }
              }}
              placeholder="Search 4K Projectors, IPTV, Video Streaming, AI Tools, Gift Cards..."
              className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl pl-10 pr-12 py-2 text-xs md:text-sm text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 pointer-events-none">
              <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono text-slate-400 bg-slate-800 border border-slate-700 rounded shadow-inner">
                /
              </kbd>
            </div>
          </div>

          {/* Autocomplete Dropdown */}
          {isSearchFocused && searchMatches.length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-1.5 bg-[#0d1322] border border-slate-700 rounded-xl shadow-2xl overflow-hidden z-50">
              <div className="p-2 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-800 flex justify-between">
                <span>Matching Products ({searchMatches.length})</span>
                <span className="text-blue-400">Press Enter for all</span>
              </div>
              <div className="divide-y divide-slate-800/60 max-h-80 overflow-y-auto">
                {searchMatches.map(p => (
                  <div
                    key={p.id}
                    onMouseDown={() => navigateToProduct(p.slug)}
                    className="p-2.5 hover:bg-slate-800/80 cursor-pointer flex items-center justify-between gap-3 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={p.images?.[0]}
                        alt={p.title}
                        className="w-10 h-10 object-cover rounded-lg border border-slate-700 bg-slate-900"
                      />
                      <div>
                        <p className="text-xs font-semibold text-white line-clamp-1">{p.title}</p>
                        <p className="text-[11px] text-slate-400">{p.category} • SKU: {p.sku}</p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-xs font-bold text-emerald-400">
                        {formatPrice(p.salePrice || p.price)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT CONTROLS: CURRENCY, WISHLIST, CART, ACCOUNT */}
        <div className="flex items-center gap-2 md:gap-3 shrink-0">
          {/* CURRENCY SELECTOR */}
          <div className="relative" ref={currencyMenuRef}>
            <button
              id="storefront-currency-btn"
              onClick={() => setIsCurrencyMenuOpen(!isCurrencyMenuOpen)}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700 hover:border-slate-600 text-xs font-bold text-slate-200 transition-colors"
            >
              <span>{currency}</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            {isCurrencyMenuOpen && (
              <div className="absolute right-0 top-full mt-1.5 w-32 bg-[#0d1322] border border-slate-700 rounded-xl shadow-xl p-1 z-50">
                <button
                  onClick={() => {
                    setCurrency('PKR');
                    setIsCurrencyMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-medium ${
                    currency === 'PKR' ? 'bg-blue-600 text-white font-bold' : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <span>PKR (Rs)</span>
                  {currency === 'PKR' && <Check className="w-3.5 h-3.5" />}
                </button>
                <button
                  onClick={() => {
                    setCurrency('USD');
                    setIsCurrencyMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-medium ${
                    currency === 'USD' ? 'bg-blue-600 text-white font-bold' : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <span>USD ($)</span>
                  {currency === 'USD' && <Check className="w-3.5 h-3.5" />}
                </button>
                  {(['AED', 'GBP'] as const).map(option => (
                    <button key={option} onClick={() => { setCurrency(option); setIsCurrencyMenuOpen(false); }} className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between ${currency === option ? 'bg-blue-600 text-white font-bold' : 'text-slate-300 hover:bg-slate-800'}`}>
                      {option}{currency === option && <Check className="w-3.5 h-3.5" />}
                    </button>
                  ))}
              </div>
            )}
          </div>

          {/* WISHLIST BUTTON */}
          <button
            id="storefront-wishlist-btn"
            onClick={() => setPage('wishlist')}
            className="relative p-2 rounded-lg bg-slate-800/80 border border-slate-700 hover:border-slate-600 text-slate-300 hover:text-red-400 transition-colors"
            title="Wishlist"
          >
            <Heart className={`w-4 h-4 ${wishlistIds.length > 0 ? 'fill-red-500/20 text-red-400' : ''}`} />
            {wishlistIds.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center shadow-md">
                {wishlistIds.length}
              </span>
            )}
          </button>

          {/* CART BUTTON WITH SUB-TOTAL */}
          <button
            id="storefront-cart-btn"
            onClick={() => setIsCartDrawerOpen(true)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs shadow-md shadow-blue-500/20 transition-all"
          >
            <div className="relative">
              <ShoppingCart className="w-4 h-4" />
              {cartTotalCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-amber-400 text-slate-950 text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center">
                  {cartTotalCount}
                </span>
              )}
            </div>
            <span className="font-mono text-xs hidden sm:inline">
              {formatPrice(cartSubtotalUsd)}
            </span>
          </button>

          {/* CUSTOMER ACCOUNT / AUTH */}
          <div className="relative" ref={userMenuRef}>
            {customer ? (
              <button
                id="storefront-user-btn"
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700 hover:border-slate-600 text-slate-200 text-xs font-semibold"
              >
                <div className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center text-[10px] font-bold text-white uppercase">
                  {customer.name.substring(0, 1)}
                </div>
                <span className="max-w-[80px] truncate hidden md:inline">{customer.name}</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>
            ) : (
              <button
                id="storefront-login-btn"
                onClick={() => setIsAuthModalOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700 hover:border-slate-600 text-xs font-medium text-slate-200 hover:text-white"
              >
                <User className="w-3.5 h-3.5 text-blue-400" />
                <span className="hidden sm:inline">Sign In</span>
              </button>
            )}

            {/* Customer User Menu Dropdown */}
            {isUserMenuOpen && customer && (
              <div className="absolute right-0 top-full mt-1.5 w-56 bg-[#0d1322] border border-slate-700 rounded-xl shadow-2xl p-2 z-50">
                <div className="px-3 py-2 border-b border-slate-800">
                  <p className="text-xs font-bold text-white truncate">{customer.name}</p>
                  <p className="text-[11px] text-slate-400 truncate">{customer.email}</p>
                </div>
                <div className="py-1 space-y-0.5">
                  <button
                    onClick={() => {
                      setPage('account');
                      setIsUserMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800 rounded-lg"
                  >
                    <User className="w-3.5 h-3.5 text-blue-400" />
                    Account Overview
                  </button>
                  <button
                    onClick={() => {
                      setPage('account');
                      setIsUserMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800 rounded-lg"
                  >
                    <Package className="w-3.5 h-3.5 text-amber-400" />
                    My Orders
                  </button>
                  <button
                    onClick={() => {
                      setPage('account');
                      setIsUserMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800 rounded-lg"
                  >
                    <Key className="w-3.5 h-3.5 text-emerald-400" />
                    Digital License Vault
                  </button>
                  <button
                    onClick={() => {
                      setPage('account');
                      setIsUserMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800 rounded-lg"
                  >
                    <Repeat className="w-3.5 h-3.5 text-purple-400" />
                    Subscriptions
                  </button>
                  <div className="border-t border-slate-800 my-1" />
                  <button
                    onClick={() => {
                      logoutCustomer();
                      setIsUserMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-red-400 hover:bg-red-500/10 rounded-lg"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3. SECONDARY CATEGORY PILLS BAR */}
      <div className="border-t border-slate-800/80 bg-[#070b13]/90 px-4 py-2 overflow-x-auto no-scrollbar">
        <div className="max-w-7xl mx-auto flex items-center gap-2 text-xs">
          {navPills.map((pill, idx) => {
            const isSelected = activeCategory === pill.category && page === 'shop';
            return (
              <button
                key={idx}
                onClick={() => {
                  if (pill.category === 'All' && pill.label === 'All Assets') {
                    navigateToShop('All');
                  } else if (pill.label === 'Limited-Time Offers' || pill.label === 'Flash Deals') {
                    setPage('deals');
                  } else {
                    navigateToCategory(pill.category);
                  }
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full whitespace-nowrap font-medium text-xs border transition-all ${
                  isSelected
                    ? 'bg-blue-600 text-white border-blue-500 shadow-sm'
                    : 'bg-slate-900/80 text-slate-300 border-slate-800 hover:border-slate-700 hover:text-white'
                }`}
              >
                <span>{pill.label}</span>
                {pill.badge && (
                  <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full border ${pill.badgeColor || 'bg-blue-500/20 text-blue-300 border-blue-500/30'}`}>
                    {pill.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
