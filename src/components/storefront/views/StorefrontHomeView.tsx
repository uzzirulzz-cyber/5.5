import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Zap,
  ShieldCheck,
  Tv,
  Film,
  Radio,
  Gamepad2,
  Bot,
  Gift,
  HardDrive,
  Headphones,
  ArrowRight,
  Star,
  CheckCircle,
  Clock,
  Flame,
  Award,
  ChevronRight,
  TrendingUp,
  Cpu
} from 'lucide-react';
import { useStorefront } from '../StorefrontContext';
import { StorefrontProductCard } from '../StorefrontProductCard';
import { Product, CMSConfig } from '../../../types';

interface StorefrontHomeViewProps {
  products: Product[];
  cmsConfig?: CMSConfig;
}

export const StorefrontHomeView: React.FC<StorefrontHomeViewProps> = ({ products, cmsConfig }) => {
  const {
    navigateToShop,
    navigateToCategory,
    navigateToProduct,
    setPage,
    formatPrice,
    addToCart,
  } = useStorefront();

  // Simulated countdown for flash sale (resets nicely)
  const [timeLeft, setTimeLeft] = useState({ hours: 14, minutes: 32, seconds: 45 });
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: 59, seconds: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 23, minutes: 59, seconds: 59 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Filter groups
  const projectorProducts = products.filter(p => p.category === 'Smart Projectors');
  const streamingProducts = products.filter(p => p.category === 'Video Streaming' || p.category === 'IPTV Streams' || p.category === 'Audio Streaming');
  const aiAndSoftwareProducts = products.filter(p => p.category === 'AI Tools' || p.category === 'Software' || p.category === 'Web Hosting');
  const gamingProducts = products.filter(p => p.category === 'Games' || p.category === 'Gift Cards' || p.category === 'Top Up');
  const flashSaleProducts = products.slice(0, 4);

  const heroConfig = cmsConfig?.hero || {
    headline: 'Next-Gen 4K Smart Cinema & Instant Digital License Vault',
    subheadline: 'Automated 24/7 Instant Delivery for 4K Laser Projectors, High-Bitrate IPTV Passes, AI Pro Workspaces, and Global Gaming Keys.',
    ctaText: 'Explore 4K Cinema',
    ctaLink: '/shop?cat=Smart+Projectors',
    secondaryCtaText: 'Browse Digital Keys',
    secondaryCtaLink: '/shop',
  };

  const categories = [
    { name: 'Smart Projectors', icon: Tv, count: projectorProducts.length || '3 Models', tag: 'PROFIT RS 8,000', color: 'from-blue-600 to-indigo-600' },
    { name: 'IPTV Streams', icon: Radio, count: '18,000+ Channels', tag: '4K HIGH BITRATE', color: 'from-cyan-600 to-blue-600' },
    { name: 'Video Streaming', icon: Film, count: 'VOD & 4K Passes', tag: 'INSTANT 24/7', color: 'from-purple-600 to-indigo-600' },
    { name: 'AI Tools', icon: Bot, count: 'Claude & ChatGPT', tag: 'DEV SUITE', color: 'from-amber-600 to-orange-600' },
    { name: 'Games', icon: Gamepad2, count: 'Steam & VIP Keys', tag: 'HOT', color: 'from-emerald-600 to-teal-600' },
    { name: 'Audio Streaming', icon: Headphones, count: 'Lossless Master', tag: 'FLAC 24-BIT', color: 'from-pink-600 to-rose-600' },
  ];

  return (
    <div className="space-y-16 pb-20">
      {/* 1. HERO BANNER SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#080d1a] via-[#0b1224] to-[#060a14] border-b border-slate-800/80 pt-10 pb-16 px-4">
        {/* Glow ambient lights */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
          {/* Left Hero Text */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-400/30 text-blue-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-blue-400" />
              <span>Official 2026 PlayBeat Digital Infrastructure</span>
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.1]">
              {heroConfig.headline}
            </h1>

            <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              {heroConfig.subheadline}
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-2">
              <button
                id="hero-primary-cta"
                onClick={() => navigateToCategory('Smart Projectors')}
                className="px-6 py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-black text-sm rounded-xl shadow-xl shadow-blue-500/25 flex items-center gap-2 transition-all hover:scale-105 active:scale-95"
              >
                <span>{heroConfig.ctaText}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                id="hero-secondary-cta"
                onClick={() => navigateToShop('All')}
                className="px-6 py-3.5 bg-slate-900/90 hover:bg-slate-800 text-slate-200 hover:text-white font-bold text-sm rounded-xl border border-slate-700 transition-all"
              >
                {heroConfig.secondaryCtaText}
              </button>
            </div>

            {/* Trust Metrics Bar */}
            <div className="pt-6 border-t border-slate-800/80 grid grid-cols-3 gap-4 max-w-lg mx-auto lg:mx-0 text-center lg:text-left">
              <div>
                <p className="text-xl sm:text-2xl font-black text-white font-mono">&lt; 5s</p>
                <p className="text-[11px] text-slate-400">Automated Dispatch</p>
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-black text-emerald-400 font-mono">100%</p>
                <p className="text-[11px] text-slate-400">Genuine Licenses</p>
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-black text-blue-400 font-mono">48,500+</p>
                <p className="text-[11px] text-slate-400">Active VIP Members</p>
              </div>
            </div>
          </div>

          {/* Right: Featured Hero Showcase Card */}
          <div className="lg:col-span-5">
            <div className="relative p-1 rounded-2xl bg-gradient-to-br from-blue-500/30 via-indigo-500/20 to-transparent">
              <div className="bg-[#0b101e] border border-slate-800 rounded-2xl p-5 shadow-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-md bg-red-600 text-white font-black text-[10px] tracking-wider uppercase flex items-center gap-1">
                    <Flame className="w-3 h-3 fill-white" />
                    Hot Release of the Week
                  </span>
                  <span className="text-xs font-mono text-emerald-400 font-bold">
                    Stock: In Vault
                  </span>
                </div>

                <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-900 border border-slate-800">
                  <img
                    src={projectorProducts[0]?.images?.[0] || 'https://images.unsplash.com/photo-1593784991095-a205069470b6?w=600'}
                    alt="Featured Projector"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2 right-2 bg-blue-600/90 text-white text-[10px] font-bold px-2 py-0.5 rounded-full backdrop-blur-sm">
                    4K Laser Cinema
                  </div>
                </div>

                <div>
                  <h3 className="text-base font-bold text-white leading-snug">
                    {projectorProducts[0]?.title || 'PlayBeat CinemaMaster 4K Laser Smart Projector'}
                  </h3>
                  <p className="text-xs text-slate-400 line-clamp-2 mt-1">
                    Android 11.0, 3200 ANSI Lumens, Dolby Audio 20W, Auto-Keystone & HDR10+ Cinema Engine.
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                  <div>
                    <span className="text-xs text-slate-400 block">Member Price</span>
                    <span className="text-lg font-black text-white font-mono">
                      {formatPrice(projectorProducts[0]?.salePrice || 140)}
                    </span>
                  </div>
                  <button
                    onClick={() => {
                      if (projectorProducts[0]) {
                        addToCart(projectorProducts[0]);
                      }
                    }}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-500/20 flex items-center gap-1.5 transition-all"
                  >
                    <Zap className="w-3.5 h-3.5 fill-white" />
                    Instant Order
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CATEGORIES BENTO GRID */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-blue-400" />
              Featured Categories
            </h2>
            <p className="text-xs text-slate-400">Direct authorized hardware and digital subscriptions</p>
          </div>
          <button
            onClick={() => navigateToShop('All')}
            className="text-xs font-bold text-blue-400 hover:text-blue-300 flex items-center gap-1"
          >
            <span>View All</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          {categories.map((cat, idx) => {
            const Icon = cat.icon;
            return (
              <div
                key={idx}
                onClick={() => navigateToCategory(cat.name)}
                className="group relative p-4 rounded-2xl bg-[#0b101e] border border-slate-800/90 hover:border-blue-500/50 transition-all duration-300 cursor-pointer flex flex-col justify-between overflow-hidden shadow-lg hover:shadow-blue-500/10 hover:-translate-y-0.5"
              >
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-tr ${cat.color} flex items-center justify-center text-white mb-3 shadow-md`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-800 text-blue-400 font-mono">
                    {cat.tag}
                  </span>
                  <h3 className="text-xs font-bold text-white group-hover:text-blue-400 transition-colors mt-2">
                    {cat.name}
                  </h3>
                  <p className="text-[11px] text-slate-400">{cat.count}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. FLASH SALE & LIMITED TIME DEALS WITH COUNTDOWN */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="p-6 rounded-2xl bg-gradient-to-r from-red-950/40 via-purple-950/30 to-blue-950/40 border border-red-900/50 shadow-2xl relative overflow-hidden">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6 border-b border-red-900/40 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-red-600 text-white font-black text-xs uppercase flex items-center gap-1 animate-pulse">
                  <Flame className="w-3.5 h-3.5 fill-white" />
                  Flash Deals
                </span>
                <span className="text-xs font-bold text-slate-300">Save up to 50% OFF</span>
              </div>
              <h2 className="text-lg sm:text-xl font-black text-white mt-1">
                Limited-Time Inventory Drops
              </h2>
            </div>

            {/* Countdown Clock */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-400">Ends in:</span>
              <div className="flex items-center gap-1 font-mono text-sm font-black">
                <span className="px-2 py-1 rounded bg-slate-900 border border-slate-700 text-white">
                  {String(timeLeft.hours).padStart(2, '0')}h
                </span>
                <span className="text-slate-500">:</span>
                <span className="px-2 py-1 rounded bg-slate-900 border border-slate-700 text-white">
                  {String(timeLeft.minutes).padStart(2, '0')}m
                </span>
                <span className="text-slate-500">:</span>
                <span className="px-2 py-1 rounded bg-red-900/80 border border-red-700 text-red-300">
                  {String(timeLeft.seconds).padStart(2, '0')}s
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {flashSaleProducts.map(p => (
              <StorefrontProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. HIGH-PROFIT 4K SMART PROJECTORS SHOWCASE */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30 text-[10px] font-bold">
                PHYSICAL HARDWARE • FREE EXPRESS COURIER
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight mt-1 flex items-center gap-2">
              <Tv className="w-5 h-5 text-blue-400" />
              4K Smart Laser Projectors
            </h2>
            <p className="text-xs text-slate-400">Turn your living room into an IMAX experience with built-in Android & HDR10+</p>
          </div>
          <button
            onClick={() => navigateToCategory('Smart Projectors')}
            className="text-xs font-bold text-blue-400 hover:text-blue-300 flex items-center gap-1"
          >
            <span>View All Projectors</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {projectorProducts.map(p => (
            <StorefrontProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* 5. IPTV & VIDEO STREAMING PASSES */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between mb-6">
          <div>
            <span className="px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30 text-[10px] font-bold">
              INSTANT 24/7 AUTOMATED VAULT DISPATCH
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight mt-1 flex items-center gap-2">
              <Film className="w-5 h-5 text-purple-400" />
              Streaming Passes & IPTV VIP Keys
            </h2>
            <p className="text-xs text-slate-400">18,000+ Live channels, sports passes, and 4K Ultra HD entertainment</p>
          </div>
          <button
            onClick={() => navigateToCategory('IPTV Streams')}
            className="text-xs font-bold text-purple-400 hover:text-purple-300 flex items-center gap-1"
          >
            <span>Browse All Streams</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {streamingProducts.slice(0, 4).map(p => (
            <StorefrontProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* 6. AI SUITE & DEVELOPER TOOLS */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between mb-6">
          <div>
            <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-bold">
              PRO DEVELOPER & CREATOR LICENSES
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight mt-1 flex items-center gap-2">
              <Bot className="w-5 h-5 text-amber-400" />
              AI Tools & Software Workspaces
            </h2>
            <p className="text-xs text-slate-400">Claude 3.7 Sonnet, ChatGPT Team, High-Speed VPNs, and NVMe Cloud Servers</p>
          </div>
          <button
            onClick={() => navigateToCategory('AI Tools')}
            className="text-xs font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1"
          >
            <span>View AI Suite</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {aiAndSoftwareProducts.slice(0, 4).map(p => (
            <StorefrontProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* 7. CUSTOMER REVIEWS & TRUST TESTIMONIALS */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="p-8 rounded-3xl bg-[#090d18] border border-slate-800 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-400/30 text-emerald-300 text-xs font-semibold">
            <Award className="w-4 h-4 text-emerald-400" />
            <span>Over 48,000+ Satisfied Customers Worldwide</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black text-white">
            Trusted by Creators, Streamers & Tech Enthusiasts
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
            <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
              <div className="flex items-center gap-1 text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400" />
                ))}
              </div>
              <p className="text-xs text-slate-300 italic leading-relaxed">
                "The PlayBeat CinemaMaster 4K projector arrived in Lahore within 2 days. The picture quality on a 120-inch screen with Dolby Sound is sensational. Best tech purchase of 2026."
              </p>
              <div className="flex items-center gap-2 pt-2 border-t border-slate-800">
                <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center font-bold text-white text-xs">
                  T
                </div>
                <div>
                  <p className="text-xs font-bold text-white">Tariq Mehmood</p>
                  <p className="text-[10px] text-emerald-400 flex items-center gap-1">
                    <CheckCircle className="w-3 h-3" /> Verified Projector Buyer
                  </p>
                </div>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
              <div className="flex items-center gap-1 text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400" />
                ))}
              </div>
              <p className="text-xs text-slate-300 italic leading-relaxed">
                "Bought the 12-Month IPTV stream and my M3U URL was generated in under 3 seconds directly in my Digital Vault. Stream has zero buffer on Premier League matches."
              </p>
              <div className="flex items-center gap-2 pt-2 border-t border-slate-800">
                <div className="w-7 h-7 rounded-full bg-purple-600 flex items-center justify-center font-bold text-white text-xs">
                  F
                </div>
                <div>
                  <p className="text-xs font-bold text-white">Fatima Al-Sayed</p>
                  <p className="text-[10px] text-emerald-400 flex items-center gap-1">
                    <CheckCircle className="w-3 h-3" /> Verified IPTV Subscriber
                  </p>
                </div>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
              <div className="flex items-center gap-1 text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400" />
                ))}
              </div>
              <p className="text-xs text-slate-300 italic leading-relaxed">
                "Instant activation on Claude 3.7 Pro workspace. Paid via Stripe with 1-click. PlayBeat is now my go-to hub for all developer & digital licenses."
              </p>
              <div className="flex items-center gap-2 pt-2 border-t border-slate-800">
                <div className="w-7 h-7 rounded-full bg-amber-600 flex items-center justify-center font-bold text-white text-xs">
                  D
                </div>
                <div>
                  <p className="text-xs font-bold text-white">David Miller</p>
                  <p className="text-[10px] text-emerald-400 flex items-center gap-1">
                    <CheckCircle className="w-3 h-3" /> Verified AI Pro Member
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
