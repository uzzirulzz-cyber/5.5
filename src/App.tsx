import React, { useState, useEffect, useCallback } from 'react';
import { Sidebar } from './components/Sidebar.tsx';
import { Header } from './components/Header.tsx';
import { InvoiceModal } from './components/InvoiceModal.tsx';
import { NavModule, AdminUser, NotificationItem, Order, Product, CMSConfig } from './types.ts';
import { apiFetch } from './lib/api.ts';
import { StorefrontApp } from './components/storefront/StorefrontApp.tsx';
import { AdminLogin } from './components/AdminLogin.tsx';

// Views
import { DashboardView } from './components/views/DashboardView.tsx';
import { AnalyticsView } from './components/views/AnalyticsView.tsx';
import { CMSBuilderView } from './components/views/CMSBuilderView.tsx';
import { OrdersView } from './components/views/OrdersView.tsx';
import { CatalogProductsView } from './components/views/CatalogProductsView.tsx';
import { LicenseVaultView } from './components/views/LicenseVaultView.tsx';
import { SubscriptionsView } from './components/views/SubscriptionsView.tsx';
import { CouponsView } from './components/views/CouponsView.tsx';
import { IptvServersView } from './components/views/IptvServersView.tsx';
import { WooCommerceBridgeView } from './components/views/WooCommerceBridgeView.tsx';
import { CustomersView } from './components/views/CustomersView.tsx';
import { SupportTicketsView } from './components/views/SupportTicketsView.tsx';
import { TikTokLeadsView } from './components/views/TikTokLeadsView.tsx';
import { SocialAutomationView } from './components/views/SocialAutomationView.tsx';
import { MarketingCampaignsView } from './components/views/MarketingCampaignsView.tsx';
import { StaffAgentsView } from './components/views/StaffAgentsView.tsx';
import { FinancialLedgerView } from './components/views/FinancialLedgerView.tsx';
import { PaymentProofsView } from './components/views/PaymentProofsView.tsx';
import { PaymentGatewaysView } from './components/views/PaymentGatewaysView.tsx';
import { SecurityAuditView } from './components/views/SecurityAuditView.tsx';
import { RBACPermissionsView } from './components/views/RBACPermissionsView.tsx';
import { AffiliatesView } from './components/views/AffiliatesView.tsx';

export default function App() {
  const [appMode, setAppMode] = useState<'storefront' | 'admin'>('storefront');
  const [products, setProducts] = useState<Product[]>([]);
  const [cmsConfig, setCmsConfig] = useState<CMSConfig | undefined>(undefined);
  const [currentModule, setCurrentModule] = useState<NavModule>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [currentUser, setCurrentUser] = useState<AdminUser | null>(null);
  const [allUsers] = useState<AdminUser[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [sseConnected, setSseConnected] = useState(false);
  const [selectedInvoiceOrder, setSelectedInvoiceOrder] = useState<Order | null>(null);

  // Dynamic Badge counts
  const [badgeCounts, setBadgeCounts] = useState({
    pendingOrders: 0,
    pendingProofs: 0,
    openTickets: 0,
    lowStock: 0,
    iptvWarning: false,
  });

  // Fetch shared catalog & CMS
  const fetchProductsAndCMS = useCallback(async () => {
    try {
      const [prodRes, cmsRes] = await Promise.all([
        apiFetch<Product[]>('/api/products'),
        apiFetch<CMSConfig>('/api/cms'),
      ]);
      if (Array.isArray(prodRes)) setProducts(prodRes);
      if (cmsRes) setCmsConfig(cmsRes);
    } catch (e) {
      console.error('Error fetching products/CMS:', e);
    }
  }, []);

  // Fetch telemetry badges
  const fetchBadgeCounts = useCallback(async () => {
    try {
      const stats = await apiFetch<any>('/api/dashboard/stats');
      const metrics = stats?.metrics || {};
      setBadgeCounts({
        pendingOrders: metrics.pendingOrders ?? 0,
        pendingProofs: metrics.pendingProofs ?? 0,
        openTickets: metrics.openTickets ?? 0,
        lowStock: metrics.lowStockProducts ?? 0,
        iptvWarning: (metrics.iptvTotal ?? 0) > (metrics.iptvOnline ?? 0),
      });
    } catch (e) {
      console.error(e);
    }
  }, []);

  const fetchNotifications = useCallback(async () => {
    try {
      const data = await apiFetch<NotificationItem[]>('/api/notifications');
      setNotifications(data);
    } catch (e) {
      console.error(e);
    }
  }, []);

  useEffect(() => {
    fetchProductsAndCMS();
    fetchBadgeCounts();
    fetchNotifications();
  }, [fetchProductsAndCMS, fetchBadgeCounts, fetchNotifications]);

  // Real-time Server-Sent Events (SSE) listener
  useEffect(() => {
    let eventSource: EventSource | null = null;
    try {
      eventSource = new EventSource('/api/events');

      eventSource.onopen = () => {
        setSseConnected(true);
      };

      eventSource.onmessage = (event) => {
        try {
          const parsed = JSON.parse(event.data);
          if (parsed.type === 'notification') {
            setNotifications(prev => [parsed.data, ...prev]);
            fetchBadgeCounts();
          } else if (parsed.type === 'order_created' || parsed.type === 'order_updated') {
            fetchBadgeCounts();
          }
        } catch (err) {
          console.error('SSE Message parsing error:', err);
        }
      };

      eventSource.onerror = () => {
        setSseConnected(false);
      };
    } catch (e) {
      console.error('SSE Connection failed:', e);
    }

    return () => {
      if (eventSource) {
        eventSource.close();
      }
    };
  }, [fetchBadgeCounts]);

  const renderModuleView = () => {
    switch (currentModule) {
      case 'dashboard':
        return <DashboardView onNavigate={(m) => setCurrentModule(m as NavModule)} onOpenInvoice={setSelectedInvoiceOrder} />;
      case 'analytics':
        return <AnalyticsView />;
      case 'cms':
        return <CMSBuilderView />;
      case 'orders':
        return <OrdersView onOpenInvoice={setSelectedInvoiceOrder} />;
      case 'catalog':
        return <CatalogProductsView />;
      case 'licenses':
        return <LicenseVaultView />;
      case 'subscriptions':
        return <SubscriptionsView />;
      case 'coupons':
        return <CouponsView />;
      case 'iptv':
        return <IptvServersView />;
      case 'woocommerce':
        return <WooCommerceBridgeView />;
      case 'customers':
        return <CustomersView />;
      case 'tickets':
        return <SupportTicketsView />;
      case 'leads':
        return <TikTokLeadsView />;
      case 'social':
        return <SocialAutomationView />;
      case 'campaigns':
        return <MarketingCampaignsView />;
      case 'agents':
        return <StaffAgentsView />;
      case 'ledger':
        return <FinancialLedgerView />;
      case 'proofs':
        return <PaymentProofsView />;
      case 'gateways':
      case 'jazzcash':
        return <PaymentGatewaysView />;
      case 'security':
        return <SecurityAuditView />;
      case 'rbac':
        return <RBACPermissionsView />;
      case 'affiliates':
        return <AffiliatesView />;
      default:
        return <DashboardView onNavigate={(m) => setCurrentModule(m as NavModule)} onOpenInvoice={setSelectedInvoiceOrder} />;
    }
  };

  if (appMode === 'storefront') {
    return (
      <StorefrontApp
        products={products}
        cmsConfig={cmsConfig}
        onSwitchToAdmin={() => setAppMode('admin')}
      />
    );
  }

  if (!currentUser) {
    return <AdminLogin onAuthenticated={setCurrentUser} onCancel={() => setAppMode('storefront')} />;
  }

  return (
    <div className="flex h-screen w-full bg-[#020817] text-[#F3F4F6] font-sans antialiased overflow-hidden selection:bg-blue-600 selection:text-white">
      {/* Sidebar Navigation */}
      <Sidebar
        currentModule={currentModule}
        onSelectModule={setCurrentModule}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        badgeCounts={badgeCounts}
      />

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col overflow-hidden bg-transparent">
        {/* Global Navigation Header */}
        <Header
          currentModule={currentModule}
          onNavigate={setCurrentModule}
          currentUser={currentUser}
          onSwitchUser={setCurrentUser}
          allUsers={allUsers}
          notifications={notifications}
          onRefreshNotifications={fetchNotifications}
          sseConnected={sseConnected}
          onSwitchToStorefront={() => setAppMode('storefront')}
        />

        {/* Dynamic Viewport */}
        <main className="flex-1 overflow-y-auto p-3 sm:p-4 lg:p-5 custom-scrollbar">
          <div className="mx-auto max-w-[1180px]">
            {renderModuleView()}
          </div>
        </main>

        {/* Status Telemetry Footer from Elegant Dark Theme */}
        <footer className="h-10 sm:h-12 bg-[#121216] border-t border-[#1F1F23] px-6 sm:px-8 flex items-center justify-between text-[11px] text-[#4B5563] shrink-0 select-none">
          <div className="flex items-center gap-6 overflow-hidden">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full shadow-[0_0_6px_rgba(34,197,94,0.6)]"></span>
              <span>API Gateway: <strong className="text-[#9CA3AF] font-normal">Operational</strong></span>
            </div>
            <div className="hidden md:flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
              <span>WooCommerce Sync: <strong className="text-[#9CA3AF] font-normal">Active</strong></span>
            </div>
            <div className="hidden lg:flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
              <span>Financial Ledger: <strong className="text-[#9CA3AF] font-normal">Immutable</strong></span>
            </div>
          </div>
          <div className="text-[10px] text-[#4B5563]">
            &copy; 2026 PlayBeat Integrated Systems. Authorized Access Only.
          </div>
        </footer>
      </div>

      {/* Shared Invoice Modal */}
      {selectedInvoiceOrder && (
        <InvoiceModal
          order={selectedInvoiceOrder}
          onClose={() => setSelectedInvoiceOrder(null)}
        />
      )}
    </div>
  );
}
