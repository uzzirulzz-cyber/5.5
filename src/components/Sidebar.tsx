import React from 'react';
import {
  LayoutDashboard,
  Palette,
  BarChart3,
  ShoppingCart,
  Package,
  KeyRound,
  RefreshCw,
  Tag,
  Users,
  ShieldCheck,
  LifeBuoy,
  Tv,
  Store,
  Share2,
  Flame,
  Mail,
  Wallet,
  CreditCard,
  Building2,
  FileCheck2,
  FileText,
  UserCheck,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { NavModule } from '../types.ts';
import { PlayBeatBrandLogo } from './common/PlayBeatBrandLogo.tsx';

interface SidebarProps {
  currentModule: NavModule;
  onSelectModule: (module: NavModule) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  badgeCounts: {
    pendingOrders: number;
    pendingProofs: number;
    openTickets: number;
    lowStock: number;
    iptvWarning: boolean;
  };
}

interface NavGroup {
  label: string;
  items: {
    id: NavModule;
    label: string;
    icon: React.ElementType;
    badge?: number | string;
    badgeColor?: string;
  }[];
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentModule,
  onSelectModule,
  collapsed,
  onToggleCollapse,
  badgeCounts,
}) => {
  const groups: NavGroup[] = [
    {
      label: 'Core Overview',
      items: [
        { id: 'dashboard', label: 'Executive Dashboard', icon: LayoutDashboard },
        { id: 'analytics', label: 'Analytics & Traffic', icon: BarChart3 },
        { id: 'cms', label: 'Website Builder CMS', icon: Palette },
      ],
    },
    {
      label: 'Commerce & Orders',
      items: [
        {
          id: 'orders',
          label: 'Orders & Fulfillment',
          icon: ShoppingCart,
          badge: badgeCounts.pendingOrders > 0 ? badgeCounts.pendingOrders : undefined,
          badgeColor: 'bg-amber-500',
        },
        {
          id: 'catalog',
          label: 'Catalog Products',
          icon: Package,
          badge: badgeCounts.lowStock > 0 ? `${badgeCounts.lowStock} Low` : undefined,
          badgeColor: 'bg-rose-500',
        },
        { id: 'licenses', label: 'Digital License Vault', icon: KeyRound },
        { id: 'subscriptions', label: 'Subscriptions', icon: RefreshCw },
        { id: 'coupons', label: 'Discounts & Coupons', icon: Tag },
      ],
    },
    {
      label: 'Streaming & Integrations',
      items: [
        {
          id: 'iptv',
          label: 'IPTV M3U Servers',
          icon: Tv,
          badge: badgeCounts.iptvWarning ? 'Alert' : undefined,
          badgeColor: 'bg-rose-500',
        },
        { id: 'woocommerce', label: 'WooCommerce Bridge', icon: Store },
      ],
    },
    {
      label: 'Customer Relations',
      items: [
        { id: 'customers', label: 'Customer Accounts', icon: Users },
        {
          id: 'tickets',
          label: 'Support Tickets',
          icon: LifeBuoy,
          badge: badgeCounts.openTickets > 0 ? badgeCounts.openTickets : undefined,
          badgeColor: 'bg-indigo-500',
        },
        { id: 'leads', label: 'TikTok Leads Engine', icon: Flame },
      ],
    },
    {
      label: 'Marketing & Distribution',
      items: [
        { id: 'social', label: 'Social Automation', icon: Share2 },
        { id: 'campaigns', label: 'Email & SMS Campaigns', icon: Mail },
        { id: 'agents', label: 'Staff & AI Agents', icon: UserCheck },
        { id: 'affiliates', label: 'Affiliates & Partners', icon: Users },
      ],
    },
    {
      label: 'Finance & Gateways',
      items: [
        { id: 'ledger', label: 'Financial Balance', icon: Wallet },
        {
          id: 'proofs',
          label: 'Payment Proofs',
          icon: FileCheck2,
          badge: badgeCounts.pendingProofs > 0 ? badgeCounts.pendingProofs : undefined,
          badgeColor: 'bg-emerald-500',
        },
        { id: 'gateways', label: 'Payment Gateways', icon: CreditCard },
        { id: 'jazzcash', label: 'JazzCash Merchant', icon: Building2 },
      ],
    },
    {
      label: 'Administration & Security',
      items: [
        { id: 'security', label: 'Security & Audit Logs', icon: FileText },
        { id: 'rbac', label: 'Account & Permissions', icon: ShieldCheck },
      ],
    },
  ];

  return (
    <aside
      id="sidebar_nav"
      className={`relative flex flex-col border-r border-[#172746] bg-[#040a18] text-[#F3F4F6] transition-all duration-300 select-none ${
        collapsed ? 'w-20' : 'w-[194px]'
      }`}
    >
      {/* Brand Header */}
      <div className="flex h-[70px] items-center justify-between border-b border-[#172746] px-3">
        <div className="flex items-center gap-3 overflow-hidden">
          <PlayBeatBrandLogo customHeight={collapsed ? 34 : 47} showDomain={false} variant={collapsed ? 'icon-only' : 'full'} />
          {!collapsed && (
            <div className="flex items-center truncate">
              <span className="font-bold tracking-tight text-white text-lg">PlayBeat</span>
              <span className="text-blue-500 font-bold text-xs ml-1 px-1 py-0.5 rounded bg-blue-500/10">PRO</span>
            </div>
          )}
        </div>

        <button
          id="btn_toggle_sidebar"
          onClick={onToggleCollapse}
          className="rounded-md p-1.5 text-[#71809e] hover:bg-[#10203c] hover:text-white transition-colors"
          title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      {/* Navigation List */}
      <div className="flex-1 overflow-y-auto px-2 py-3 space-y-3 custom-scrollbar">
        {groups.map((group, gIdx) => (
          <div key={gIdx} className="space-y-1">
            {!collapsed ? (
              <div className="px-2 pt-2 pb-1 text-[9px] uppercase tracking-wider text-[#5d7195] font-semibold">
                {group.label}
              </div>
            ) : (
              <div className="h-px bg-[#1F1F23] my-2 mx-1" />
            )}

            {group.items.map(item => {
              const Icon = item.icon;
              const isActive = currentModule === item.id;

              return (
                <button
                  key={item.id}
                  id={`nav_item_${item.id}`}
                  onClick={() => onSelectModule(item.id)}
                  title={collapsed ? item.label : undefined}
                  className={`group relative flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors ${
                    isActive
                      ? 'bg-gradient-to-r from-[#125eea] to-[#1748c4] text-white font-semibold border border-[#3887ff] shadow-[0_0_18px_rgba(30,111,255,.35)]'
                      : 'text-[#aab8d0] hover:bg-[#0d1a31] hover:text-[#F3F4F6]'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 transition-transform group-hover:scale-105 ${
                      isActive ? 'text-white' : 'text-[#8fa1c0] group-hover:text-[#F3F4F6]'
                    }`}
                  />
                  {!collapsed && <span className="truncate flex-1 text-left">{item.label}</span>}

                  {item.badge !== undefined && (
                    <span
                      className={`inline-flex items-center justify-center rounded px-1.5 py-0.2 text-[10px] font-bold ${
                        item.badgeColor
                          ? `${item.badgeColor} text-white`
                          : 'bg-blue-600/20 text-blue-400 border border-blue-600/30'
                      } ${collapsed ? 'absolute -top-1 -right-1 h-4 w-4 px-0 rounded-full' : ''}`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* Footer status card */}
      {!collapsed ? (
        <div className="p-4 border-t border-[#1F1F23] bg-[#0E0E12]">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-xs font-bold text-white border border-[#1F1F23]">
              AD
            </div>
            <div>
              <div className="text-xs font-semibold text-white">Admin Super</div>
              <div className="text-[10px] text-green-500 font-bold uppercase tracking-wider flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]"></span>
                System Online
              </div>
            </div>
          </div>
          <div className="flex justify-between items-center px-0.5">
            <div className="flex gap-1.5 items-center">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]"></div>
              <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
              <div className="w-1.5 h-1.5 rounded-full bg-gray-600"></div>
            </div>
            <div className="text-[10px] text-[#4B5563] font-mono">v4.12.0-STABLE</div>
          </div>
        </div>
      ) : (
        <div className="p-3 border-t border-[#1F1F23] bg-[#0E0E12] flex flex-col items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]"></div>
        </div>
      )}
    </aside>
  );
};
