import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  Bell,
  CheckCircle2,
  AlertTriangle,
  Info,
  Shield,
  Radio,
  ChevronDown,
  X,
  ExternalLink,
  Sparkles,
} from 'lucide-react';
import { AdminUser, NotificationItem, NavModule } from '../types.ts';
import { apiFetch } from '../lib/api.ts';

interface HeaderProps {
  currentModule: NavModule;
  onNavigate: (module: NavModule) => void;
  currentUser: AdminUser;
  onSwitchUser: (user: AdminUser) => void;
  allUsers: AdminUser[];
  notifications: NotificationItem[];
  onRefreshNotifications: () => void;
  sseConnected: boolean;
  onSwitchToStorefront?: () => void;
}

interface SearchResult {
  type: 'product' | 'order' | 'customer' | 'license' | 'ticket' | 'lead';
  id: string;
  title: string;
  subtitle: string;
  link: string;
}

export const Header: React.FC<HeaderProps> = ({
  currentModule,
  onNavigate,
  currentUser,
  onSwitchUser,
  allUsers,
  notifications,
  onRefreshNotifications,
  sseConnected,
  onSwitchToStorefront,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  // Debounced search
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const data = await apiFetch<{ results: SearchResult[] }>(
          `/api/search?q=${encodeURIComponent(searchQuery)}`
        );
        setSearchResults(data.results);
      } catch (e) {
        console.error(e);
      } finally {
        setIsSearching(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Click outside handlers
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSearchDropdown(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifDropdown(false);
      }
      if (userRef.current && !userRef.current.contains(event.target as Node)) {
        setShowUserDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleMarkAllRead = async () => {
    try {
      await apiFetch('/api/notifications/read-all', { method: 'POST' });
      onRefreshNotifications();
    } catch (e) {
      console.error(e);
    }
  };

  const handleMarkOneRead = async (id: string) => {
    try {
      await apiFetch(`/api/notifications/${id}/read`, { method: 'POST' });
      onRefreshNotifications();
    } catch (e) {
      console.error(e);
    }
  };

  const moduleTitles: Record<NavModule, { title: string; category: string }> = {
    dashboard: { title: 'Executive Live Dashboard', category: 'Overview' },
    analytics: { title: 'Analytics & Traffic Insights', category: 'Overview' },
    cms: { title: 'Website Builder CMS', category: 'Storefront' },
    orders: { title: 'Orders & Automated Fulfillment', category: 'Commerce' },
    catalog: { title: 'Catalog Products & Variants', category: 'Commerce' },
    licenses: { title: 'Digital License Key Vault', category: 'Commerce' },
    subscriptions: { title: 'Recurring Subscriptions', category: 'Commerce' },
    coupons: { title: 'Discounts & Coupon Engine', category: 'Commerce' },
    iptv: { title: 'IPTV M3U Servers & Edge Nodes', category: 'Streaming' },
    woocommerce: { title: 'WooCommerce Bi-Directional Bridge', category: 'Integrations' },
    customers: { title: 'Customer Accounts & Directory', category: 'Relations' },
    tickets: { title: 'Support Tickets & Helpdesk', category: 'Relations' },
    leads: { title: 'TikTok Leads Engine & Pipeline', category: 'Relations' },
    social: { title: 'Social Automation & Publisher', category: 'Marketing' },
    campaigns: { title: 'Email & SMS Broadcast Campaigns', category: 'Marketing' },
    agents: { title: 'Staff & AI Autonomous Agents', category: 'Distribution' },
    affiliates: { title: 'Affiliate & Partner Network', category: 'Distribution' },
    ledger: { title: 'Financial Balance & Immutable Ledger', category: 'Finance' },
    proofs: { title: 'Manual Payment Proofs Verification', category: 'Finance' },
    gateways: { title: 'Payment Gateways & Webhooks', category: 'Finance' },
    jazzcash: { title: 'JazzCash & Merchant Operations', category: 'Finance' },
    security: { title: 'Security Center & Audit Trail', category: 'Administration' },
    rbac: { title: 'Account Management & RBAC Permissions', category: 'Administration' },
  };

  const currentInfo = moduleTitles[currentModule] || { title: 'Admin Panel', category: 'Administration' };

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-[#1F1F23] bg-[#121216] px-6 lg:px-8 text-[#F3F4F6]">
      {/* Module Title / Breadcrumbs */}
      <div className="flex items-center gap-3">
        <div className="hidden sm:flex items-center gap-2 text-xs text-[#9CA3AF] font-medium">
          <span>PlayBeat</span>
          <span className="text-[#4B5563]">/</span>
          <span className="text-[#9CA3AF]">{currentInfo.category}</span>
          <span className="text-[#4B5563]">/</span>
        </div>
        <h1 className="text-base font-bold text-white tracking-tight">{currentInfo.title}</h1>
      </div>

      {/* Center Search Bar & Quick Filters */}
      <div className="flex items-center gap-3 flex-1 max-w-xl mx-4">
        <div ref={searchRef} className="relative flex-1 hidden md:block">
          <div className="relative">
            <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-[#4B5563]" />
            <input
              id="input_global_search"
              type="text"
              placeholder="Global search: customers, orders, license keys..."
              value={searchQuery}
              onChange={e => {
                setSearchQuery(e.target.value);
                setShowSearchDropdown(true);
              }}
              onFocus={() => setShowSearchDropdown(true)}
              className="w-full bg-[#0A0A0C] border border-[#1F1F23] rounded-lg py-2 pl-10 pr-8 text-xs focus:outline-none focus:border-blue-500 transition-all text-[#D1D5DB] placeholder-[#4B5563]"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-2.5 text-[#4B5563] hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Search Results Dropdown */}
          {showSearchDropdown && searchQuery && (
            <div className="absolute left-0 right-0 top-full mt-1.5 max-h-96 overflow-y-auto rounded-xl border border-[#1F1F23] bg-[#121216] p-2 shadow-2xl z-50">
              <div className="flex items-center justify-between px-2 py-1 text-[11px] font-semibold text-[#9CA3AF] border-b border-[#1F1F23]">
                <span>Search Results</span>
                {isSearching && <span className="text-blue-400 animate-pulse">Searching...</span>}
              </div>

              {searchResults.length === 0 && !isSearching ? (
                <div className="p-4 text-center text-xs text-[#9CA3AF]">
                  No matching records found for "{searchQuery}"
                </div>
              ) : (
                <div className="mt-1 space-y-1">
                  {searchResults.map((res, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        setShowSearchDropdown(false);
                        setSearchQuery('');
                        if (res.type === 'order') onNavigate('orders');
                        else if (res.type === 'product') onNavigate('catalog');
                        else if (res.type === 'customer') onNavigate('customers');
                        else if (res.type === 'license') onNavigate('licenses');
                        else if (res.type === 'ticket') onNavigate('tickets');
                        else if (res.type === 'lead') onNavigate('leads');
                      }}
                      className="flex w-full items-center justify-between rounded-lg p-2 text-left hover:bg-[#1C1C22] transition-colors group"
                    >
                      <div>
                        <div className="text-xs font-medium text-white group-hover:text-blue-400">
                          {res.title}
                        </div>
                        <div className="text-[11px] text-[#9CA3AF]">{res.subtitle}</div>
                      </div>
                      <span className="rounded bg-[#1F1F23] px-2 py-0.5 text-[10px] font-bold uppercase text-[#9CA3AF] group-hover:bg-blue-600/20 group-hover:text-blue-400 border border-[#374151]">
                        {res.type}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Quick Range Buttons */}
        <div className="hidden xl:flex items-center gap-1.5 shrink-0">
          <button className="px-2.5 py-1.5 bg-[#1F1F23] hover:bg-[#2A2A32] rounded border border-[#374151] text-xs font-medium text-[#D1D5DB] transition-colors">
            Today
          </button>
          <button className="px-2.5 py-1.5 bg-[#1F1F23] hover:bg-[#2A2A32] rounded border border-[#374151] text-xs font-medium text-[#D1D5DB] transition-colors">
            7 Days
          </button>
          <button className="px-2.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded text-xs font-medium transition-colors">
            30 Days
          </button>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3 sm:gap-4">
        {/* Live Storefront Toggle Button */}
        {onSwitchToStorefront && (
          <button
            id="btn_view_live_storefront"
            onClick={onSwitchToStorefront}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold shadow-md shadow-blue-500/20 transition-all hover:scale-105"
            title="Open Live Customer Storefront"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Customer Storefront</span>
            <ExternalLink className="w-3 h-3 ml-0.5" />
          </button>
        )}

        {/* Top Live Revenue Pill */}
        <div className="hidden sm:flex items-center gap-2 bg-[#0A0A0C] px-3 py-1.5 rounded-full border border-[#1F1F23]">
          <span className="w-2 h-2 rounded-full bg-blue-500"></span>
          <span className="text-[11px] font-bold text-blue-400 tracking-tight">REVENUE: $182,491.00</span>
        </div>

        {/* Real-time SSE indicator */}
        <div
          title={sseConnected ? 'Real-time WebSocket/SSE connected' : 'Connecting to live events...'}
          className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium border ${
            sseConnected
              ? 'border-green-500/30 bg-green-500/10 text-green-400'
              : 'border-orange-500/30 bg-orange-500/10 text-orange-400 animate-pulse'
          }`}
        >
          <Radio className={`h-3 w-3 ${sseConnected ? 'animate-pulse' : ''}`} />
          <span className="hidden md:inline">{sseConnected ? 'Live Sync' : 'Connecting'}</span>
        </div>

        {/* Notifications Dropdown */}
        <div ref={notifRef} className="relative">
          <button
            id="btn_notifications"
            onClick={() => setShowNotifDropdown(!showNotifDropdown)}
            className="relative rounded-lg p-2 text-[#9CA3AF] hover:bg-[#1C1C22] hover:text-white transition-colors"
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white border-2 border-[#121216]">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifDropdown && (
            <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 rounded-xl border border-[#1F1F23] bg-[#121216] shadow-2xl z-50 overflow-hidden">
              <div className="flex items-center justify-between border-b border-[#1F1F23] px-4 py-3 bg-[#0E0E12]">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-white">Notifications Center</span>
                  {unreadCount > 0 && (
                    <span className="rounded-full bg-blue-600 px-1.5 py-0.2 text-[10px] font-semibold text-white">
                      {unreadCount} New
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAllRead}
                    className="text-[11px] text-blue-400 hover:text-blue-300 font-medium"
                  >
                    Mark all as read
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-[#1F1F23] p-1 custom-scrollbar">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-xs text-[#6B7280]">
                    No active notifications
                  </div>
                ) : (
                  notifications.map(n => (
                    <div
                      key={n.id}
                      onClick={() => handleMarkOneRead(n.id)}
                      className={`flex items-start gap-3 p-3 text-left transition-colors cursor-pointer rounded-lg ${
                        n.read ? 'opacity-60 hover:bg-[#16161A]' : 'bg-[#16161A] hover:bg-[#1C1C22]'
                      }`}
                    >
                      <div className="mt-0.5 shrink-0">
                        {n.severity === 'critical' && <AlertTriangle className="h-4 w-4 text-red-400" />}
                        {n.severity === 'warning' && <AlertTriangle className="h-4 w-4 text-orange-400" />}
                        {n.severity === 'success' && <CheckCircle2 className="h-4 w-4 text-green-400" />}
                        {n.severity === 'info' && <Info className="h-4 w-4 text-blue-400" />}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-semibold text-[#F3F4F6] truncate">{n.title}</p>
                          {!n.read && <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />}
                        </div>
                        <p className="text-[11px] text-[#9CA3AF] mt-0.5 line-clamp-2">{n.message}</p>
                        <span className="text-[9px] text-[#4B5563] mt-1 block font-mono">
                          {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Switcher / Profile */}
        <div ref={userRef} className="relative">
          <button
            id="btn_user_profile"
            onClick={() => setShowUserDropdown(!showUserDropdown)}
            className="flex items-center gap-2.5 rounded-lg border border-[#1F1F23] bg-[#0A0A0C] px-2.5 py-1.5 hover:bg-[#1C1C22] transition-colors"
          >
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="h-6 w-6 rounded-full object-cover ring-1 ring-blue-500"
            />
            <div className="hidden lg:flex flex-col text-left">
              <span className="text-xs font-semibold text-white leading-tight">{currentUser.name}</span>
              <span className="text-[10px] text-blue-400 font-medium capitalize">
                {currentUser.role.replace('_', ' ')}
              </span>
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-[#9CA3AF]" />
          </button>

          {showUserDropdown && (
            <div className="absolute right-0 top-full mt-2 w-64 rounded-xl border border-[#1F1F23] bg-[#121216] p-2 shadow-2xl z-50">
              <div className="px-3 py-2 border-b border-[#1F1F23]">
                <div className="text-xs font-bold text-white">{currentUser.name}</div>
                <div className="text-[11px] text-[#9CA3AF] truncate">{currentUser.email}</div>
                <div className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-green-400">
                  <Shield className="h-3 w-3" />
                  <span>2FA Active</span>
                </div>
              </div>

              <div className="py-1">
                <div className="px-3 py-1 text-[10px] font-bold uppercase text-[#4B5563] tracking-wider">
                  Switch Admin Persona
                </div>
                {allUsers.map(user => (
                  <button
                    key={user.id}
                    onClick={() => {
                      onSwitchUser(user);
                      setShowUserDropdown(false);
                    }}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-1.5 text-left text-xs transition-colors ${
                      user.id === currentUser.id
                        ? 'bg-blue-600/20 text-blue-300 font-semibold border border-blue-600/30'
                        : 'text-[#D1D5DB] hover:bg-[#1C1C22]'
                    }`}
                  >
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="h-5 w-5 rounded-full object-cover"
                    />
                    <div className="flex-1 truncate">
                      <div>{user.name}</div>
                      <div className="text-[10px] text-[#9CA3AF] capitalize">
                        {user.role.replace('_', ' ')}
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              <div className="border-t border-[#1F1F23] pt-1">
                <button
                  onClick={() => {
                    onNavigate('rbac');
                    setShowUserDropdown(false);
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-xs text-[#D1D5DB] hover:bg-[#1C1C22]"
                >
                  <span>Role & Access Config</span>
                  <ExternalLink className="h-3 w-3 text-[#4B5563]" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
