import React, { useState } from 'react';
import {
  ShieldCheck,
  Zap,
  Headphones,
  Globe,
  Lock,
  MessageSquare,
  Send,
  CheckCircle,
  ExternalLink,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { useStorefront } from './StorefrontContext';
import { CMSConfig } from '../../types';
import { PlayBeatBrandLogo } from '../common/PlayBeatBrandLogo';

interface StorefrontFooterProps {
  cmsConfig?: CMSConfig;
}

export const StorefrontFooter: React.FC<StorefrontFooterProps> = ({ cmsConfig }) => {
  const { setPage, navigateToCategory, onSwitchToAdmin } = useStorefront();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 5000);
    }
  };

  return (
    <footer className="bg-[#050811] border-t border-slate-800 text-slate-400 text-xs">
      {/* 1. TRUST BADGES ROW */}
      <div className="border-b border-slate-800/80 bg-slate-950/60 py-6 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center shrink-0">
              <Zap className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <p className="text-white font-bold text-sm">Instant Automated Delivery</p>
              <p className="text-[11px] text-slate-400">Keys & setup guides dispatched 24/7 in &lt; 5s</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <p className="text-white font-bold text-sm">100% Genuine Licenses</p>
              <p className="text-[11px] text-slate-400">Direct authorized tier-1 global inventory</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <p className="text-white font-bold text-sm">Multi-Gateway Security</p>
              <p className="text-[11px] text-slate-400">Stripe, JazzCash, EasyPaisa, Wire</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0">
              <Headphones className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <p className="text-white font-bold text-sm">24/7 Human Support</p>
              <p className="text-[11px] text-slate-400">Live chat & WhatsApp rapid concierge</p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. MAIN FOOTER CONTENT */}
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
        {/* Brand & Mission */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center">
            <PlayBeatBrandLogo
              branding={cmsConfig?.branding}
              customHeight={36}
              showDomain={true}
            />
          </div>
          <p className="text-xs text-slate-400 leading-relaxed max-w-md">
            {cmsConfig?.branding?.tagline || 'The next-generation digital ecosystem for 4K Laser Projectors, High-Bitrate IPTV passes, Studio Master FLAC audio, Steam wallet codes, and AI Pro developer suites. Built on ultra-low latency infrastructure with 99.9% uptime SLA.'}
          </p>

          {/* NEWSLETTER */}
          <div className="pt-2">
            <p className="text-white font-bold text-xs mb-2">Get exclusive flash deals & license drops</p>
            {subscribed ? (
              <div className="flex items-center gap-2 text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-2 rounded-lg text-xs">
                <CheckCircle className="w-4 h-4 shrink-0" />
                <span>Thank you! You are on the VIP flash discount list.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex gap-2 max-w-md">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="Enter your email for 15% off..."
                  className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg text-xs flex items-center gap-1.5 transition-colors shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                  Subscribe
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Popular Categories */}
        <div>
          <p className="text-white font-bold text-xs uppercase tracking-wider mb-3">Popular Categories</p>
          <ul className="space-y-2">
            <li>
              <button onClick={() => navigateToCategory('Smart Projectors')} className="hover:text-blue-400 transition-colors">
                4K Smart Projectors
              </button>
            </li>
            <li>
              <button onClick={() => navigateToCategory('IPTV Streams')} className="hover:text-blue-400 transition-colors">
                IPTV 4K UHD Streams
              </button>
            </li>
            <li>
              <button onClick={() => navigateToCategory('Video Streaming')} className="hover:text-blue-400 transition-colors">
                Netflix & VOD Cinema
              </button>
            </li>
            <li>
              <button onClick={() => navigateToCategory('AI Tools')} className="hover:text-blue-400 transition-colors">
                AI SuperPrompt Pro Suite
              </button>
            </li>
            <li>
              <button onClick={() => navigateToCategory('Audio Streaming')} className="hover:text-blue-400 transition-colors">
                Hi-Res Lossless Audio
              </button>
            </li>
            <li>
              <button onClick={() => navigateToCategory('Gift Cards')} className="hover:text-blue-400 transition-colors">
                Steam & Gaming Cards
              </button>
            </li>
          </ul>
        </div>

        {/* Customer Portals */}
        <div>
          <p className="text-white font-bold text-xs uppercase tracking-wider mb-3">Customer Desk</p>
          <ul className="space-y-2">
            <li>
              <button onClick={() => setPage('tracking')} className="hover:text-blue-400 transition-colors flex items-center gap-1">
                <ChevronRight className="w-3 h-3 text-blue-500" />
                Track Live Order
              </button>
            </li>
            <li>
              <button onClick={() => setPage('account')} className="hover:text-blue-400 transition-colors flex items-center gap-1">
                <ChevronRight className="w-3 h-3 text-blue-500" />
                My License Vault
              </button>
            </li>
            <li>
              <button onClick={() => setPage('support')} className="hover:text-blue-400 transition-colors flex items-center gap-1">
                <ChevronRight className="w-3 h-3 text-blue-500" />
                24/7 Support Desk
              </button>
            </li>
            <li>
              <button onClick={() => setPage('deals')} className="hover:text-blue-400 transition-colors flex items-center gap-1">
                <ChevronRight className="w-3 h-3 text-blue-500" />
                Flash Deals & Coupons
              </button>
            </li>
            <li>
              <button onClick={onSwitchToAdmin} className="hover:text-blue-400 transition-colors flex items-center gap-1">
                <ChevronRight className="w-3 h-3 text-blue-500" />
                Super Admin Login
              </button>
            </li>
          </ul>
        </div>

        {/* Direct Concierge & Payment Gateways */}
        <div className="space-y-4">
          <p className="text-white font-bold text-xs uppercase tracking-wider">Live Concierge</p>
          <div className="space-y-2">
            <a
              href="https://wa.me/923005511223?text=Hi%20PlayBeat%20Support,%20I%20need%20help%20with%20my%20order"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-between p-2.5 rounded-lg bg-emerald-950/40 border border-emerald-800/60 hover:bg-emerald-900/40 text-emerald-300 transition-all font-semibold"
            >
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-emerald-400" />
                <span>WhatsApp VIP Desk</span>
              </div>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="pt-2">
            <p className="text-white font-bold text-[11px] mb-1.5 uppercase">Accepted Gateways</p>
            <div className="flex flex-wrap gap-1.5">
              <span className="px-2 py-1 bg-slate-900 border border-slate-800 rounded font-mono text-[10px] text-slate-300 font-bold">
                STRIPE
              </span>
              <span className="px-2 py-1 bg-slate-900 border border-slate-800 rounded font-mono text-[10px] text-slate-300 font-bold">
                LEMON SQUEEZY
              </span>
              <span className="px-2 py-1 bg-slate-900 border border-slate-800 rounded font-mono text-[10px] text-amber-300 font-bold">
                JAZZCASH
              </span>
              <span className="px-2 py-1 bg-slate-900 border border-slate-800 rounded font-mono text-[10px] text-emerald-300 font-bold">
                EASYPAISA
              </span>
              <span className="px-2 py-1 bg-slate-900 border border-slate-800 rounded font-mono text-[10px] text-blue-300 font-bold">
                BANK WIRE
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. BOTTOM COPYRIGHT ROW */}
      <div className="border-t border-slate-800/60 py-4 px-4 bg-[#03050c]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-400">
          <p>© 2026 PlayBeat Digital Media Global LLC. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span>SSL 256-Bit Encrypted</span>
            <span>•</span>
            <span>99.9% Cloud SLA</span>
            <span>•</span>
            <button onClick={onSwitchToAdmin} className="text-blue-400 hover:underline">
              Admin Portal
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
