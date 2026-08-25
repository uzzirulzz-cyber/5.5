export type NavModule =
  | 'dashboard'
  | 'catalog'
  | 'orders'
  | 'licenses'
  | 'subscriptions'
  | 'cms'
  | 'analytics'
  | 'customers'
  | 'coupons'
  | 'tickets'
  | 'iptv'
  | 'woocommerce'
  | 'social'
  | 'leads'
  | 'campaigns'
  | 'ledger'
  | 'gateways'
  | 'jazzcash'
  | 'proofs'
  | 'security'
  | 'agents'
  | 'affiliates'
  | 'rbac';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'super_admin' | 'admin' | 'manager' | 'support_agent' | 'sales_rep' | 'moderator' | 'finance' | 'marketing' | 'fulfillment';
  avatar: string;
  twoFactorEnabled: boolean;
  status: 'active' | 'suspended';
  lastLogin: string;
}

export interface StaffAgent {
  id: string;
  name: string;
  email: string;
  role: 'support_agent' | 'sales_rep' | 'moderator' | 'ai_assistant';
  commissionRate: number;
  status: 'active' | 'offline';
  salesClosed?: number;
  revenueGenerated?: number;
  conversionRate?: number;
}

export interface Affiliate {
  id: string;
  name: string;
  email: string;
  referralCode: string;
  commissionRate: number;
  tier: 'Bronze' | 'Silver' | 'Gold' | 'Diamond';
  totalReferrals: number;
  totalEarnings: number;
  unpaidBalance: number;
  paymentMethod: string;
  payoutAddress: string;
  status: 'active' | 'inactive';
}

export interface RoleDefinition {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  usersCount: number;
}

export interface IpRule {
  id: string;
  ip: string;
  type: 'blacklist' | 'whitelist';
  reason: string;
  createdAt: string;
}

export interface Session {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  role: string;
  ip: string;
  userAgent: string;
  location: string;
  createdAt: string;
  lastActive: string;
  current: boolean;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: 'active' | 'disabled' | 'unverified';
  totalSpent: number;
  ordersCount: number;
  walletBalance: number;
  registeredAt: string;
  notes: string[];
  tags: string[];
  assignedAgentId?: string;
  assignedAgentName?: string;
  country: string;
}

export interface ProductVariant {
  id: string;
  name: string;
  duration: '1 Month' | '3 Months' | '6 Months' | '1 Year' | 'Custom Duration';
  price: number;
  salePrice?: number;
  costPrice: number;
  sku: string;
  stock: number;
  active: boolean;
}

export interface Product {
  id: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  brand: string;
  sku: string;
  price: number;
  salePrice?: number;
  costPrice: number;
  stock: number;
  availability: 'in_stock' | 'out_of_stock' | 'pre_order';
  status: 'active' | 'archived' | 'draft';
  tags: string[];
  seoTitle: string;
  seoDescription: string;
  images: string[];
  variants: ProductVariant[];
  customFields: { key: string; value: string }[];
  isDigital: boolean;
  createdAt: string;
  updatedAt: string;
  rating?: number;
  currency?: string;
  prices?: { USD?: number; PKR?: number; AED?: number; GBP?: number };
  source?: string;
}

export interface LicenseKey {
  id: string;
  productId: string;
  productTitle: string;
  variantId: string;
  variantName: string;
  keyMasked: string;
  rawKey?: string;
  status: 'unused' | 'assigned' | 'delivered' | 'expired' | 'revoked';
  orderId?: string;
  orderNumber?: string;
  customerId?: string;
  customerEmail?: string;
  expiryDate?: string;
  createdAt: string;
  deliveredAt?: string;
  key?: string;
  assignedAt?: string;
}

export interface OrderItem {
  productId: string;
  productTitle: string;
  variantId: string;
  variantName: string;
  price: number;
  quantity: number;
  licenseKey?: string;
  unitPrice?: number;
}

export interface OrderTimeline {
  id: string;
  timestamp: string;
  action: string;
  actor: string;
  note?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  items: OrderItem[];
  subtotal: number;
  discountAmount: number;
  couponCode?: string;
  totalAmount: number;
  currency: string;
  paymentMethod: 'Stripe' | 'Lemon Squeezy' | 'JazzCash' | 'EasyPaisa' | 'Bank Transfer';
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  fulfillmentStatus: 'unfulfilled' | 'processing' | 'fulfilled';
  status: 'pending' | 'paid' | 'processing' | 'fulfilled' | 'completed' | 'cancelled' | 'refunded' | 'disputed';
  paymentProofUrl?: string;
  paymentRefNumber?: string;
  notesInternal: string[];
  notesCustomer?: string;
  invoiceNumber: string;
  createdAt: string;
  updatedAt: string;
  timeline: OrderTimeline[];
  assignedAgentId?: string;
  paymentGateway?: string;
  total?: number;
  trackingNumber?: string;
  licenseKeys?: string[];
}

export interface Subscription {
  id: string;
  subscriptionNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  planName: string;
  productId: string;
  variantId: string;
  amount: number;
  billingCycle: 'Monthly' | 'Quarterly' | 'Biannual' | 'Yearly';
  status: 'active' | 'expiring' | 'paused' | 'cancelled' | 'expired';
  startDate: string;
  nextRenewalDate: string;
  autoRenew: boolean;
  paymentHistory: { date: string; amount: number; status: string; invoiceId: string }[];
  serverDetails?: { serverName: string; m3uUrl: string };
  plan?: string;
  nextBilling?: string;
}

export interface Coupon {
  id: string;
  code: string;
  type: 'percentage' | 'fixed';
  value: number;
  minOrder: number;
  maxDiscount: number;
  usageLimit: number;
  usageCount: number;
  perCustomerLimit: number;
  validFrom: string;
  validTo: string;
  firstOrderOnly: boolean;
  subscriptionOnly: boolean;
  active: boolean;
  applicableCategory?: string;
  applicableProductId?: string;
}

export interface TicketMessage {
  id: string;
  sender: 'customer' | 'admin' | 'system';
  senderName: string;
  message: string;
  attachments?: string[];
  timestamp: string;
}

export interface SupportTicket {
  id: string;
  ticketNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  subject: string;
  department: 'Billing' | 'Technical / IPTV' | 'License Issue' | 'Account' | 'General';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'pending' | 'in_progress' | 'resolved' | 'closed';
  assignedAgentId?: string;
  assignedAgentName?: string;
  tags: string[];
  slaDueAt: string;
  messages: TicketMessage[];
  internalNotes: { id: string; author: string; text: string; date: string }[];
  createdAt: string;
  updatedAt: string;
}

export interface IptvServer {
  id: string;
  name: string;
  provider: string;
  hostUrl: string;
  m3uSourceUrl: string;
  status: 'online' | 'offline' | 'degraded';
  channelCount: number;
  categoriesCount: number;
  healthScore: number;
  lastSyncAt: string;
  refreshIntervalMins: number;
  errorLog: { timestamp: string; error: string }[];
  categories: string[];
  channelsSample: { name: string; category: string; streamUrl: string; status: 'live' | 'buffering' }[];
}

export interface WooCommerceConfig {
  storeUrl: string;
  consumerKey: string;
  consumerSecret: string;
  status: 'connected' | 'disconnected' | 'error';
  autoSync: boolean;
  syncIntervalHours: number;
  lastSyncAt: string;
  productsCount: number;
  ordersCount: number;
}

export interface WooCommerceLog {
  id: string;
  timestamp: string;
  type: 'products' | 'orders' | 'inventory' | 'categories';
  action: 'sync_in' | 'sync_out';
  status: 'success' | 'failed' | 'partial';
  details: string;
  recordsCount: number;
}

export interface SocialPost {
  id: string;
  platforms: ('tiktok' | 'instagram' | 'twitter' | 'facebook')[];
  content: string;
  mediaUrls: string[];
  status: 'draft' | 'scheduled' | 'published' | 'failed';
  scheduledFor?: string;
  publishedAt?: string;
  campaign?: string;
  metrics: { impressions: number; reach: number; engagements: number; shares: number };
  error?: string;
  createdAt: string;
}

export interface TikTokLead {
  id: string;
  name: string;
  email: string;
  phone: string;
  campaign: string;
  source: 'TikTok Ads' | 'TikTok Bio' | 'TikTok Live' | 'Organic Video';
  status: 'new' | 'contacted' | 'qualified' | 'converted' | 'lost';
  assignedAgentId?: string;
  assignedAgentName?: string;
  notes: { id: string; text: string; author: string; timestamp: string }[];
  tags: string[];
  followUpDate?: string;
  valueEstimate: number;
  createdAt: string;
}

export interface Campaign {
  id: string;
  name: string;
  type: 'email' | 'sms';
  subject: string;
  content: string;
  segment: 'all' | 'subscribers' | 'vip_customers' | 'inactive_30d' | 'new_leads';
  scheduledFor?: string;
  status: 'draft' | 'scheduled' | 'sending' | 'sent' | 'failed';
  stats: { recipients: number; delivered: number; opens: number; clicks: number; unsubscribes: number };
  testSentTo: string[];
  createdAt: string;
  spend?: number;
  budget?: number;
  revenue?: number;
  conversions?: number;
  roas?: number;
}

export interface LedgerEntry {
  id: string;
  transactionId: string;
  type: 'credit' | 'debit' | 'adjustment' | 'fee' | 'refund' | 'withdrawal';
  category: 'sale' | 'subscription' | 'refund' | 'gateway_fee' | 'payout' | 'manual_adj';
  amount: number;
  runningBalance: number;
  currency: string;
  referenceType: 'order' | 'refund' | 'payout' | 'manual' | 'fee';
  referenceId: string;
  description: string;
  user: string;
  timestamp: string;
  notes?: string;
}

export type PaymentGateway = PaymentGatewayConfig;

export interface PaymentGatewayConfig {
  id: string;
  key: 'stripe' | 'lemonsqueezy' | 'jazzcash' | 'easypaisa' | 'bank_transfer' | string;
  name: string;
  enabled: boolean;
  mode: 'sandbox' | 'live';
  currency: string;
  credentials: Record<string, string>;
  webhookUrl: string;
  webhookStatus: 'active' | 'failing' | 'unconfigured';
  priority: number;
  feeRate: number;
  transactionsTotal: number;
  totalVolume?: number;
  code?: string;
  feePercentage?: number;
}

export interface PaymentProof {
  id: string;
  orderId?: string;
  orderNumber: string;
  customerId?: string;
  customerName: string;
  customerEmail?: string;
  amount: number;
  currency?: string;
  paymentMethod: string;
  proofUrl?: string;
  imageUrl?: string;
  referenceNumber?: string;
  status: 'pending' | 'approved' | 'rejected' | 'request_new' | string;
  uploadedAt?: string;
  reviewedAt?: string;
  reviewerName?: string;
  notes?: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userEmail?: string;
  userName?: string;
  actorName?: string;
  actorRole?: string;
  role?: string;
  action: string;
  module?: string;
  resource?: string;
  targetRecord?: string;
  previousValue?: string;
  newValue?: string;
  ip?: string;
  ipAddress?: string;
  userAgent?: string;
  status?: string;
}

export interface SuperAgent {
  id: string;
  name: string;
  email: string;
  phone: string;
  code: string;
  status: 'active' | 'frozen' | 'inactive';
  role: 'Master Distributor' | 'Senior Reseller' | 'Affiliate Agent';
  commissionRate: number;
  totalCustomers: number;
  totalOrders: number;
  totalSales: number;
  totalCommissionsEarned: number;
  totalCommissionsPaid: number;
  pendingCommission: number;
  invitedAt: string;
  lastActive: string;
}

export interface CMSSection {
  id: string;
  type: 'hero' | 'featured_products' | 'categories' | 'promo_banner' | 'trending' | 'testimonials' | 'faq' | 'cta' | 'announcement';
  title: string;
  order: number;
  visible: boolean;
  content: Record<string, any>;
}

export interface CMSBranding {
  logoUrl?: string;
  logoHeight?: number;
  logoType?: 'preset_chrome' | 'preset_minimal' | 'preset_cyber' | 'preset_gold' | 'custom_url' | 'upload';
  storeName?: string;
  storeDomain?: string;
  tagline?: string;
  faviconUrl?: string;
  badgeText?: string;
}

export interface CMSConfig {
  branding?: CMSBranding;
  hero?: {
    headline?: string;
    subheadline?: string;
    ctaText?: string;
    ctaLink?: string;
    secondaryCtaText?: string;
    secondaryCtaLink?: string;
  };
  homepageSections: CMSSection[];
  theme: {
    primaryColor: string;
    accentColor: string;
    fontHeading: string;
    fontBody: string;
    borderRadius: string;
    layoutStyle: 'modern' | 'compact' | 'luxury';
    darkCanvas: boolean;
  };
  navigation: { id: string; label: string; link: string; order: number }[];
  footer: { copyright: string; tagline: string; links: { label: string; url: string }[]; social: Record<string, string> };
  announcementBar: { text: string; link: string; enabled: boolean; bgColor: string; textColor: string };
  revisions: { id: string; publishedAt: string; publishedBy: string; snapshot: string; note: string }[];
  isDraftModified: boolean;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'order' | 'payment' | 'stock' | 'subscription' | 'ticket' | 'proof' | 'security' | 'server';
  severity: 'info' | 'warning' | 'critical' | 'success';
  link?: string;
  read: boolean;
  createdAt: string;
}

// ==========================================
// STOREFRONT TYPES
// ==========================================
export type StorefrontPage =
  | 'home'
  | 'shop'
  | 'product_detail'
  | 'cart'
  | 'checkout'
  | 'order_confirmation'
  | 'account'
  | 'tracking'
  | 'support'
  | 'wishlist'
  | 'deals'
  | 'categories';

export type Currency = 'PKR' | 'USD' | 'AED' | 'GBP';

export interface CartItem {
  productId: string;
  productTitle: string;
  productSlug: string;
  productImage: string;
  variantId: string;
  variantName: string;
  duration: string;
  price: number;
  salePrice?: number;
  quantity: number;
  sku: string;
  isDigital: boolean;
  maxStock: number;
}

export interface CustomerReview {
  id: string;
  productId: string;
  customerId: string;
  customerName: string;
  customerCountry: string;
  rating: number;
  headline: string;
  comment: string;
  isVerifiedPurchase: boolean;
  date: string;
  helpfulCount: number;
  verifiedPurchase?: boolean;
  createdAt?: string;
}

export type CustomerAccountTab =
  | 'overview'
  | 'orders'
  | 'vault'
  | 'subscriptions'
  | 'tickets'
  | 'wishlist'
  | 'profile'
  | 'security';

