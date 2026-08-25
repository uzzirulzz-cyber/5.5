import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import 'dotenv/config';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'super_admin' | 'admin' | 'manager' | 'support_agent' | 'finance' | 'marketing' | 'fulfillment';
  avatar: string;
  twoFactorEnabled: boolean;
  status: 'active' | 'suspended';
  lastLogin: string;
  passwordHash?: string;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${hash}`;
}

export function verifyPassword(password: string, storedHash?: string): boolean {
  if (!storedHash?.startsWith('scrypt$')) return false;
  const [, salt, expected] = storedHash.split('$');
  if (!salt || !expected) return false;
  const actual = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(actual, 'hex'), Buffer.from(expected, 'hex'));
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
  rawKey: string;
  status: 'unused' | 'assigned' | 'delivered' | 'expired' | 'revoked';
  orderId?: string;
  orderNumber?: string;
  customerId?: string;
  customerEmail?: string;
  expiryDate?: string;
  createdAt: string;
  deliveredAt?: string;
}

export interface OrderItem {
  productId: string;
  productTitle: string;
  variantId: string;
  variantName: string;
  price: number;
  quantity: number;
  licenseKey?: string;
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

export interface WooCommerceLog {
  id: string;
  timestamp: string;
  type: 'products' | 'orders' | 'inventory' | 'categories';
  action: 'sync_in' | 'sync_out';
  status: 'success' | 'failed' | 'partial';
  details: string;
  recordsCount: number;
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

export interface PaymentGatewayConfig {
  id: string;
  key: 'stripe' | 'lemonsqueezy' | 'jazzcash' | 'easypaisa' | 'bank_transfer';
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
}

export interface PaymentProof {
  id: string;
  orderId: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  proofUrl: string;
  referenceNumber: string;
  status: 'pending' | 'approved' | 'rejected' | 'request_new';
  uploadedAt: string;
  reviewedAt?: string;
  reviewerName?: string;
  notes: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userEmail: string;
  userName: string;
  role: string;
  action: string;
  module: string;
  targetRecord: string;
  previousValue?: string;
  newValue?: string;
  ip: string;
  userAgent: string;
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
}

export interface WishlistRecord {
  customerId: string;
  productIds: string[];
}

export interface DatabaseSchema {
  adminUsers: AdminUser[];
  sessions: Session[];
  customers: Customer[];
  products: Product[];
  licenses: LicenseKey[];
  orders: Order[];
  subscriptions: Subscription[];
  coupons: Coupon[];
  tickets: SupportTicket[];
  iptvServers: IptvServer[];
  woocommerceConfig: WooCommerceConfig;
  woocommerceLogs: WooCommerceLog[];
  socialPosts: SocialPost[];
  tiktokLeads: TikTokLead[];
  campaigns: Campaign[];
  ledger: LedgerEntry[];
  gateways: PaymentGatewayConfig[];
  paymentProofs: PaymentProof[];
  auditLogs: AuditLog[];
  superAgents: SuperAgent[];
  cmsConfig: CMSConfig;
  notifications: NotificationItem[];
  reviews: CustomerReview[];
  wishlists: WishlistRecord[];
}

function getEmptyDatabase(): DatabaseSchema {
  return {
    adminUsers: [],
    sessions: [],
    customers: [],
    products: [],
    licenses: [],
    orders: [],
    subscriptions: [],
    coupons: [],
    tickets: [],
    iptvServers: [],
    woocommerceConfig: {
      storeUrl: '',
      consumerKey: '',
      consumerSecret: '',
      status: 'disconnected',
      autoSync: false,
      syncIntervalHours: 6,
      lastSyncAt: '',
      productsCount: 0,
      ordersCount: 0,
    },
    woocommerceLogs: [],
    socialPosts: [],
    tiktokLeads: [],
    campaigns: [],
    ledger: [],
    gateways: [],
    paymentProofs: [],
    auditLogs: [],
    superAgents: [],
    cmsConfig: {
      branding: { storeName: 'PLAYBEAT', logoHeight: 38, logoType: 'preset_chrome' },
      homepageSections: [],
      theme: {
        primaryColor: '#2563eb',
        accentColor: '#8b5cf6',
        fontHeading: 'Inter',
        fontBody: 'Inter',
        borderRadius: '0.75rem',
        layoutStyle: 'modern',
        darkCanvas: true,
      },
      navigation: [],
      footer: { copyright: '', tagline: '', links: [], social: {} },
      announcementBar: { text: '', link: '', enabled: false, bgColor: '#111827', textColor: '#ffffff' },
      revisions: [],
      isDraftModified: false,
    },
    notifications: [],
    reviews: [],
    wishlists: [],
  };
}

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'playbeat_db.json');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function getInitialSeedData(): DatabaseSchema {
  const now = new Date();
  const isoNow = now.toISOString();
  const pastDays = (d: number) => new Date(now.getTime() - d * 86400000).toISOString();
  const futureDays = (d: number) => new Date(now.getTime() + d * 86400000).toISOString();

  return {
    adminUsers: [
      {
        id: 'usr_super_01',
        name: 'Alexander Sterling',
        email: 'alexander@playbeat.io',
        role: 'super_admin',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        twoFactorEnabled: true,
        status: 'active',
        lastLogin: isoNow,
      },
      {
        id: 'usr_admin_02',
        name: 'Sophia Chen',
        email: 'sophia.c@playbeat.io',
        role: 'admin',
        avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
        twoFactorEnabled: true,
        status: 'active',
        lastLogin: pastDays(1),
      },
      {
        id: 'usr_support_03',
        name: 'Marcus Vance',
        email: 'marcus.v@playbeat.io',
        role: 'support_agent',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
        twoFactorEnabled: false,
        status: 'active',
        lastLogin: pastDays(0.5),
      },
      {
        id: 'usr_fin_04',
        name: 'Elena Rostova',
        email: 'elena.r@playbeat.io',
        role: 'finance',
        avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
        twoFactorEnabled: true,
        status: 'active',
        lastLogin: pastDays(2),
      },
    ],
    sessions: [
      {
        id: 'sess_current_01',
        userId: 'usr_super_01',
        userName: 'Alexander Sterling',
        userEmail: 'alexander@playbeat.io',
        role: 'super_admin',
        ip: '192.168.1.102',
        userAgent: 'Chrome 128 / macOS 14.5 Sonoma',
        location: 'Singapore, SG',
        createdAt: pastDays(0.2),
        lastActive: isoNow,
        current: true,
      },
      {
        id: 'sess_02',
        userId: 'usr_super_01',
        userName: 'Alexander Sterling',
        userEmail: 'alexander@playbeat.io',
        role: 'super_admin',
        ip: '103.24.120.45',
        userAgent: 'Safari 17 / iPadOS',
        location: 'Tokyo, JP',
        createdAt: pastDays(3),
        lastActive: pastDays(1),
        current: false,
      },
      {
        id: 'sess_03',
        userId: 'usr_admin_02',
        userName: 'Sophia Chen',
        userEmail: 'sophia.c@playbeat.io',
        role: 'admin',
        ip: '172.56.21.90',
        userAgent: 'Firefox 129 / Windows 11',
        location: 'New York, US',
        createdAt: pastDays(1),
        lastActive: pastDays(0.5),
        current: false,
      },
    ],
    customers: [
      {
        id: 'cust_101',
        name: 'David Miller',
        email: 'david.miller@gmail.com',
        phone: '+1 (555) 349-8201',
        status: 'active',
        totalSpent: 489.50,
        ordersCount: 6,
        walletBalance: 25.00,
        registeredAt: pastDays(120),
        notes: ['VIP Customer - Prefers IPTV 4K sports streams', 'Always pays via Stripe'],
        tags: ['VIP', 'IPTV Streamer', 'Auto-Renew'],
        assignedAgentId: 'agt_01',
        assignedAgentName: 'Zubair Khan (Prime Reseller)',
        country: 'United States',
      },
      {
        id: 'cust_102',
        name: 'Fatima Al-Sayed',
        email: 'fatima.sayed@hotmail.com',
        phone: '+971 50 123 4567',
        status: 'active',
        totalSpent: 1250.00,
        ordersCount: 14,
        walletBalance: 110.00,
        registeredAt: pastDays(240),
        notes: ['Bulk buyer for family subscriptions', 'Requested Arabic VOD package update'],
        tags: ['VIP', 'Bulk Reseller', 'Middle East'],
        assignedAgentId: 'agt_02',
        assignedAgentName: 'Bilal Ahmed (Gulf Master)',
        country: 'United Arab Emirates',
      },
      {
        id: 'cust_103',
        name: 'Tariq Mehmood',
        email: 'tariq.m88@gmail.com',
        phone: '+92 300 8923411',
        status: 'active',
        totalSpent: 175.00,
        ordersCount: 3,
        walletBalance: 0.00,
        registeredAt: pastDays(45),
        notes: ['Pays with JazzCash manual proofs', 'Verified CNIC transaction ref'],
        tags: ['JazzCash User', 'Yearly Plan'],
        country: 'Pakistan',
      },
      {
        id: 'cust_104',
        name: 'Chloe Laurent',
        email: 'chloe.laurent@outlook.fr',
        phone: '+33 6 42 98 11 02',
        status: 'active',
        totalSpent: 310.00,
        ordersCount: 4,
        walletBalance: 15.00,
        registeredAt: pastDays(80),
        notes: ['Requested French server node switch'],
        tags: ['Europe', 'Lossless Audio'],
        country: 'France',
      },
      {
        id: 'cust_105',
        name: 'Michael Chang',
        email: 'mchang@techcorp.io',
        phone: '+1 (415) 890-3321',
        status: 'unverified',
        totalSpent: 0.00,
        ordersCount: 0,
        walletBalance: 0.00,
        registeredAt: pastDays(2),
        notes: ['Registered via TikTok Promo Campaign', 'Awaiting email validation'],
        tags: ['TikTok Lead', 'New'],
        country: 'Canada',
      },
      {
        id: 'cust_106',
        name: 'Stefan Becker',
        email: 's.becker@berlin-web.de',
        phone: '+49 170 554 9912',
        status: 'disabled',
        totalSpent: 45.00,
        ordersCount: 1,
        walletBalance: 0.00,
        registeredAt: pastDays(95),
        notes: ['Account suspended for chargeback abuse - Case #CB-882'],
        tags: ['Suspended', 'Dispute'],
        country: 'Germany',
      },
    ],
    products: [
      {
        id: 'prod_iptv_ultra',
        title: 'PlayBeat IPTV Ultra 4K UHD VIP (18,000+ Channels & VOD)',
        slug: 'playbeat-iptv-ultra-4k-uhd',
        description: 'Premium ultra-low latency IPTV stream access featuring live sports in 4K 60fps, cinema VOD library, multi-device support, and 99.9% uptime SLA anti-freeze tech.',
        category: 'IPTV Streams',
        brand: 'PlayBeat Media',
        sku: 'PB-IPTV-4K',
        price: 19.99,
        salePrice: 14.99,
        costPrice: 4.50,
        stock: 450,
        availability: 'in_stock',
        status: 'active',
        tags: ['4K', 'Live Sports', 'IPTV', 'Anti-Freeze', 'Instant Activation'],
        seoTitle: 'Best 4K IPTV Service 2026 | PlayBeat Ultra UHD Stream',
        seoDescription: 'Stream over 18,000 live channels & 60,000 movies in crystal clear 4K UHD. Instant activation, 24/7 technical support.',
        images: [
          'https://images.unsplash.com/photo-1593784991095-a205069470b6?w=600&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?w=600&auto=format&fit=crop&q=80',
        ],
        variants: [
          { id: 'var_iptv_1m', name: '1 Month Pass', duration: '1 Month', price: 14.99, salePrice: 12.99, costPrice: 4.00, sku: 'PB-IPTV-1M', stock: 120, active: true },
          { id: 'var_iptv_3m', name: '3 Months VIP Pass', duration: '3 Months', price: 39.99, salePrice: 34.99, costPrice: 10.00, sku: 'PB-IPTV-3M', stock: 150, active: true },
          { id: 'var_iptv_6m', name: '6 Months Pro Pass', duration: '6 Months', price: 69.99, salePrice: 59.99, costPrice: 18.00, sku: 'PB-IPTV-6M', stock: 95, active: true },
          { id: 'var_iptv_1y', name: '12 Months Ultimate VIP', duration: '1 Year', price: 119.99, salePrice: 99.99, costPrice: 32.00, sku: 'PB-IPTV-1Y', stock: 85, active: true },
        ],
        customFields: [{ key: 'EPG Guide', value: 'Included' }, { key: 'Connections', value: '2 Simultaneous Devices' }],
        isDigital: true,
        createdAt: pastDays(180),
        updatedAt: pastDays(2),
      },
      {
        id: 'prod_music_lossless',
        title: 'PlayBeat Hi-Res Lossless Master Audio Pass',
        slug: 'playbeat-hires-lossless-audio',
        description: 'Direct studio master FLAC 24-bit 192kHz audio streaming subscription. Unlimited offline cache, spatial audio, and personalized AI smart playlists.',
        category: 'Audio Streaming',
        brand: 'PlayBeat Sound',
        sku: 'PB-AUDIO-FLAC',
        price: 12.99,
        costPrice: 2.50,
        stock: 890,
        availability: 'in_stock',
        status: 'active',
        tags: ['HiFi', 'FLAC', 'Lossless', 'Studio Quality', 'Music'],
        seoTitle: 'Hi-Res Lossless Audio Pass | PlayBeat Sound Studio',
        seoDescription: 'Experience studio master sound quality with PlayBeat Lossless FLAC stream pass.',
        images: [
          'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=600&auto=format&fit=crop&q=80',
        ],
        variants: [
          { id: 'var_mus_1m', name: '1 Month Solo', duration: '1 Month', price: 12.99, costPrice: 2.50, sku: 'PB-MUS-1M', stock: 300, active: true },
          { id: 'var_mus_1y', name: '1 Year Family Master (6 Accounts)', duration: '1 Year', price: 99.99, salePrice: 79.99, costPrice: 20.00, sku: 'PB-MUS-1Y', stock: 590, active: true },
        ],
        customFields: [{ key: 'Bitrate', value: 'Up to 9216 kbps' }, { key: 'Format', value: 'FLAC / ALAC' }],
        isDigital: true,
        createdAt: pastDays(150),
        updatedAt: pastDays(10),
      },
      {
        id: 'prod_game_pass',
        title: 'PlayBeat Gaming VIP Key Activation Code',
        slug: 'playbeat-gaming-vip-key',
        description: 'Instant genuine activation key for cross-platform cloud gaming with ultra latency servers and VIP matchmaking perks.',
        category: 'Games',
        brand: 'PlayBeat Gaming',
        sku: 'PB-GAME-VIP',
        price: 29.99,
        salePrice: 24.99,
        costPrice: 8.00,
        stock: 12,
        availability: 'in_stock',
        status: 'active',
        tags: ['Gaming', 'Cloud', 'Key Code', 'Trending', 'Instant Delivery'],
        seoTitle: 'Gaming Cloud VIP Key Activation | PlayBeat',
        seoDescription: 'High performance gaming key activation with low ping cluster access.',
        images: [
          'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=600&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600&auto=format&fit=crop&q=80',
        ],
        variants: [
          { id: 'var_game_1m', name: '1 Month Pass', duration: '1 Month', price: 9.99, costPrice: 3.00, sku: 'PB-GAME-1M', stock: 50, active: true },
          { id: 'var_game_3m', name: '3 Months Cloud Pass', duration: '3 Months', price: 24.99, costPrice: 8.00, sku: 'PB-GAME-3M', stock: 12, active: true },
          { id: 'var_game_1y', name: '12 Months Ultimate Pass', duration: '1 Year', price: 79.99, salePrice: 69.99, costPrice: 22.00, sku: 'PB-GAME-1Y', stock: 35, active: true },
        ],
        customFields: [{ key: 'Server Region', value: 'Global Anycast' }],
        isDigital: true,
        createdAt: pastDays(90),
        updatedAt: pastDays(1),
      },
      {
        id: 'prod_projector_laser',
        title: 'PlayBeat LaserCinema 4K Ultra Short Throw Smart Projector (3000 ANSI Lumens)',
        slug: 'playbeat-lasercinema-4k-ust-smart-projector',
        description: 'Flagship 4K UHD ALPD Laser Technology with 3000 ANSI Lumens, 150-inch projection from 9 inches away, Android TV 13, Dolby Vision & Atmos soundbar built-in. Express courier shipping with 2-year replacement warranty.',
        category: 'Smart Projectors',
        brand: 'PlayBeat Vision',
        sku: 'PB-PROJ-4K-UST',
        price: 899.99,
        salePrice: 749.99,
        costPrice: 420.00,
        stock: 24,
        availability: 'in_stock',
        status: 'active',
        tags: ['Smart Projector', '4K Laser', 'Dolby Vision', 'Android TV', 'Best Seller', 'Express Delivery'],
        seoTitle: 'PlayBeat LaserCinema 4K Ultra Short Throw Projector | PlayBeat Digital',
        seoDescription: 'Experience true 150-inch 4K home theater cinema with ALPD laser brilliance and 3000 ANSI lumens.',
        images: [
          'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=600&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1593784991095-a205069470b6?w=600&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?w=600&auto=format&fit=crop&q=80',
        ],
        variants: [
          { id: 'var_proj_std', name: 'Standard Projector Only', duration: 'Custom Duration', price: 749.99, salePrice: 699.99, costPrice: 420.00, sku: 'PB-PROJ-STD', stock: 18, active: true },
          { id: 'var_proj_bundle', name: 'Pro Bundle + 120" ALR Ambient Screen', duration: 'Custom Duration', price: 999.99, salePrice: 899.99, costPrice: 540.00, sku: 'PB-PROJ-BND', stock: 6, active: true },
        ],
        customFields: [
          { key: 'Brightness', value: '3000 ANSI Lumens' },
          { key: 'Resolution', value: '3840 x 2160 (4K UHD)' },
          { key: 'Audio', value: '60W Dolby Atmos Soundbar' },
          { key: 'Warranty', value: '2-Year Direct Global Replacement' }
        ],
        isDigital: false,
        createdAt: pastDays(60),
        updatedAt: pastDays(1),
      },
      {
        id: 'prod_projector_beam',
        title: 'PlayBeat BeamPro 4K HDR Portable Pocket Smart Projector (Auto-Focus)',
        slug: 'playbeat-beampro-4k-hdr-portable-projector',
        description: 'Compact cinema powerhouse with instant TOF Auto-Focus, 120" crystal projection, built-in 4-hour battery, WiFi 6, and Google Play Store streaming apps.',
        category: 'Smart Projectors',
        brand: 'PlayBeat Vision',
        sku: 'PB-PROJ-PORT',
        price: 299.99,
        salePrice: 249.99,
        costPrice: 110.00,
        stock: 45,
        availability: 'in_stock',
        status: 'active',
        tags: ['Smart Projector', 'Portable', 'Battery Powered', 'Auto-Focus', 'Trending'],
        seoTitle: 'PlayBeat BeamPro Portable Smart Projector | PlayBeat',
        seoDescription: 'Pocket-sized cinema on the go with built-in battery and auto-keystone correction.',
        images: [
          'https://images.unsplash.com/photo-1545128485-c400e7702796?w=600&auto=format&fit=crop&q=80',
        ],
        variants: [
          { id: 'var_proj_port_1', name: 'Midnight Matte Black', duration: 'Custom Duration', price: 249.99, costPrice: 110.00, sku: 'PB-PROJ-PORT-BLK', stock: 30, active: true },
          { id: 'var_proj_port_2', name: 'Titanium Silver + Travel Case', duration: 'Custom Duration', price: 279.99, salePrice: 269.99, costPrice: 125.00, sku: 'PB-PROJ-PORT-SLV', stock: 15, active: true },
        ],
        customFields: [{ key: 'Battery', value: '15,000mAh (4 Hours Playback)' }, { key: 'Weight', value: '850 grams' }],
        isDigital: false,
        createdAt: pastDays(45),
        updatedAt: pastDays(2),
      },
      {
        id: 'prod_ai_superprompt',
        title: 'PlayBeat AI SuperPrompt Pro Suite (Claude 3.7 + GPT-4o + Midjourney Unlimited)',
        slug: 'playbeat-ai-superprompt-pro-suite',
        description: 'All-in-one developer & creator AI access suite. Direct private API endpoints for Claude 3.7 Sonnet, GPT-4o Omni, and Midjourney V6 with unlimited prompt quotas and instant delivery.',
        category: 'AI Tools',
        brand: 'PlayBeat AI',
        sku: 'PB-AI-SUITE',
        price: 29.99,
        salePrice: 19.99,
        costPrice: 6.00,
        stock: 350,
        availability: 'in_stock',
        status: 'active',
        tags: ['AI Tools', 'Claude 3.7', 'GPT-4o', 'Midjourney', 'API Keys', 'Instant Delivery'],
        seoTitle: 'PlayBeat AI SuperPrompt Pro Suite Access | PlayBeat Digital',
        seoDescription: 'Get unlimited Claude 3.7, GPT-4o, and Midjourney API access in one unified subscription.',
        images: [
          'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=600&auto=format&fit=crop&q=80',
        ],
        variants: [
          { id: 'var_ai_1m', name: '1 Month Creator Pass', duration: '1 Month', price: 19.99, costPrice: 6.00, sku: 'PB-AI-1M', stock: 100, active: true },
          { id: 'var_ai_3m', name: '3 Months Pro Developer', duration: '3 Months', price: 49.99, salePrice: 44.99, costPrice: 15.00, sku: 'PB-AI-3M', stock: 150, active: true },
          { id: 'var_ai_1y', name: '12 Months Enterprise AI', duration: '1 Year', price: 149.99, salePrice: 129.99, costPrice: 40.00, sku: 'PB-AI-1Y', stock: 100, active: true },
        ],
        customFields: [{ key: 'API Rate Limit', value: '120 requests/min' }, { key: 'Latency', value: '< 250ms Global Edge' }],
        isDigital: true,
        createdAt: pastDays(30),
        updatedAt: pastDays(1),
      },
      {
        id: 'prod_sub_netflix_4k',
        title: 'Netflix Premium 4K UHD Ultra Private Screen Pass',
        slug: 'netflix-premium-4k-uhd-private-screen',
        description: 'Dedicated 100% private 4K UHD screen profile with personal PIN lock, Dolby Atmos sound, and multi-language subtitle tracks. Instant automated email dispatch.',
        category: 'Video Streaming',
        brand: 'Netflix Global',
        sku: 'PB-NFLX-4K',
        price: 14.99,
        salePrice: 9.99,
        costPrice: 3.20,
        stock: 220,
        availability: 'in_stock',
        status: 'active',
        tags: ['Video Streaming', 'Netflix', '4K UHD', 'Private PIN', 'Best Seller'],
        seoTitle: 'Netflix Premium 4K UHD Private Screen | PlayBeat',
        seoDescription: 'Private 4K Netflix profile pass with personal PIN lock and 100% guarantee.',
        images: [
          'https://images.unsplash.com/photo-1574375927938-d5a98e8ffe85?w=600&auto=format&fit=crop&q=80',
        ],
        variants: [
          { id: 'var_nflx_1m', name: '1 Month Solo Screen', duration: '1 Month', price: 9.99, costPrice: 3.20, sku: 'PB-NFLX-1M', stock: 80, active: true },
          { id: 'var_nflx_3m', name: '3 Months Pass', duration: '3 Months', price: 26.99, salePrice: 24.99, costPrice: 8.50, sku: 'PB-NFLX-3M', stock: 60, active: true },
          { id: 'var_nflx_6m', name: '6 Months VIP Pass', duration: '6 Months', price: 49.99, salePrice: 44.99, costPrice: 16.00, sku: 'PB-NFLX-6M', stock: 45, active: true },
          { id: 'var_nflx_1y', name: '12 Months Complete Year', duration: '1 Year', price: 89.99, salePrice: 79.99, costPrice: 29.00, sku: 'PB-NFLX-1Y', stock: 35, active: true },
        ],
        customFields: [{ key: 'Quality', value: '4K HDR Dolby Vision' }, { key: 'Profile', value: 'Private 1-Screen + PIN' }],
        isDigital: true,
        createdAt: pastDays(120),
        updatedAt: pastDays(1),
      },
      {
        id: 'prod_steam_50',
        title: 'Steam Global Digital Wallet $50 Gift Card Code',
        slug: 'steam-global-wallet-50-gift-card',
        description: 'Official digital redemption key for Steam Global store. Add $50 instantly to your Steam balance for purchasing games, DLC, and community market items.',
        category: 'Gift Cards',
        brand: 'Valve Steam',
        sku: 'PB-STEAM-50',
        price: 50.00,
        salePrice: 48.49,
        costPrice: 44.00,
        stock: 65,
        availability: 'in_stock',
        status: 'active',
        tags: ['Gift Cards', 'Steam', 'Gaming', 'Instant Key'],
        seoTitle: 'Steam Wallet $50 Gift Card Key | PlayBeat',
        seoDescription: 'Instant automated dispatch for official Steam Global $50 wallet card codes.',
        images: [
          'https://images.unsplash.com/photo-1612287233215-68045610842e?w=600&auto=format&fit=crop&q=80',
        ],
        variants: [
          { id: 'var_steam_20', name: '$20 USD Digital Code', duration: 'Custom Duration', price: 19.99, costPrice: 18.00, sku: 'PB-STEAM-20', stock: 25, active: true },
          { id: 'var_steam_50', name: '$50 USD Digital Code', duration: 'Custom Duration', price: 48.49, costPrice: 44.00, sku: 'PB-STEAM-50', stock: 40, active: true },
          { id: 'var_steam_100', name: '$100 USD Digital Code', duration: 'Custom Duration', price: 95.99, costPrice: 88.00, sku: 'PB-STEAM-100', stock: 15, active: true },
        ],
        customFields: [{ key: 'Region', value: 'Global (No Restrictions)' }],
        isDigital: true,
        createdAt: pastDays(80),
        updatedAt: pastDays(2),
      },
      {
        id: 'prod_spotify_master',
        title: 'Spotify Premium Individual & Family Master Key Pass',
        slug: 'spotify-premium-individual-family-pass',
        description: 'Ad-free lossless audio streaming with unlimited skips, high-bitrate offline downloads, and Spotify Connect multi-device audio syncing.',
        category: 'Top Up',
        brand: 'Spotify AB',
        sku: 'PB-SPOT-KEY',
        price: 8.99,
        salePrice: 4.99,
        costPrice: 1.50,
        stock: 400,
        availability: 'in_stock',
        status: 'active',
        tags: ['Top Up', 'Music', 'Spotify', 'Instant Dispatch'],
        seoTitle: 'Spotify Premium Individual & Family Pass | PlayBeat',
        seoDescription: 'Uninterrupted music streaming with instant activation and warranty.',
        images: [
          'https://images.unsplash.com/photo-1614680376593-902f749f7ffc?w=600&auto=format&fit=crop&q=80',
        ],
        variants: [
          { id: 'var_spot_1m', name: '1 Month Solo', duration: '1 Month', price: 4.99, costPrice: 1.50, sku: 'PB-SPOT-1M', stock: 150, active: true },
          { id: 'var_spot_6m', name: '6 Months Pass', duration: '6 Months', price: 24.99, salePrice: 21.99, costPrice: 7.00, sku: 'PB-SPOT-6M', stock: 120, active: true },
          { id: 'var_spot_1y', name: '12 Months Solo Master', duration: '1 Year', price: 39.99, salePrice: 34.99, costPrice: 12.00, sku: 'PB-SPOT-1Y', stock: 130, active: true },
        ],
        customFields: [{ key: 'Audio Quality', value: '320kbps Ogg Vorbis' }],
        isDigital: true,
        createdAt: pastDays(100),
        updatedAt: pastDays(3),
      },
      {
        id: 'prod_vpn_stealth',
        title: 'PlayBeat StealthWire Ultra VPN (10Gbps WireGuard Dedicated IP)',
        slug: 'playbeat-stealthwire-ultra-vpn',
        description: 'Zero-log military grade VPN tunnel with 10Gbps dedicated IP nodes in 60 countries. Unblocks all geo-restricted streaming services with ultra low ping.',
        category: 'Software',
        brand: 'PlayBeat Security',
        sku: 'PB-VPN-WIRE',
        price: 11.99,
        salePrice: 7.99,
        costPrice: 2.00,
        stock: 500,
        availability: 'in_stock',
        status: 'active',
        tags: ['Software', 'VPN', 'Privacy', 'WireGuard', 'Fast Speed'],
        seoTitle: 'PlayBeat StealthWire Ultra VPN Pass | PlayBeat',
        seoDescription: 'Private 10Gbps WireGuard VPN with zero logs and streaming unblockers.',
        images: [
          'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=600&auto=format&fit=crop&q=80',
        ],
        variants: [
          { id: 'var_vpn_1m', name: '1 Month Unlimited', duration: '1 Month', price: 7.99, costPrice: 2.00, sku: 'PB-VPN-1M', stock: 200, active: true },
          { id: 'var_vpn_1y', name: '12 Months + Dedicated IP', duration: '1 Year', price: 59.99, salePrice: 49.99, costPrice: 14.00, sku: 'PB-VPN-1Y', stock: 300, active: true },
        ],
        customFields: [{ key: 'Bandwidth', value: 'Unlimited 10Gbps Ports' }, { key: 'Simultaneous Devices', value: '10 Connections' }],
        isDigital: true,
        createdAt: pastDays(110),
        updatedAt: pastDays(4),
      },
      {
        id: 'prod_cloud_vps',
        title: 'Ultra NVMe High-Performance Cloud VPS Node (AMD Ryzen 9 7950X)',
        slug: 'ultra-nvme-cloud-vps-node-ryzen',
        description: 'Dedicated high clock AMD Ryzen 9 7950X virtual server with Gen4 NVMe enterprise storage, 10Gbps unmetered uplink, and automated hourly snapshots.',
        category: 'Web Hosting',
        brand: 'PlayBeat Cloud',
        sku: 'PB-VPS-RYZ',
        price: 19.99,
        salePrice: 14.99,
        costPrice: 5.50,
        stock: 80,
        availability: 'in_stock',
        status: 'active',
        tags: ['Web Hosting', 'VPS', 'NVMe', 'Ryzen 9', 'DDoS Protected'],
        seoTitle: 'AMD Ryzen 9 7950X NVMe VPS Node | PlayBeat Cloud',
        seoDescription: 'High-frequency cloud VPS with instant provisioning and DDoS defense.',
        images: [
          'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=600&auto=format&fit=crop&q=80',
        ],
        variants: [
          { id: 'var_vps_starter', name: '4 vCPU / 8GB RAM / 100GB NVMe', duration: '1 Month', price: 14.99, costPrice: 5.50, sku: 'PB-VPS-4C', stock: 40, active: true },
          { id: 'var_vps_pro', name: '8 vCPU / 16GB RAM / 250GB NVMe', duration: '1 Month', price: 29.99, costPrice: 11.00, sku: 'PB-VPS-8C', stock: 25, active: true },
          { id: 'var_vps_beast', name: '16 vCPU / 32GB RAM / 500GB NVMe', duration: '1 Month', price: 59.99, salePrice: 49.99, costPrice: 20.00, sku: 'PB-VPS-16C', stock: 15, active: true },
        ],
        customFields: [{ key: 'DDoS Shield', value: '4.8 Tbps Global Mitigation' }],
        isDigital: true,
        createdAt: pastDays(70),
        updatedAt: pastDays(1),
      },
    ],
    licenses: [
      {
        id: 'lic_001',
        productId: 'prod_iptv_ultra',
        productTitle: 'PlayBeat IPTV Ultra 4K UHD VIP',
        variantId: 'var_iptv_1y',
        variantName: '12 Months Ultimate VIP',
        keyMasked: 'PB4K-••••-••••-89EF',
        rawKey: 'PB4K-9921-8843-89EF',
        status: 'delivered',
        orderId: 'ord_1001',
        orderNumber: 'PB-2026-9011',
        customerId: 'cust_101',
        customerEmail: 'david.miller@gmail.com',
        expiryDate: futureDays(340),
        createdAt: pastDays(25),
        deliveredAt: pastDays(25),
      },
      {
        id: 'lic_002',
        productId: 'prod_iptv_ultra',
        productTitle: 'PlayBeat IPTV Ultra 4K UHD VIP',
        variantId: 'var_iptv_3m',
        variantName: '3 Months VIP Pass',
        keyMasked: 'PB4K-••••-••••-2180',
        rawKey: 'PB4K-4412-7729-2180',
        status: 'delivered',
        orderId: 'ord_1002',
        orderNumber: 'PB-2026-9012',
        customerId: 'cust_102',
        customerEmail: 'fatima.sayed@hotmail.com',
        expiryDate: futureDays(65),
        createdAt: pastDays(25),
        deliveredAt: pastDays(25),
      },
      {
        id: 'lic_003',
        productId: 'prod_music_lossless',
        productTitle: 'PlayBeat Hi-Res Lossless Master Audio Pass',
        variantId: 'var_mus_1y',
        variantName: '1 Year Family Master',
        keyMasked: 'PBAUD-••••-••••-71A2',
        rawKey: 'PBAUD-3310-9920-71A2',
        status: 'delivered',
        orderId: 'ord_1003',
        orderNumber: 'PB-2026-9013',
        customerId: 'cust_104',
        customerEmail: 'chloe.laurent@outlook.fr',
        expiryDate: futureDays(290),
        createdAt: pastDays(75),
        deliveredAt: pastDays(75),
      },
      {
        id: 'lic_004',
        productId: 'prod_iptv_ultra',
        productTitle: 'PlayBeat IPTV Ultra 4K UHD VIP',
        variantId: 'var_iptv_1y',
        variantName: '12 Months Ultimate VIP',
        keyMasked: 'PB4K-••••-••••-5581',
        rawKey: 'PB4K-7711-2094-5581',
        status: 'unused',
        createdAt: pastDays(10),
      },
      {
        id: 'lic_005',
        productId: 'prod_iptv_ultra',
        productTitle: 'PlayBeat IPTV Ultra 4K UHD VIP',
        variantId: 'var_iptv_1m',
        variantName: '1 Month Pass',
        keyMasked: 'PB4K-••••-••••-1199',
        rawKey: 'PB4K-8812-4401-1199',
        status: 'unused',
        createdAt: pastDays(5),
      },
      {
        id: 'lic_006',
        productId: 'prod_game_pass',
        productTitle: 'PlayBeat Gaming VIP Key Activation Code',
        variantId: 'var_game_3m',
        variantName: '3 Months Cloud Pass',
        keyMasked: 'PBGM-••••-••••-9042',
        rawKey: 'PBGM-1142-9903-9042',
        status: 'unused',
        createdAt: pastDays(8),
      },
      {
        id: 'lic_007',
        productId: 'prod_iptv_ultra',
        productTitle: 'PlayBeat IPTV Ultra 4K UHD VIP',
        variantId: 'var_iptv_1m',
        variantName: '1 Month Pass',
        keyMasked: 'PB4K-••••-••••-0021',
        rawKey: 'PB4K-5521-1109-0021',
        status: 'revoked',
        orderNumber: 'PB-2026-8800',
        createdAt: pastDays(40),
      },
    ],
    orders: [
      {
        id: 'ord_1001',
        orderNumber: 'PB-2026-9011',
        customerId: 'cust_101',
        customerName: 'David Miller',
        customerEmail: 'david.miller@gmail.com',
        customerPhone: '+1 (555) 349-8201',
        items: [
          {
            productId: 'prod_iptv_ultra',
            productTitle: 'PlayBeat IPTV Ultra 4K UHD VIP',
            variantId: 'var_iptv_1y',
            variantName: '12 Months Ultimate VIP',
            price: 99.99,
            quantity: 1,
            licenseKey: 'PB4K-9921-8843-89EF',
          },
        ],
        subtotal: 99.99,
        discountAmount: 10.00,
        couponCode: 'PLAYBEAT10',
        totalAmount: 89.99,
        currency: 'USD',
        paymentMethod: 'Stripe',
        paymentStatus: 'paid',
        fulfillmentStatus: 'fulfilled',
        status: 'completed',
        invoiceNumber: 'INV-2026-00451',
        createdAt: pastDays(25),
        updatedAt: pastDays(25),
        notesInternal: ['Auto-fulfilled via license vault', 'Customer satisfied with high bitrate feed'],
        notesCustomer: 'Thank you for choosing PlayBeat Ultra! Enjoy uninterrupted 4K streaming.',
        assignedAgentId: 'agt_01',
        timeline: [
          { id: 'tl_1', timestamp: pastDays(25), action: 'Order Created', actor: 'David Miller', note: 'Placed online' },
          { id: 'tl_2', timestamp: pastDays(25), action: 'Payment Succeeded', actor: 'Stripe Webhook', note: 'Auth ID: ch_3P792bKJ281' },
          { id: 'tl_3', timestamp: pastDays(25), action: 'License Key Assigned & Delivered', actor: 'System Auto-Fulfillment', note: 'PB4K-9921-8843-89EF' },
          { id: 'tl_4', timestamp: pastDays(25), action: 'Order Completed', actor: 'System' },
        ],
      },
      {
        id: 'ord_1002',
        orderNumber: 'PB-2026-9012',
        customerId: 'cust_102',
        customerName: 'Fatima Al-Sayed',
        customerEmail: 'fatima.sayed@hotmail.com',
        customerPhone: '+971 50 123 4567',
        items: [
          {
            productId: 'prod_iptv_ultra',
            productTitle: 'PlayBeat IPTV Ultra 4K UHD VIP',
            variantId: 'var_iptv_3m',
            variantName: '3 Months VIP Pass',
            price: 34.99,
            quantity: 2,
            licenseKey: 'PB4K-4412-7729-2180',
          },
        ],
        subtotal: 69.98,
        discountAmount: 0.00,
        totalAmount: 69.98,
        currency: 'USD',
        paymentMethod: 'Lemon Squeezy',
        paymentStatus: 'paid',
        fulfillmentStatus: 'fulfilled',
        status: 'completed',
        invoiceNumber: 'INV-2026-00452',
        createdAt: pastDays(15),
        updatedAt: pastDays(15),
        notesInternal: ['Assigned to Gulf Master Agent Bilal'],
        assignedAgentId: 'agt_02',
        timeline: [
          { id: 'tl_11', timestamp: pastDays(15), action: 'Order Placed', actor: 'Fatima Al-Sayed' },
          { id: 'tl_12', timestamp: pastDays(15), action: 'Payment Confirmed', actor: 'Lemon Squeezy' },
          { id: 'tl_13', timestamp: pastDays(15), action: 'License Dispatched', actor: 'System' },
        ],
      },
      {
        id: 'ord_1003',
        orderNumber: 'PB-2026-9013',
        customerId: 'cust_103',
        customerName: 'Tariq Mehmood',
        customerEmail: 'tariq.m88@gmail.com',
        customerPhone: '+92 300 8923411',
        items: [
          {
            productId: 'prod_iptv_ultra',
            productTitle: 'PlayBeat IPTV Ultra 4K UHD VIP',
            variantId: 'var_iptv_1y',
            variantName: '12 Months Ultimate VIP',
            price: 99.99,
            quantity: 1,
          },
        ],
        subtotal: 99.99,
        discountAmount: 15.00,
        couponCode: 'SPECIALPAK',
        totalAmount: 84.99,
        currency: 'USD',
        paymentMethod: 'JazzCash',
        paymentStatus: 'pending',
        fulfillmentStatus: 'unfulfilled',
        status: 'pending',
        paymentProofUrl: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=600&auto=format&fit=crop&q=80',
        paymentRefNumber: 'JC-TRX-99382104',
        invoiceNumber: 'INV-2026-00453',
        createdAt: pastDays(0.3),
        updatedAt: pastDays(0.1),
        notesInternal: ['Payment proof submitted via JazzCash. Awaiting finance confirmation.'],
        timeline: [
          { id: 'tl_21', timestamp: pastDays(0.3), action: 'Order Placed', actor: 'Tariq Mehmood', note: 'Selected JazzCash Manual Transfer' },
          { id: 'tl_22', timestamp: pastDays(0.1), action: 'Payment Proof Uploaded', actor: 'Tariq Mehmood', note: 'Ref: JC-TRX-99382104' },
        ],
      },
      {
        id: 'ord_1004',
        orderNumber: 'PB-2026-9014',
        customerId: 'cust_104',
        customerName: 'Chloe Laurent',
        customerEmail: 'chloe.laurent@outlook.fr',
        items: [
          {
            productId: 'prod_music_lossless',
            productTitle: 'PlayBeat Hi-Res Lossless Master Audio Pass',
            variantId: 'var_mus_1y',
            variantName: '1 Year Family Master',
            price: 79.99,
            quantity: 1,
            licenseKey: 'PBAUD-3310-9920-71A2',
          },
        ],
        subtotal: 79.99,
        discountAmount: 0.00,
        totalAmount: 79.99,
        currency: 'USD',
        paymentMethod: 'Stripe',
        paymentStatus: 'paid',
        fulfillmentStatus: 'fulfilled',
        status: 'completed',
        invoiceNumber: 'INV-2026-00454',
        createdAt: pastDays(2),
        updatedAt: pastDays(2),
        notesInternal: ['French customer lossless stream active'],
        timeline: [
          { id: 'tl_31', timestamp: pastDays(2), action: 'Payment Verified', actor: 'Stripe' },
          { id: 'tl_32', timestamp: pastDays(2), action: 'Keys Delivered', actor: 'System' },
        ],
      },
    ],
    subscriptions: [
      {
        id: 'sub_001',
        subscriptionNumber: 'SUB-PB-8801',
        customerId: 'cust_101',
        customerName: 'David Miller',
        customerEmail: 'david.miller@gmail.com',
        planName: 'PlayBeat IPTV Ultra 4K (12M VIP)',
        productId: 'prod_iptv_ultra',
        variantId: 'var_iptv_1y',
        amount: 99.99,
        billingCycle: 'Yearly',
        status: 'active',
        startDate: pastDays(25),
        nextRenewalDate: futureDays(340),
        autoRenew: true,
        serverDetails: { serverName: 'PlayBeat US-East 4K Cluster', m3uUrl: 'https://stream.playbeat.tv/m3u/get.php?u=davidm&p=vip991&type=m3u_plus' },
        paymentHistory: [
          { date: pastDays(25), amount: 89.99, status: 'Paid', invoiceId: 'INV-2026-00451' },
        ],
      },
      {
        id: 'sub_002',
        subscriptionNumber: 'SUB-PB-8802',
        customerId: 'cust_102',
        customerName: 'Fatima Al-Sayed',
        customerEmail: 'fatima.sayed@hotmail.com',
        planName: 'PlayBeat IPTV Ultra (3M VIP)',
        productId: 'prod_iptv_ultra',
        variantId: 'var_iptv_3m',
        amount: 34.99,
        billingCycle: 'Quarterly',
        status: 'expiring',
        startDate: pastDays(80),
        nextRenewalDate: futureDays(10),
        autoRenew: true,
        serverDetails: { serverName: 'PlayBeat MENA Gulf 4K Node', m3uUrl: 'https://gulf.playbeat.tv/m3u/get.php?u=fatima_vip&p=dxb320' },
        paymentHistory: [
          { date: pastDays(80), amount: 34.99, status: 'Paid', invoiceId: 'INV-2026-00310' },
        ],
      },
      {
        id: 'sub_003',
        subscriptionNumber: 'SUB-PB-8803',
        customerId: 'cust_104',
        customerName: 'Chloe Laurent',
        customerEmail: 'chloe.laurent@outlook.fr',
        planName: 'PlayBeat Hi-Res Lossless Master Pass (1Y)',
        productId: 'prod_music_lossless',
        variantId: 'var_mus_1y',
        amount: 79.99,
        billingCycle: 'Yearly',
        status: 'active',
        startDate: pastDays(2),
        nextRenewalDate: futureDays(363),
        autoRenew: true,
        paymentHistory: [
          { date: pastDays(2), amount: 79.99, status: 'Paid', invoiceId: 'INV-2026-00454' },
        ],
      },
    ],
    coupons: [
      {
        id: 'coup_01',
        code: 'PLAYBEAT10',
        type: 'percentage',
        value: 10,
        minOrder: 25.00,
        maxDiscount: 20.00,
        usageLimit: 500,
        usageCount: 142,
        perCustomerLimit: 1,
        validFrom: pastDays(60),
        validTo: futureDays(180),
        firstOrderOnly: false,
        subscriptionOnly: false,
        active: true,
      },
      {
        id: 'coup_02',
        code: 'VIP50OFF',
        type: 'fixed',
        value: 50,
        minOrder: 150.00,
        maxDiscount: 50.00,
        usageLimit: 50,
        usageCount: 28,
        perCustomerLimit: 1,
        validFrom: pastDays(30),
        validTo: futureDays(60),
        firstOrderOnly: false,
        subscriptionOnly: true,
        active: true,
      },
      {
        id: 'coup_03',
        code: 'SPECIALPAK',
        type: 'fixed',
        value: 15,
        minOrder: 50.00,
        maxDiscount: 15.00,
        usageLimit: 200,
        usageCount: 64,
        perCustomerLimit: 2,
        validFrom: pastDays(45),
        validTo: futureDays(90),
        firstOrderOnly: false,
        subscriptionOnly: false,
        active: true,
      },
      {
        id: 'coup_04',
        code: 'WELCOME25',
        type: 'percentage',
        value: 25,
        minOrder: 15.00,
        maxDiscount: 25.00,
        usageLimit: 1000,
        usageCount: 412,
        perCustomerLimit: 1,
        validFrom: pastDays(90),
        validTo: futureDays(300),
        firstOrderOnly: true,
        subscriptionOnly: false,
        active: true,
      },
    ],
    tickets: [
      {
        id: 'tkt_201',
        ticketNumber: 'TKT-8901',
        customerId: 'cust_101',
        customerName: 'David Miller',
        customerEmail: 'david.miller@gmail.com',
        subject: 'Requesting assistance with TiviMate IPTV EPG XML sync',
        department: 'Technical / IPTV',
        priority: 'high',
        status: 'in_progress',
        assignedAgentId: 'usr_support_03',
        assignedAgentName: 'Marcus Vance',
        tags: ['TiviMate', 'EPG', 'IPTV Setup'],
        slaDueAt: futureDays(0.5),
        createdAt: pastDays(1),
        updatedAt: pastDays(0.2),
        internalNotes: [
          { id: 'in_1', author: 'Marcus Vance', text: 'Checked US-East EPG cluster URL. Works on standard port 80/443.', date: pastDays(0.2) },
        ],
        messages: [
          {
            id: 'msg_1',
            sender: 'customer',
            senderName: 'David Miller',
            message: 'Hello PlayBeat Support, I loaded the M3U Plus URL into TiviMate on my Shield TV Pro. The streams play flawlessly, but the EPG TV guide timeline says "No Information" on UK Sports channels.',
            timestamp: pastDays(1),
          },
          {
            id: 'msg_2',
            sender: 'admin',
            senderName: 'Marcus Vance',
            message: 'Hi David! Thank you for reaching out. Please update your EPG URL setting inside TiviMate to our dedicated mirror: https://epg.playbeat.tv/xmltv.php?u=davidm&p=vip991 - Let us know if the guide populates once you force update!',
            timestamp: pastDays(0.2),
          },
        ],
      },
      {
        id: 'tkt_202',
        ticketNumber: 'TKT-8902',
        customerId: 'cust_103',
        customerName: 'Tariq Mehmood',
        customerEmail: 'tariq.m88@gmail.com',
        subject: 'JazzCash payment confirmation & activation timeframe',
        department: 'Billing',
        priority: 'medium',
        status: 'open',
        assignedAgentId: 'usr_fin_04',
        assignedAgentName: 'Elena Rostova',
        tags: ['JazzCash', 'Proof Verification', 'Order PB-2026-9013'],
        slaDueAt: futureDays(1),
        createdAt: pastDays(0.3),
        updatedAt: pastDays(0.3),
        internalNotes: [],
        messages: [
          {
            id: 'msg_11',
            sender: 'customer',
            senderName: 'Tariq Mehmood',
            message: 'I have attached my JazzCash receipt screenshot for order PB-2026-9013 with Transaction ID JC-TRX-99382104. Kindly approve and dispatch my activation key.',
            timestamp: pastDays(0.3),
          },
        ],
      },
    ],
    iptvServers: [
      {
        id: 'srv_us_01',
        name: 'PlayBeat US-East Edge Master (4K 60fps)',
        provider: 'Equinix NY4 / Cloudflare Magic Transit',
        hostUrl: 'https://stream-us.playbeat.tv:8443',
        m3uSourceUrl: 'https://origin-src.playbeat.tv/auth/m3u_us_master.m3u8',
        status: 'online',
        channelCount: 18450,
        categoriesCount: 84,
        healthScore: 99.8,
        lastSyncAt: isoNow,
        refreshIntervalMins: 30,
        errorLog: [],
        categories: ['US Entertainment', 'US Sports 4K UHD', 'UK Live TV', 'Cinema VOD 2026', 'PPV Events', 'Documentary', 'Kids Zone'],
        channelsSample: [
          { name: 'PlayBeat Sports UHD 1 (4K 60fps)', category: 'US Sports 4K UHD', streamUrl: 'https://stream-us.playbeat.tv/live/sports1.m3u8', status: 'live' },
          { name: 'PlayBeat Cinema Premiere 4K HDR', category: 'Cinema VOD 2026', streamUrl: 'https://stream-us.playbeat.tv/live/cinema1.m3u8', status: 'live' },
          { name: 'Sky Sports Main Event HD', category: 'UK Live TV', streamUrl: 'https://stream-us.playbeat.tv/live/skymain.m3u8', status: 'live' },
        ],
      },
      {
        id: 'srv_eu_02',
        name: 'PlayBeat EU-Central Frankfurt Hub',
        provider: 'Hetzner Global FastPath',
        hostUrl: 'https://stream-eu.playbeat.tv:8443',
        m3uSourceUrl: 'https://origin-src.playbeat.tv/auth/m3u_eu_master.m3u8',
        status: 'online',
        channelCount: 14200,
        categoriesCount: 65,
        healthScore: 99.4,
        lastSyncAt: pastDays(0.05),
        refreshIntervalMins: 30,
        errorLog: [],
        categories: ['Germany Live', 'France UHD', 'Spain Sports', 'Euro News', 'International VOD'],
        channelsSample: [
          { name: 'Canal+ Sport 4K France', category: 'France UHD', streamUrl: 'https://stream-eu.playbeat.tv/live/canal.m3u8', status: 'live' },
          { name: 'Sky Sport Bundesliga 1 HD', category: 'Germany Live', streamUrl: 'https://stream-eu.playbeat.tv/live/bundesliga.m3u8', status: 'live' },
        ],
      },
      {
        id: 'srv_gulf_03',
        name: 'PlayBeat MENA Dubai Streaming Node',
        provider: 'Etisalat Datamena Tier IV',
        hostUrl: 'https://stream-gulf.playbeat.tv:8443',
        m3uSourceUrl: 'https://origin-src.playbeat.tv/auth/m3u_mena_master.m3u8',
        status: 'degraded',
        channelCount: 9800,
        categoriesCount: 42,
        healthScore: 88.2,
        lastSyncAt: pastDays(0.1),
        refreshIntervalMins: 60,
        errorLog: [
          { timestamp: pastDays(0.1), error: 'Upstream buffer spike detected on SSC Sports 1 transcode stream.' },
        ],
        categories: ['beIN Sports 4K', 'SSC Sports Saudi', 'OSN Entertainment', 'Arabic VOD Cinema'],
        channelsSample: [
          { name: 'beIN Sports 1 Premium 4K', category: 'beIN Sports 4K', streamUrl: 'https://stream-gulf.playbeat.tv/live/bein1.m3u8', status: 'live' },
          { name: 'SSC 1 Sports HD', category: 'SSC Sports Saudi', streamUrl: 'https://stream-gulf.playbeat.tv/live/ssc1.m3u8', status: 'buffering' },
        ],
      },
    ],
    woocommerceConfig: {
      storeUrl: 'https://store.playbeat.tv',
      consumerKey: 'ck_7890abcdef1234567890playbeat',
      consumerSecret: 'cs_1234567890abcdef123456playbeat',
      status: 'connected',
      autoSync: true,
      syncIntervalHours: 6,
      lastSyncAt: pastDays(0.1),
      productsCount: 48,
      ordersCount: 312,
    },
    woocommerceLogs: [
      {
        id: 'wcl_01',
        timestamp: pastDays(0.1),
        type: 'products',
        action: 'sync_out',
        status: 'success',
        details: 'Exported 3 updated IPTV variant stock & pricing records to WooCommerce store.',
        recordsCount: 3,
      },
      {
        id: 'wcl_02',
        timestamp: pastDays(0.5),
        type: 'orders',
        action: 'sync_in',
        status: 'success',
        details: 'Imported 8 new customer orders with webhooks validation.',
        recordsCount: 8,
      },
    ],
    socialPosts: [
      {
        id: 'post_01',
        platforms: ['tiktok', 'instagram'],
        content: '🎬 Champions League Semi-Finals in Ultra 4K 60fps! Don’t let buffering ruin your match night. Instant activation keys in bio ⚡️ #IPTV #ChampionsLeague #PlayBeat #4KStream',
        mediaUrls: ['https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=600&auto=format&fit=crop&q=80'],
        status: 'published',
        publishedAt: pastDays(1),
        campaign: 'Champions League 2026 Promo',
        metrics: { impressions: 45200, reach: 38100, engagements: 3420, shares: 620 },
        createdAt: pastDays(2),
      },
      {
        id: 'post_02',
        platforms: ['tiktok'],
        content: '🔊 Lossless Studio FLAC vs Standard 320kbps MP3 - Can your headphones tell the difference? Try PlayBeat Hi-Res audio trial today! #Audiophile #FLAC #MusicLovers',
        mediaUrls: ['https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&auto=format&fit=crop&q=80'],
        status: 'scheduled',
        scheduledFor: futureDays(1),
        campaign: 'Audio Master Campaign',
        metrics: { impressions: 0, reach: 0, engagements: 0, shares: 0 },
        createdAt: pastDays(0.5),
      },
    ],
    tiktokLeads: [
      {
        id: 'lead_01',
        name: 'Alexandre Dubois',
        email: 'alex.dubois@gmail.com',
        phone: '+33 6 78 12 90 44',
        campaign: 'Champions League 2026 Promo',
        source: 'TikTok Ads',
        status: 'qualified',
        assignedAgentId: 'agt_01',
        assignedAgentName: 'Zubair Khan (Prime Reseller)',
        notes: [
          { id: 'n_1', text: 'Requested a 24-hour test playlist for Android TV.', author: 'Zubair Khan', timestamp: pastDays(0.8) },
        ],
        tags: ['French IPTV', 'High Intent', 'Android Box'],
        followUpDate: futureDays(1),
        valueEstimate: 99.99,
        createdAt: pastDays(1.5),
      },
      {
        id: 'lead_02',
        name: 'Kamran Ali',
        email: 'kamran.ali99@yahoo.com',
        phone: '+92 321 4455667',
        campaign: 'Pakistan Super League Stream Promo',
        source: 'TikTok Live',
        status: 'contacted',
        notes: [
          { id: 'n_2', text: 'Interested in JazzCash 1-year pass package.', author: 'Sophia Chen', timestamp: pastDays(0.4) },
        ],
        tags: ['PSL Cricket', 'JazzCash'],
        followUpDate: futureDays(0.5),
        valueEstimate: 59.99,
        createdAt: pastDays(0.9),
      },
      {
        id: 'lead_03',
        name: 'Sarah Jenkins',
        email: 'sjenkins.uk@gmail.com',
        phone: '+44 7700 900123',
        campaign: 'Hi-Res Music Launch',
        source: 'TikTok Bio',
        status: 'converted',
        assignedAgentId: 'agt_01',
        assignedAgentName: 'Zubair Khan (Prime Reseller)',
        notes: [
          { id: 'n_3', text: 'Purchased 1-year family lossless pass!', author: 'System', timestamp: pastDays(2) },
        ],
        tags: ['Converted', 'Audio Pass'],
        valueEstimate: 79.99,
        createdAt: pastDays(3),
      },
    ],
    campaigns: [
      {
        id: 'cmp_01',
        name: '4K Sports Season Kickoff Broadcast',
        type: 'email',
        subject: '⚡️ Unlock 4K 60fps Sports Streaming - 25% Off PlayBeat VIP',
        content: 'Get ready for the biggest sports weekend with zero lag, crystal-clear 4K HDR streams, and instant multi-device setup.',
        segment: 'all',
        status: 'sent',
        stats: { recipients: 3850, delivered: 3810, opens: 1490, clicks: 680, unsubscribes: 8 },
        testSentTo: ['alexander@playbeat.io', 'sophia.c@playbeat.io'],
        createdAt: pastDays(10),
      },
      {
        id: 'cmp_02',
        name: 'Expiring VIP Subscriptions Renewal SMS',
        type: 'sms',
        subject: 'PlayBeat Subscription Alert',
        content: 'Hi {name}, your PlayBeat VIP pass renews in 3 days. Use code VIPRENEW15 for 15% discount on early renewal: https://playbeat.tv/renew',
        segment: 'subscribers',
        status: 'scheduled',
        scheduledFor: futureDays(2),
        stats: { recipients: 120, delivered: 0, opens: 0, clicks: 0, unsubscribes: 0 },
        testSentTo: ['+15553498201'],
        createdAt: pastDays(1),
      },
    ],
    ledger: [
      {
        id: 'led_101',
        transactionId: 'TX-2026-8091',
        type: 'credit',
        category: 'sale',
        amount: 89.99,
        runningBalance: 14250.75,
        currency: 'USD',
        referenceType: 'order',
        referenceId: 'ord_1001',
        description: 'Online Sale - Order #PB-2026-9011 (David Miller)',
        user: 'Stripe Gateway',
        timestamp: pastDays(25),
        notes: 'Gross charge $89.99 via Stripe',
      },
      {
        id: 'led_102',
        transactionId: 'TX-2026-8092',
        type: 'fee',
        category: 'gateway_fee',
        amount: -2.91,
        runningBalance: 14247.84,
        currency: 'USD',
        referenceType: 'fee',
        referenceId: 'ord_1001',
        description: 'Stripe Processing Fee (2.9% + $0.30)',
        user: 'System Auto-Fee',
        timestamp: pastDays(25),
      },
      {
        id: 'led_103',
        transactionId: 'TX-2026-8093',
        type: 'credit',
        category: 'sale',
        amount: 69.98,
        runningBalance: 14317.82,
        currency: 'USD',
        referenceType: 'order',
        referenceId: 'ord_1002',
        description: 'Online Sale - Order #PB-2026-9012 (Fatima Al-Sayed)',
        user: 'Lemon Squeezy',
        timestamp: pastDays(15),
      },
      {
        id: 'led_104',
        transactionId: 'TX-2026-8094',
        type: 'credit',
        category: 'subscription',
        amount: 79.99,
        runningBalance: 14397.81,
        currency: 'USD',
        referenceType: 'order',
        referenceId: 'ord_1004',
        description: 'Yearly Hi-Res Pass - Order #PB-2026-9014 (Chloe Laurent)',
        user: 'Stripe Gateway',
        timestamp: pastDays(2),
      },
      {
        id: 'led_105',
        transactionId: 'TX-2026-8095',
        type: 'withdrawal',
        category: 'payout',
        amount: -3500.00,
        runningBalance: 10897.81,
        currency: 'USD',
        referenceType: 'payout',
        referenceId: 'PO-2026-04',
        description: 'Monthly Merchant Settlement Payout to Corporate Bank',
        user: 'Alexander Sterling',
        timestamp: pastDays(5),
        notes: 'Approved corporate treasury wire transfer',
      },
    ],
    gateways: [
      {
        id: 'gw_stripe',
        key: 'stripe',
        name: 'Stripe Payments (Credit/Debit/Apple Pay/Google Pay)',
        enabled: true,
        mode: 'live',
        currency: 'USD',
        credentials: {
          publishableKey: 'pk_live_51P792bKJ28190924playbeat',
          secretKey: 'sk_live_51P792bKJ28190924playbeat_encrypted',
          webhookSecret: 'whsec_9082348923489',
        },
        webhookUrl: 'https://api.playbeat.tv/api/gateways/stripe/webhook',
        webhookStatus: 'active',
        priority: 1,
        feeRate: 2.9,
        transactionsTotal: 342,
      },
      {
        id: 'gw_lemon',
        key: 'lemonsqueezy',
        name: 'Lemon Squeezy Global MoR',
        enabled: true,
        mode: 'live',
        currency: 'USD',
        credentials: {
          apiKey: 'ls_live_api_88291034019playbeat',
          storeId: 'store_playbeat_991',
          signingSecret: 'lssig_889123049102',
        },
        webhookUrl: 'https://api.playbeat.tv/api/gateways/lemonsqueezy/webhook',
        webhookStatus: 'active',
        priority: 2,
        feeRate: 5.0,
        transactionsTotal: 189,
      },
      {
        id: 'gw_jazzcash',
        key: 'jazzcash',
        name: 'JazzCash Merchant & Direct Mobile Wallet',
        enabled: true,
        mode: 'live',
        currency: 'PKR',
        credentials: {
          merchantId: 'MC9921004',
          password: '••••••••••••',
          integritySalt: '••••••••••••',
        },
        webhookUrl: 'https://api.playbeat.tv/api/gateways/jazzcash/ipn',
        webhookStatus: 'active',
        priority: 3,
        feeRate: 1.5,
        transactionsTotal: 94,
      },
      {
        id: 'gw_easypaisa',
        key: 'easypaisa',
        name: 'EasyPaisa Instant QR / Wallet',
        enabled: true,
        mode: 'live',
        currency: 'PKR',
        credentials: {
          storeId: 'EP_STORE_5581',
          hashKey: '••••••••••••',
        },
        webhookUrl: 'https://api.playbeat.tv/api/gateways/easypaisa/callback',
        webhookStatus: 'active',
        priority: 4,
        feeRate: 1.5,
        transactionsTotal: 62,
      },
      {
        id: 'gw_bank',
        key: 'bank_transfer',
        name: 'Direct Bank Wire & IBAN Manual Proof',
        enabled: true,
        mode: 'live',
        currency: 'USD',
        credentials: {
          bankName: 'Standard Chartered Bank International',
          accountTitle: 'PlayBeat Media Global LLC',
          iban: 'GB29 SCBL 6016 1331 9283 00',
          swiftBic: 'SCBLGB2L',
        },
        webhookUrl: 'https://api.playbeat.tv/api/gateways/bank/proof-upload',
        webhookStatus: 'active',
        priority: 5,
        feeRate: 0.0,
        transactionsTotal: 41,
      },
    ],
    paymentProofs: [
      {
        id: 'proof_01',
        orderId: 'ord_1003',
        orderNumber: 'PB-2026-9013',
        customerId: 'cust_103',
        customerName: 'Tariq Mehmood',
        customerEmail: 'tariq.m88@gmail.com',
        amount: 84.99,
        currency: 'USD',
        paymentMethod: 'JazzCash Direct (PKR 23,800)',
        proofUrl: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=600&auto=format&fit=crop&q=80',
        referenceNumber: 'JC-TRX-99382104',
        status: 'pending',
        uploadedAt: pastDays(0.1),
        notes: 'Customer transferred via JazzCash mobile app ref #JC-TRX-99382104.',
      },
      {
        id: 'proof_02',
        orderId: 'ord_1000_old',
        orderNumber: 'PB-2026-8990',
        customerId: 'cust_101',
        customerName: 'David Miller',
        customerEmail: 'david.miller@gmail.com',
        amount: 39.99,
        currency: 'USD',
        paymentMethod: 'Bank Wire Transfer',
        proofUrl: 'https://images.unsplash.com/photo-1554224154-26032ffc0d07?w=600&auto=format&fit=crop&q=80',
        referenceNumber: 'WIRE-US-991823',
        status: 'approved',
        uploadedAt: pastDays(40),
        reviewedAt: pastDays(39.9),
        reviewerName: 'Elena Rostova',
        notes: 'Verified against bank balance statement.',
      },
    ],
    auditLogs: [
      {
        id: 'aud_01',
        timestamp: isoNow,
        userEmail: 'alexander@playbeat.io',
        userName: 'Alexander Sterling',
        role: 'super_admin',
        action: 'SUPER_ADMIN_AUTH',
        module: 'Authentication',
        targetRecord: 'Session #sess_current_01',
        previousValue: 'None',
        newValue: 'Authenticated with 2FA TOTP',
        ip: '192.168.1.102',
        userAgent: 'Chrome 128 / macOS',
      },
      {
        id: 'aud_02',
        timestamp: pastDays(0.2),
        userEmail: 'sophia.c@playbeat.io',
        userName: 'Sophia Chen',
        role: 'admin',
        action: 'UPDATE_PRODUCT_PRICE',
        module: 'Catalog Products',
        targetRecord: 'prod_iptv_ultra (Variant 1Y)',
        previousValue: 'SalePrice: $109.99',
        newValue: 'SalePrice: $99.99',
        ip: '172.56.21.90',
        userAgent: 'Firefox 129 / Windows 11',
      },
      {
        id: 'aud_03',
        timestamp: pastDays(0.5),
        userEmail: 'marcus.v@playbeat.io',
        userName: 'Marcus Vance',
        role: 'support_agent',
        action: 'SUPPORT_REPLY',
        module: 'Support Tickets',
        targetRecord: 'TKT-8901 (David Miller)',
        previousValue: 'Status: open',
        newValue: 'Status: in_progress',
        ip: '192.168.1.44',
        userAgent: 'Chrome 128',
      },
      {
        id: 'aud_04',
        timestamp: pastDays(1),
        userEmail: 'elena.r@playbeat.io',
        userName: 'Elena Rostova',
        role: 'finance',
        action: 'COMMISSION_PAYOUT',
        module: 'Super Agent Management',
        targetRecord: 'Agent Zubair Khan (agt_01)',
        previousValue: 'Pending: $450.00',
        newValue: 'Paid: $450.00 | Pending: $0.00',
        ip: '10.0.0.15',
        userAgent: 'Safari 17',
      },
    ],
    superAgents: [
      {
        id: 'agt_01',
        name: 'Zubair Khan',
        email: 'zubair.khan@reseller-network.net',
        phone: '+92 300 5511223',
        code: 'ZK-PRIME-VIP',
        status: 'active',
        role: 'Master Distributor',
        commissionRate: 15.0,
        totalCustomers: 142,
        totalOrders: 310,
        totalSales: 18450.00,
        totalCommissionsEarned: 2767.50,
        totalCommissionsPaid: 2400.00,
        pendingCommission: 367.50,
        invitedAt: pastDays(300),
        lastActive: pastDays(0.1),
      },
      {
        id: 'agt_02',
        name: 'Bilal Ahmed',
        email: 'bilal.gulf@streamhub.ae',
        phone: '+971 52 998 1234',
        code: 'GULF-MASTER-88',
        status: 'active',
        role: 'Senior Reseller',
        commissionRate: 12.0,
        totalCustomers: 88,
        totalOrders: 165,
        totalSales: 12900.00,
        totalCommissionsEarned: 1548.00,
        totalCommissionsPaid: 1200.00,
        pendingCommission: 348.00,
        invitedAt: pastDays(180),
        lastActive: pastDays(0.3),
      },
      {
        id: 'agt_03',
        name: 'Jean-Luc Moreau',
        email: 'jl.moreau@paris-stream.fr',
        phone: '+33 6 12 34 56 78',
        code: 'FRANCE-VIP-99',
        status: 'active',
        role: 'Affiliate Agent',
        commissionRate: 10.0,
        totalCustomers: 45,
        totalOrders: 82,
        totalSales: 5900.00,
        totalCommissionsEarned: 590.00,
        totalCommissionsPaid: 500.00,
        pendingCommission: 90.00,
        invitedAt: pastDays(90),
        lastActive: pastDays(1.2),
      },
    ],
    cmsConfig: {
      branding: {
        logoUrl: '',
        logoHeight: 38,
        logoType: 'preset_chrome',
        storeName: 'PLAYBEAT',
        storeDomain: 'https://playbeat.digital',
        tagline: 'Next-Gen Digital Commerce & Ultra-HD Entertainment Ecosystem',
        faviconUrl: '',
        badgeText: '⚡ OFFICIAL STORE',
      },
      homepageSections: [
        {
          id: 'sec_hero',
          type: 'hero',
          title: 'Hero Banner Section',
          order: 1,
          visible: true,
          content: {
            badge: '⚡️ NEXT-GEN STREAMING & MASTER AUDIO 2026',
            heading: 'Ultimate 4K IPTV & Studio Sound Without Limits',
            subheading: 'Stream over 18,000 live sports & cinema channels in crystal clear 4K 60fps with instant activation and zero buffering SLA.',
            primaryBtnText: 'Explore VIP Passes',
            primaryBtnLink: '#catalog',
            secondaryBtnText: 'Test 24H Demo',
            secondaryBtnLink: '#demo',
            backgroundImage: 'https://images.unsplash.com/photo-1593784991095-a205069470b6?w=1600&auto=format&fit=crop&q=80',
            trustBadges: ['99.9% Uptime SLA', 'Instant Key Delivery', '4K HDR 60fps', '24/7 Live Support'],
          },
        },
        {
          id: 'sec_featured',
          type: 'featured_products',
          title: 'Featured VIP Packages',
          order: 2,
          visible: true,
          content: {
            heading: 'Top Rated PlayBeat Subscriptions',
            subheading: 'Choose the perfect streaming or audio plan curated for true entertainment enthusiasts.',
            productIds: ['prod_iptv_ultra', 'prod_music_lossless', 'prod_game_pass'],
          },
        },
        {
          id: 'sec_categories',
          type: 'categories',
          title: 'Browse by Entertainment Category',
          order: 3,
          visible: true,
          content: {
            heading: 'Explore PlayBeat Universe',
            categoriesList: [
              { name: '4K Live Sports', icon: 'Trophy', count: '120+ Channels', image: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=500&auto=format&fit=crop&q=80' },
              { name: 'Cinema VOD 2026', icon: 'Film', count: '60,000+ Movies', image: 'https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?w=500&auto=format&fit=crop&q=80' },
              { name: 'Studio FLAC Audio', icon: 'Headphones', count: '100M+ Tracks', image: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&auto=format&fit=crop&q=80' },
              { name: 'Cloud Gaming VIP', icon: 'Gamepad2', count: 'Ultra Low Ping', image: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=500&auto=format&fit=crop&q=80' },
            ],
          },
        },
        {
          id: 'sec_promo',
          type: 'promo_banner',
          title: 'Promotional Mega Banner',
          order: 4,
          visible: true,
          content: {
            title: 'Champions League & World Sports Season Pass',
            tag: 'LIMITED SPECIAL OFFER',
            description: 'Save 25% on 12-Month Ultimate VIP IPTV Pass. Includes 2 simultaneous connections & automated EPG guide.',
            couponCode: 'PLAYBEAT10',
            buttonText: 'Claim 12M Pass Now',
            buttonLink: '#catalog',
            bannerBg: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)',
          },
        },
        {
          id: 'sec_testimonials',
          type: 'testimonials',
          title: 'Customer Feedback & Reviews',
          order: 5,
          visible: true,
          content: {
            heading: 'Trusted by 45,000+ Streamers Worldwide',
            items: [
              { name: 'Marcus Sterling', role: 'Verified Streamer', quote: 'The 4K 60fps football streams have zero lag on my Apple TV. Customer service setup took 2 minutes!', rating: 5 },
              { name: 'Fatima A.', role: 'VIP Reseller', quote: 'PlayBeat is the most reliable service I have ever provided to my clients. Instant key delivery is remarkable.', rating: 5 },
            ],
          },
        },
      ],
      theme: {
        primaryColor: '#6366f1',
        accentColor: '#10b981',
        fontHeading: 'Space Grotesk, sans-serif',
        fontBody: 'Plus Jakarta Sans, sans-serif',
        borderRadius: '12px',
        layoutStyle: 'modern',
        darkCanvas: true,
      },
      navigation: [
        { id: 'nav_1', label: 'Storefront Catalog', link: '#catalog', order: 1 },
        { id: 'nav_2', label: 'IPTV 4K Channels', link: '#iptv', order: 2 },
        { id: 'nav_3', label: 'Lossless Audio', link: '#audio', order: 3 },
        { id: 'nav_4', label: 'Reseller Portal', link: '#resellers', order: 4 },
        { id: 'nav_5', label: 'Support & Help', link: '#support', order: 5 },
      ],
      footer: {
        copyright: '© 2026 PlayBeat Global Media Network. All rights reserved.',
        tagline: 'Enterprise ultra-reliable digital streaming platform.',
        links: [
          { label: 'Terms of Service', url: '#terms' },
          { label: 'Privacy Policy', url: '#privacy' },
          { label: 'Refund Policy', url: '#refunds' },
          { label: 'Server Status Live', url: '#status' },
        ],
        social: {
          telegram: 'https://t.me/playbeat_vip',
          discord: 'https://discord.gg/playbeat',
          tiktok: 'https://tiktok.com/@playbeat_tv',
          twitter: 'https://twitter.com/playbeat_io',
        },
      },
      announcementBar: {
        text: '🔥 UEFA Champions League 4K Live Streams now live on US & EU Edge servers! Use coupon PLAYBEAT10 at checkout.',
        link: '#catalog',
        enabled: true,
        bgColor: '#4f46e5',
        textColor: '#ffffff',
      },
      revisions: [
        {
          id: 'rev_01',
          publishedAt: pastDays(3),
          publishedBy: 'Alexander Sterling',
          snapshot: '{"version":"1.2.0","status":"live_stable"}',
          note: 'Published Champions League Promo Banner and updated 4K Sports category',
        },
      ],
      isDraftModified: false,
    },
    notifications: [
      {
        id: 'notif_1',
        title: 'New Manual Payment Proof Received',
        message: 'Tariq Mehmood uploaded a JazzCash receipt for Order #PB-2026-9013 ($84.99).',
        type: 'proof',
        severity: 'warning',
        link: '/payment-proofs',
        read: false,
        createdAt: pastDays(0.1),
      },
      {
        id: 'notif_2',
        title: 'Low Stock Alert',
        message: 'Product "PlayBeat Gaming VIP Key" has only 12 remaining activation keys.',
        type: 'stock',
        severity: 'warning',
        link: '/license-vault',
        read: false,
        createdAt: pastDays(0.5),
      },
      {
        id: 'notif_3',
        title: 'IPTV Server Buffer Warning',
        message: 'PlayBeat MENA Dubai Streaming Node reported transcode buffer spike (Health 88.2%).',
        type: 'server',
        severity: 'critical',
        link: '/iptv-servers',
        read: false,
        createdAt: pastDays(0.1),
      },
      {
        id: 'notif_4',
        title: 'Subscription Expiring Soon',
        message: 'Fatima Al-Sayed VIP Pass (SUB-PB-8802) expires in 10 days.',
        type: 'subscription',
        severity: 'info',
        link: '/subscriptions',
        read: true,
        createdAt: pastDays(1),
      },
    ],
    reviews: [
      {
        id: 'rev_01',
        productId: 'prod_iptv_ultra',
        customerId: 'cust_101',
        customerName: 'David Miller',
        customerCountry: 'United States',
        rating: 5,
        headline: 'Flawless 4K 60fps streaming for Champions League and NFL',
        comment: 'I switched to PlayBeat Ultra after trying 4 other IPTV services that kept freezing during big games. Zero buffering on my Apple TV 4K, crystal-clear bitrate, and automated key delivery in under 5 seconds. Truly enterprise grade!',
        isVerifiedPurchase: true,
        date: pastDays(24),
        helpfulCount: 42,
      },
      {
        id: 'rev_02',
        productId: 'prod_iptv_ultra',
        customerId: 'cust_102',
        customerName: 'Fatima Al-Sayed',
        customerCountry: 'United Arab Emirates',
        rating: 5,
        headline: 'Best Arabic & UK sports stream selection',
        comment: 'All beIN Sports 4K and OSN channels stream instantly with zero jitter. The EPG program guide is always synchronized. Very smooth experience!',
        isVerifiedPurchase: true,
        date: pastDays(14),
        helpfulCount: 29,
      },
      {
        id: 'rev_03',
        productId: 'prod_projector_laser',
        customerId: 'cust_101',
        customerName: 'Marcus Sterling',
        customerCountry: 'United Kingdom',
        rating: 5,
        headline: 'Transforms the living room into an IMAX theater',
        comment: 'The 3000 ANSI lumens output is bright enough even with daylight coming in. The built-in Dolby Atmos soundbar delivers incredible punch. Combined with PlayBeat IPTV 4K, it is unbeatable value.',
        isVerifiedPurchase: true,
        date: pastDays(8),
        helpfulCount: 18,
      },
      {
        id: 'rev_04',
        productId: 'prod_music_lossless',
        customerId: 'cust_104',
        customerName: 'Chloe Laurent',
        customerCountry: 'France',
        rating: 5,
        headline: 'True 24-bit 192kHz studio quality audio',
        comment: 'Audibly clearer than Apple Music or Tidal on my Sennheiser HD800S setup. The spatial depth in orchestral and jazz recordings is breath-taking.',
        isVerifiedPurchase: true,
        date: pastDays(12),
        helpfulCount: 15,
      },
      {
        id: 'rev_05',
        productId: 'prod_ai_superprompt',
        customerId: 'cust_103',
        customerName: 'Tariq Mehmood',
        customerCountry: 'Pakistan',
        rating: 5,
        headline: 'Essential toolkit for software developers and AI creators',
        comment: 'Unlimited Claude 3.7 and GPT-4o API access saves me hundreds of dollars monthly. Fast low-latency edge responses and instant key delivery via JazzCash checkout.',
        isVerifiedPurchase: true,
        date: pastDays(3),
        helpfulCount: 21,
      },
    ],
    wishlists: [
      {
        customerId: 'cust_101',
        productIds: ['prod_projector_laser', 'prod_ai_superprompt'],
      },
    ],
  };
}

class DatabaseService {
  private data: DatabaseSchema;
  private listeners: ((event: { type: string; payload: any }) => void)[] = [];

  constructor() {
    ensureDataDir();
    if (fs.existsSync(DB_FILE)) {
      try {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        this.data = JSON.parse(raw);
        // Ensure new collections exist in case of migration
        if (!this.data.reviews) this.data.reviews = [];
        if (!this.data.wishlists) this.data.wishlists = [];
        if (!this.data.cmsConfig) this.data.cmsConfig = getEmptyDatabase().cmsConfig;
        if (!this.data.cmsConfig.branding) this.data.cmsConfig.branding = getEmptyDatabase().cmsConfig.branding;
      } catch (err) {
        throw new Error(`Unable to read database file ${DB_FILE}: ${String(err)}`);
      }
    } else {
      this.data = process.env.PLAYBEAT_ENABLE_DEMO_DATA === 'true'
        ? getInitialSeedData()
        : getEmptyDatabase();
      this.save();
    }
  }

  public getDb(): DatabaseSchema {
    return this.data;
  }

  public save(): void {
    ensureDataDir();
    const tempFile = `${DB_FILE}.${process.pid}.tmp`;
    fs.writeFileSync(tempFile, JSON.stringify(this.data, null, 2), 'utf-8');
    if (process.platform === 'win32' && fs.existsSync(DB_FILE)) {
      fs.rmSync(DB_FILE);
    }
    fs.renameSync(tempFile, DB_FILE);
  }

  public subscribe(listener: (event: { type: string; payload: any }) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  public broadcast(type: string, payload: any) {
    this.listeners.forEach(fn => {
      try {
        fn({ type, payload });
      } catch (e) {
        console.error('Listener notification error:', e);
      }
    });
  }

  public addAuditLog(log: Omit<AuditLog, 'id' | 'timestamp'>) {
    const newLog: AuditLog = {
      id: `aud_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString(),
      ...log,
    };
    this.data.auditLogs.unshift(newLog);
    this.save();
    this.broadcast('AUDIT_LOG_ADDED', newLog);
    return newLog;
  }

  public addNotification(notification: Omit<NotificationItem, 'id' | 'read' | 'createdAt'>) {
    const newNotif: NotificationItem = {
      id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      read: false,
      createdAt: new Date().toISOString(),
      ...notification,
    };
    this.data.notifications.unshift(newNotif);
    this.save();
    this.broadcast('NEW_NOTIFICATION', newNotif);
    return newNotif;
  }

  public provisionAdminFromEnvironment(): AdminUser | undefined {
    const email = process.env.PLAYBEAT_ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.PLAYBEAT_ADMIN_PASSWORD;
    if (!email || !password) return undefined;

    let user = this.data.adminUsers.find(candidate => candidate.email.toLowerCase() === email);
    if (!user) {
      user = {
        id: `usr_${Date.now()}`,
        name: 'PlayBeat Administrator',
        email,
        role: 'super_admin',
        avatar: '',
        twoFactorEnabled: false,
        status: 'active',
        lastLogin: '',
      };
      this.data.adminUsers.push(user);
    }
    user.passwordHash = hashPassword(password);
    this.save();
    return user;
  }
}

export const db = new DatabaseService();
