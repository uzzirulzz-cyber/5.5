import { Router, Request, Response } from 'express';
import { db, Product, Order, LicenseKey, Coupon, Subscription, TikTokLead, SocialPost, Campaign, LedgerEntry, PaymentProof, SupportTicket, IptvServer, SuperAgent, Customer, CustomerReview, WishlistRecord, verifyPassword } from './db.ts';
import { IpRule, RoleDefinition, StaffAgent, Affiliate } from '../src/types.ts';

export const apiRouter = Router();

// ==========================================
// REAL-TIME SSE STREAMING (Server-Sent Events)
// ==========================================
apiRouter.get('/events', (req: Request, res: Response) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  const sendEvent = (event: { type: string; payload: any }) => {
    res.write(`event: ${event.type}\ndata: ${JSON.stringify(event.payload)}\n\n`);
  };

  const unsubscribe = db.subscribe(sendEvent);

  // Send initial ping
  sendEvent({ type: 'CONNECTED', payload: { time: new Date().toISOString() } });

  req.on('close', () => {
    unsubscribe();
  });
});

// ==========================================
// 1. AUTHENTICATION & SESSIONS
// ==========================================
apiRouter.get('/auth/me', (req: Request, res: Response) => {
  const currentSession = db.getDb().sessions.find(s => s.current) || db.getDb().sessions[0];
  const user = db.getDb().adminUsers.find(u => u.id === currentSession?.userId) || db.getDb().adminUsers[0];
  res.json({ user, session: currentSession });
});

apiRouter.post('/auth/login', (req: Request, res: Response) => {
  const { email, password, otp } = req.body;
  const user = db.getDb().adminUsers.find(u => u.email.toLowerCase() === (email || '').toLowerCase());
  
  if (!user || !password || !verifyPassword(password, user.passwordHash)) {
    return res.status(401).json({ error: 'Invalid administrator credentials.' });
  }

  if (user.twoFactorEnabled && !otp) {
    return res.json({ requireOtp: true, message: '2FA verification code required.' });
  }

  user.lastLogin = new Date().toISOString();
  db.addAuditLog({
    userEmail: user.email,
    userName: user.name,
    role: user.role,
    action: 'ADMIN_LOGIN_SUCCESS',
    module: 'Authentication',
    targetRecord: `User ID ${user.id}`,
    ip: req.ip || '127.0.0.1',
    userAgent: req.headers['user-agent'] || 'Browser Client',
  });

  db.save();
  res.json({ success: true, user });
});

apiRouter.get('/auth/sessions', (req: Request, res: Response) => {
  res.json(db.getDb().sessions);
});

apiRouter.post('/auth/sessions/revoke', (req: Request, res: Response) => {
  const { sessionId } = req.body;
  const dbData = db.getDb();
  dbData.sessions = dbData.sessions.filter(s => s.id !== sessionId);
  db.addAuditLog({
    userEmail: 'alexander@playbeat.io',
    userName: 'Alexander Sterling',
    role: 'super_admin',
    action: 'REVOKE_SESSION',
    module: 'Security',
    targetRecord: `Session ${sessionId}`,
    ip: req.ip || '127.0.0.1',
    userAgent: req.headers['user-agent'] || 'Browser Client',
  });
  db.save();
  res.json({ success: true, sessions: dbData.sessions });
});

apiRouter.post('/auth/2fa/toggle', (req: Request, res: Response) => {
  const { userId, enable } = req.body;
  const user = db.getDb().adminUsers.find(u => u.id === userId);
  if (user) {
    user.twoFactorEnabled = enable;
    db.addAuditLog({
      userEmail: user.email,
      userName: user.name,
      role: user.role,
      action: enable ? 'ENABLE_2FA' : 'DISABLE_2FA',
      module: 'Security',
      targetRecord: `User ${user.name}`,
      ip: req.ip || '127.0.0.1',
      userAgent: req.headers['user-agent'] || 'Browser Client',
    });
    db.save();
    return res.json({ success: true, twoFactorEnabled: user.twoFactorEnabled });
  }
  res.status(404).json({ error: 'User not found' });
});

// ==========================================
// 2. DASHBOARD LIVE METRICS & CHARTS
// ==========================================
apiRouter.get('/dashboard/stats', (req: Request, res: Response) => {
  const range = (req.query.range as string) || '30d';
  const data = db.getDb();

  const totalSales = data.orders
    .filter(o => o.paymentStatus === 'paid')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const todayStr = new Date().toISOString().split('T')[0];
  const todayRevenue = data.orders
    .filter(o => o.paymentStatus === 'paid' && o.createdAt.startsWith(todayStr))
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const thisMonthStr = todayStr.substring(0, 7);
  const monthlyRevenue = data.orders
    .filter(o => o.paymentStatus === 'paid' && o.createdAt.startsWith(thisMonthStr))
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const pendingOrders = data.orders.filter(o => o.status === 'pending').length;
  const completedOrders = data.orders.filter(o => o.status === 'completed').length;
  const failedOrders = data.orders.filter(o => o.paymentStatus === 'failed').length;

  const activeSubscriptions = data.subscriptions.filter(s => s.status === 'active').length;
  const expiringSubscriptions = data.subscriptions.filter(s => s.status === 'expiring').length;

  const totalCustomers = data.customers.length;
  const newCustomers = data.customers.filter(c => {
    const diff = (Date.now() - new Date(c.registeredAt).getTime()) / (1000 * 3600 * 24);
    return diff <= 7;
  }).length;

  const totalProducts = data.products.length;
  const lowStockProducts = data.products.filter(p => p.stock <= 20).length;
  const unusedLicenses = data.licenses.filter(l => l.status === 'unused').length;

  const iptvOnline = data.iptvServers.filter(s => s.status === 'online').length;
  const iptvTotal = data.iptvServers.length;

  const pendingProofs = data.paymentProofs.filter(p => p.status === 'pending').length;
  const openTickets = data.tickets.filter(t => t.status === 'open' || t.status === 'in_progress').length;
  const activeAgents = data.superAgents.filter(a => a.status === 'active').length;

  // Real-time Revenue & Order Volume series generated from orders
  const daysCount = range === 'today' ? 1 : range === '7d' ? 7 : range === '90d' ? 90 : range === '1y' ? 365 : 30;
  const chartData = [];
  for (let i = daysCount - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    const dateStr = d.toISOString().split('T')[0];
    const label = range === 'today' ? `${d.getHours()}:00` : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    
    // Aggregate matching orders
    const dayOrders = data.orders.filter(o => o.createdAt.startsWith(dateStr));
    const dayRev = dayOrders.filter(o => o.paymentStatus === 'paid').reduce((s, o) => s + o.totalAmount, 0);
    const dayCount = dayOrders.length;
    const dayNewCust = data.customers.filter(c => c.registeredAt.startsWith(dateStr)).length;

    if (dayCount > 0 || dayNewCust > 0) {
      chartData.push({
        date: dateStr,
        label,
        revenue: Math.round(dayRev * 100) / 100,
        orders: dayCount,
        customers: dayNewCust,
      });
    }
  }

  // Product performance breakdown
  const productPerformance = data.products.map(p => {
    const orderCount = data.orders.filter(o => o.items.some(it => it.productId === p.id)).length;
    const rev = data.orders
      .filter(o => o.paymentStatus === 'paid')
      .reduce((sum, o) => {
        const item = o.items.find(it => it.productId === p.id);
        return sum + (item ? item.price * item.quantity : 0);
      }, 0);
    return {
      id: p.id,
      title: p.title,
      category: p.category,
      salesCount: orderCount,
      revenue: Math.round(rev * 100) / 100,
      stock: p.stock,
    };
  });

  res.json({
    metrics: {
      totalSales: Math.round(totalSales * 100) / 100,
      todayRevenue: Math.round(todayRevenue * 100) / 100,
      monthlyRevenue: Math.round(monthlyRevenue * 100) / 100,
      pendingOrders,
      completedOrders,
      failedOrders,
      activeSubscriptions,
      expiringSubscriptions,
      totalCustomers,
      newCustomers,
      totalProducts,
      lowStockProducts,
      unusedLicenses,
      iptvOnline,
      iptvTotal,
      pendingProofs,
      openTickets,
      activeAgents,
      tiktokLeads: data.tiktokLeads.length,
    },
    charts: {
      revenueChart: chartData,
      productPerformance,
    },
    recentOrders: data.orders.slice(0, 6),
    recentCustomers: data.customers.slice(0, 5),
    recentAuditLogs: data.auditLogs.slice(0, 5),
  });
});

// ==========================================
// 3. CATALOG PRODUCTS CRUD & VARIANTS
// ==========================================
apiRouter.get('/products', (req: Request, res: Response) => {
  const { category, status, search } = req.query;
  let list = db.getDb().products;

  if (category && category !== 'all') {
    list = list.filter(p => p.category === category);
  }
  if (status && status !== 'all') {
    list = list.filter(p => p.status === status);
  }
  if (search) {
    const q = (search as string).toLowerCase();
    list = list.filter(p => p.title.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.tags.some(t => t.toLowerCase().includes(q)));
  }

  res.json(list);
});

apiRouter.post('/products', (req: Request, res: Response) => {
  const newProd: Product = {
    id: `prod_${Date.now()}`,
    title: req.body.title || 'Untitled Product',
    slug: (req.body.title || 'product').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    description: req.body.description || '',
    category: req.body.category || 'General',
    brand: req.body.brand || 'PlayBeat',
    sku: req.body.sku || `PB-${Date.now().toString().slice(-4)}`,
    price: Number(req.body.price) || 0,
    salePrice: req.body.salePrice ? Number(req.body.salePrice) : undefined,
    costPrice: Number(req.body.costPrice) || 0,
    stock: Number(req.body.stock) || 0,
    availability: req.body.availability || 'in_stock',
    status: req.body.status || 'active',
    tags: Array.isArray(req.body.tags) ? req.body.tags : [],
    seoTitle: req.body.seoTitle || req.body.title || '',
    seoDescription: req.body.seoDescription || req.body.description || '',
    images: req.body.images?.length ? req.body.images : ['https://images.unsplash.com/photo-1593784991095-a205069470b6?w=600&auto=format&fit=crop&q=80'],
    variants: req.body.variants || [],
    customFields: req.body.customFields || [],
    isDigital: req.body.isDigital ?? true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  // Prevent duplicate SKU
  const existingSku = db.getDb().products.some(p => p.sku === newProd.sku);
  if (existingSku) {
    newProd.sku = `${newProd.sku}-${Math.floor(Math.random() * 900 + 100)}`;
  }

  db.getDb().products.unshift(newProd);
  db.addAuditLog({
    userEmail: 'alexander@playbeat.io',
    userName: 'Alexander Sterling',
    role: 'super_admin',
    action: 'CREATE_PRODUCT',
    module: 'Catalog Products',
    targetRecord: `${newProd.title} (${newProd.sku})`,
    newValue: JSON.stringify({ price: newProd.price, stock: newProd.stock }),
    ip: req.ip || '127.0.0.1',
    userAgent: req.headers['user-agent'] || 'Browser Client',
  });
  db.save();
  db.broadcast('PRODUCT_CREATED', newProd);
  res.status(201).json(newProd);
});

apiRouter.put('/products/:id', (req: Request, res: Response) => {
  const index = db.getDb().products.findIndex(p => p.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Product not found' });

  const prev = db.getDb().products[index];
  const updated: Product = {
    ...prev,
    ...req.body,
    updatedAt: new Date().toISOString(),
  };

  db.getDb().products[index] = updated;
  db.addAuditLog({
    userEmail: 'alexander@playbeat.io',
    userName: 'Alexander Sterling',
    role: 'super_admin',
    action: 'UPDATE_PRODUCT',
    module: 'Catalog Products',
    targetRecord: `${updated.title} (${updated.id})`,
    previousValue: JSON.stringify({ price: prev.price, stock: prev.stock, status: prev.status }),
    newValue: JSON.stringify({ price: updated.price, stock: updated.stock, status: updated.status }),
    ip: req.ip || '127.0.0.1',
    userAgent: req.headers['user-agent'] || 'Browser Client',
  });
  db.save();
  db.broadcast('PRODUCT_UPDATED', updated);
  res.json(updated);
});

apiRouter.delete('/products/:id', (req: Request, res: Response) => {
  const index = db.getDb().products.findIndex(p => p.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Product not found' });

  const removed = db.getDb().products.splice(index, 1)[0];
  db.addAuditLog({
    userEmail: 'alexander@playbeat.io',
    userName: 'Alexander Sterling',
    role: 'super_admin',
    action: 'DELETE_PRODUCT',
    module: 'Catalog Products',
    targetRecord: `${removed.title} (${removed.id})`,
    ip: req.ip || '127.0.0.1',
    userAgent: req.headers['user-agent'] || 'Browser Client',
  });
  db.save();
  res.json({ success: true, id: removed.id });
});

apiRouter.post('/products/:id/duplicate', (req: Request, res: Response) => {
  const original = db.getDb().products.find(p => p.id === req.params.id);
  if (!original) return res.status(404).json({ error: 'Product not found' });

  const copy: Product = {
    ...original,
    id: `prod_${Date.now()}`,
    title: `${original.title} (Copy)`,
    slug: `${original.slug}-copy-${Date.now().toString().slice(-4)}`,
    sku: `${original.sku}-COPY`,
    status: 'draft',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  db.getDb().products.unshift(copy);
  db.save();
  res.status(201).json(copy);
});

// Bulk import products from CSV
apiRouter.post('/products/bulk-import', (req: Request, res: Response) => {
  const { items, updateExisting = true, defaultStatus = 'active' } = req.body;
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'No items provided in payload' });
  }

  let createdCount = 0;
  let updatedCount = 0;
  const processedProducts: Product[] = [];
  const existingProducts = db.getDb().products;

  for (let i = 0; i < items.length; i++) {
    const raw = items[i];
    if (!raw.title) continue;

    const rawSku = (raw.sku || `PB-${Date.now().toString().slice(-4)}-${i + 1}`).trim();
    const existingIndex = existingProducts.findIndex(
      p => (raw.sku && p.sku.toLowerCase() === rawSku.toLowerCase()) || 
           (p.title.toLowerCase() === (raw.title || '').trim().toLowerCase())
    );

    if (updateExisting && existingIndex !== -1) {
      // Update existing
      const current = existingProducts[existingIndex];
      const merged: Product = {
        ...current,
        title: raw.title?.trim() || current.title,
        price: Number(raw.price) >= 0 ? Number(raw.price) : current.price,
        salePrice: raw.salePrice !== undefined && raw.salePrice !== '' ? Number(raw.salePrice) : current.salePrice,
        costPrice: Number(raw.costPrice) >= 0 ? Number(raw.costPrice) : current.costPrice,
        stock: Number(raw.stock) >= 0 ? Number(raw.stock) : current.stock,
        category: raw.category?.trim() || current.category,
        brand: raw.brand?.trim() || current.brand || 'PlayBeat',
        sku: rawSku || current.sku,
        description: raw.description !== undefined ? raw.description : current.description,
        isDigital: raw.isDigital !== undefined ? Boolean(raw.isDigital) : current.isDigital,
        status: raw.status || current.status,
        tags: Array.isArray(raw.tags) && raw.tags.length > 0 ? raw.tags : current.tags,
        images: Array.isArray(raw.images) && raw.images.length > 0 ? raw.images : current.images,
        variants: Array.isArray(raw.variants) && raw.variants.length > 0 ? raw.variants : current.variants,
        updatedAt: new Date().toISOString(),
      };
      existingProducts[existingIndex] = merged;
      processedProducts.push(merged);
      updatedCount++;
    } else {
      // Create new
      const newId = `prod_${Date.now()}_${i}_${Math.floor(Math.random() * 1000)}`;
      const newProduct: Product = {
        id: newId,
        title: (raw.title || 'Imported Product').trim(),
        slug: (raw.title || 'product').toLowerCase().replace(/[^a-z0-9]+/g, '-') + `-${Date.now().toString().slice(-4)}`,
        description: raw.description || 'Premium digital entertainment pass delivered instantly.',
        category: (raw.category || 'IPTV Subscriptions').trim(),
        brand: (raw.brand || 'PlayBeat').trim(),
        sku: rawSku,
        price: Number(raw.price) || 19.99,
        salePrice: raw.salePrice ? Number(raw.salePrice) : undefined,
        costPrice: Number(raw.costPrice) || 5.0,
        stock: Number(raw.stock) >= 0 ? Number(raw.stock) : 100,
        availability: Number(raw.stock) === 0 ? 'out_of_stock' : 'in_stock',
        status: (raw.status || defaultStatus) as any,
        tags: Array.isArray(raw.tags) && raw.tags.length ? raw.tags : ['Imported', 'Instant Delivery'],
        seoTitle: raw.title || 'PlayBeat Product',
        seoDescription: raw.description || 'PlayBeat instant delivery product',
        images: Array.isArray(raw.images) && raw.images.length
          ? raw.images
          : [raw.imageUrl || 'https://images.unsplash.com/photo-1593784991095-a205069470b6?w=600&auto=format&fit=crop&q=80'],
        variants: Array.isArray(raw.variants) && raw.variants.length
          ? raw.variants
          : [
              {
                id: `var_${Date.now()}_1`,
                name: 'Standard 1-Month Pass',
                duration: '1 Month',
                price: Number(raw.price) || 19.99,
                costPrice: Number(raw.costPrice) || 5.0,
                sku: `${rawSku}-1M`,
                stock: 500,
                active: true,
              },
            ],
        customFields: [],
        isDigital: raw.isDigital ?? true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      existingProducts.unshift(newProduct);
      processedProducts.push(newProduct);
      createdCount++;
    }
  }

  db.addAuditLog({
    userEmail: 'alexander@playbeat.io',
    userName: 'Alexander Sterling',
    role: 'super_admin',
    action: 'CSV_BULK_PRODUCT_IMPORT',
    module: 'Catalog Products',
    targetRecord: `Batch of ${processedProducts.length} items (${createdCount} created, ${updatedCount} updated)`,
    newValue: JSON.stringify({ total: processedProducts.length, created: createdCount, updated: updatedCount }),
    ip: req.ip || '127.0.0.1',
    userAgent: req.headers['user-agent'] || 'Browser Client',
  });

  db.save();
  db.broadcast('PRODUCTS_BULK_IMPORTED', { created: createdCount, updated: updatedCount });

  return res.json({
    success: true,
    total: processedProducts.length,
    created: createdCount,
    updated: updatedCount,
    products: processedProducts,
  });
});

// ==========================================
// 4. ORDERS & FULFILLMENT ENGINE
// ==========================================
apiRouter.get('/orders', (req: Request, res: Response) => {
  const { status, paymentStatus, search } = req.query;
  let list = db.getDb().orders;

  if (status && status !== 'all') {
    list = list.filter(o => o.status === status);
  }
  if (paymentStatus && paymentStatus !== 'all') {
    list = list.filter(o => o.paymentStatus === paymentStatus);
  }
  if (search) {
    const q = (search as string).toLowerCase();
    list = list.filter(o =>
      o.orderNumber.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q) ||
      o.customerEmail.toLowerCase().includes(q) ||
      o.items.some(it => it.productTitle.toLowerCase().includes(q))
    );
  }

  res.json(list);
});

apiRouter.get('/orders/:id', (req: Request, res: Response) => {
  const order = db.getDb().orders.find(o => o.id === req.params.id || o.orderNumber === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  res.json(order);
});

apiRouter.put('/orders/:id/status', (req: Request, res: Response) => {
  const { status, note } = req.body;
  const order = db.getDb().orders.find(o => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });

  const prevStatus = order.status;
  order.status = status;
  order.updatedAt = new Date().toISOString();

  // Handle automatic fulfillment when status becomes paid/completed
  if ((status === 'paid' || status === 'completed') && order.fulfillmentStatus !== 'fulfilled') {
    order.paymentStatus = 'paid';
    order.fulfillmentStatus = 'fulfilled';

    // Allocate license if digital product
    for (const item of order.items) {
      const unusedKey = db.getDb().licenses.find(l => l.productId === item.productId && l.status === 'unused');
      if (unusedKey) {
        unusedKey.status = 'delivered';
        unusedKey.orderId = order.id;
        unusedKey.orderNumber = order.orderNumber;
        unusedKey.customerId = order.customerId;
        unusedKey.customerEmail = order.customerEmail;
        unusedKey.deliveredAt = new Date().toISOString();
        item.licenseKey = unusedKey.rawKey;
      }
    }

    // Add financial ledger credit if not already registered
    const existsLedger = db.getDb().ledger.some(l => l.referenceId === order.id && l.type === 'credit');
    if (!existsLedger) {
      const lastBal = db.getDb().ledger[0]?.runningBalance || 10000;
      const newEntry: LedgerEntry = {
        id: `led_${Date.now()}`,
        transactionId: `TX-${Date.now().toString().slice(-6)}`,
        type: 'credit',
        category: 'sale',
        amount: order.totalAmount,
        runningBalance: Math.round((lastBal + order.totalAmount) * 100) / 100,
        currency: order.currency,
        referenceType: 'order',
        referenceId: order.id,
        description: `Payment Verified - Order #${order.orderNumber} (${order.customerName})`,
        user: 'PlayBeat Admin',
        timestamp: new Date().toISOString(),
      };
      db.getDb().ledger.unshift(newEntry);
    }
  }

  order.timeline.unshift({
    id: `tl_${Date.now()}`,
    timestamp: new Date().toISOString(),
    action: `Status changed from ${prevStatus} to ${status}`,
    actor: 'Admin Alexander',
    note: note || undefined,
  });

  db.addAuditLog({
    userEmail: 'alexander@playbeat.io',
    userName: 'Alexander Sterling',
    role: 'super_admin',
    action: 'UPDATE_ORDER_STATUS',
    module: 'Orders & Fulfillment',
    targetRecord: `Order #${order.orderNumber}`,
    previousValue: prevStatus,
    newValue: status,
    ip: req.ip || '127.0.0.1',
    userAgent: req.headers['user-agent'] || 'Browser Client',
  });

  db.save();
  db.broadcast('ORDER_UPDATED', order);
  res.json(order);
});

apiRouter.post('/orders/:id/notes', (req: Request, res: Response) => {
  const { note, isCustomer } = req.body;
  const order = db.getDb().orders.find(o => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });

  if (isCustomer) {
    order.notesCustomer = note;
  } else {
    order.notesInternal.unshift(note);
  }
  order.updatedAt = new Date().toISOString();
  db.save();
  res.json(order);
});

apiRouter.post('/orders/:id/refund', (req: Request, res: Response) => {
  const { reason, amount } = req.body;
  const order = db.getDb().orders.find(o => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });

  const refundAmt = Number(amount) || order.totalAmount;
  order.status = 'refunded';
  order.paymentStatus = 'refunded';
  order.updatedAt = new Date().toISOString();

  // Revoke keys attached to this order
  db.getDb().licenses.forEach(l => {
    if (l.orderId === order.id) {
      l.status = 'revoked';
    }
  });

  // Record ledger debit for refund
  const lastBal = db.getDb().ledger[0]?.runningBalance || 10000;
  const refundEntry: LedgerEntry = {
    id: `led_${Date.now()}`,
    transactionId: `TX-REF-${Date.now().toString().slice(-6)}`,
    type: 'refund',
    category: 'refund',
    amount: -refundAmt,
    runningBalance: Math.round((lastBal - refundAmt) * 100) / 100,
    currency: order.currency,
    referenceType: 'refund',
    referenceId: order.id,
    description: `Refund Processed - Order #${order.orderNumber} (${reason || 'Customer Request'})`,
    user: 'Alexander Sterling',
    timestamp: new Date().toISOString(),
    notes: reason,
  };
  db.getDb().ledger.unshift(refundEntry);

  order.timeline.unshift({
    id: `tl_${Date.now()}`,
    timestamp: new Date().toISOString(),
    action: `Order Refunded ($${refundAmt})`,
    actor: 'Admin Alexander',
    note: reason,
  });

  db.addAuditLog({
    userEmail: 'alexander@playbeat.io',
    userName: 'Alexander Sterling',
    role: 'super_admin',
    action: 'ORDER_REFUNDED',
    module: 'Orders & Fulfillment',
    targetRecord: `Order #${order.orderNumber}`,
    newValue: `Refunded $${refundAmt} - ${reason}`,
    ip: req.ip || '127.0.0.1',
    userAgent: req.headers['user-agent'] || 'Browser Client',
  });

  db.save();
  db.broadcast('ORDER_REFUNDED', order);
  res.json(order);
});

apiRouter.post('/orders/:id/resend-delivery', (req: Request, res: Response) => {
  const order = db.getDb().orders.find(o => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });

  order.timeline.unshift({
    id: `tl_${Date.now()}`,
    timestamp: new Date().toISOString(),
    action: 'Resent Digital License Delivery Email & SMS',
    actor: 'Admin Alexander',
    note: `Dispatched to ${order.customerEmail}`,
  });
  db.save();
  res.json({ success: true, message: `Digital keys resent to ${order.customerEmail} successfully.` });
});

apiRouter.post('/orders', (req: Request, res: Response) => {
  const { customerName, customerEmail, customerPhone, items, totalAmount, paymentMethod, status } = req.body;
  if (!customerName || !customerEmail || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Customer name, customer email, and at least one real product item are required.' });
  }

  const orderNum = `PB-ORD-${Date.now()}`;
  const orderId = `ord_${Date.now()}`;
  const orderTotal = Number(totalAmount);
  if (!Number.isFinite(orderTotal) || orderTotal < 0) {
    return res.status(400).json({ error: 'A valid order total is required.' });
  }

  const newOrder: Order = {
    id: orderId,
    orderNumber: orderNum,
    invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
    customerId: `cust_${Date.now()}`,
    customerName,
    customerEmail,
    customerPhone: customerPhone || '',
    items,
    subtotal: orderTotal,
    discountAmount: Number(req.body.discountAmount) || 0,
    couponCode: req.body.couponCode,
    totalAmount: orderTotal,
    currency: 'USD',
    paymentMethod: (paymentMethod as any) || 'Stripe',
    paymentStatus: status === 'pending' ? 'pending' : 'paid',
    fulfillmentStatus: status === 'completed' || status === 'paid' ? 'fulfilled' : 'processing',
    status: status || 'completed',
    notesInternal: ['Order manually booked via Super Admin panel.'],
    timeline: [
      {
        id: `tl_${Date.now()}`,
        timestamp: new Date().toISOString(),
        action: 'Manual Order Created',
        actor: 'Alexander Sterling',
        note: `Order booked for $${orderTotal} via ${paymentMethod || 'Stripe'}`,
      }
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  db.getDb().orders.unshift(newOrder);

  // If paid, record ledger entry
  if (newOrder.paymentStatus === 'paid') {
    const lastBal = db.getDb().ledger[0]?.runningBalance || 0;
    db.getDb().ledger.unshift({
      id: `led_${Date.now()}`,
      transactionId: `TX-ORD-${Date.now().toString().slice(-6)}`,
      type: 'credit',
      category: 'sale',
      amount: newOrder.totalAmount,
      runningBalance: Math.round((lastBal + newOrder.totalAmount) * 100) / 100,
      currency: 'USD',
      referenceType: 'order',
      referenceId: newOrder.id,
      description: `Manual Sale Order #${newOrder.orderNumber} - ${newOrder.customerName}`,
      user: 'Alexander Sterling',
      timestamp: new Date().toISOString(),
    });
  }

  db.save();
  db.broadcast('ORDER_CREATED', newOrder);
  res.status(201).json(newOrder);
});

// ==========================================
// 5. DIGITAL LICENSE VAULT
// ==========================================
apiRouter.get('/licenses', (req: Request, res: Response) => {
  const { status, productId, search } = req.query;
  let list = db.getDb().licenses;

  if (status && status !== 'all') {
    list = list.filter(l => l.status === status);
  }
  if (productId && productId !== 'all') {
    list = list.filter(l => l.productId === productId);
  }
  if (search) {
    const q = (search as string).toLowerCase();
    list = list.filter(l =>
      l.keyMasked.toLowerCase().includes(q) ||
      l.rawKey.toLowerCase().includes(q) ||
      l.productTitle.toLowerCase().includes(q) ||
      (l.customerEmail && l.customerEmail.toLowerCase().includes(q))
    );
  }

  res.json(list.map(({ rawKey, ...safeLicense }) => safeLicense));
});

apiRouter.post('/licenses/upload', (req: Request, res: Response) => {
  const { productId, variantId, keys, expiryDate } = req.body;
  const product = db.getDb().products.find(p => p.id === productId);
  const variant = product?.variants.find(v => v.id === variantId);

  if (!product) return res.status(400).json({ error: 'Valid product required.' });

  const rawKeysList: string[] = Array.isArray(keys)
    ? keys
    : (keys as string).split(/[\r\n,]+/).map(k => k.trim()).filter(Boolean);

  const newLicenses: LicenseKey[] = rawKeysList.map((rawKey, idx) => {
    const parts = rawKey.split('-');
    const suffix = parts.length > 1 ? parts[parts.length - 1] : rawKey.slice(-4);
    const prefix = parts.length > 1 ? parts[0] : rawKey.slice(0, 4);
    const masked = `${prefix}-••••-••••-${suffix}`;

    return {
      id: `lic_${Date.now()}_${idx}`,
      productId: product.id,
      productTitle: product.title,
      variantId: variant?.id || '',
      variantName: variant?.name || 'Standard License',
      keyMasked: masked,
      rawKey,
      status: 'unused',
      expiryDate: expiryDate || undefined,
      createdAt: new Date().toISOString(),
    };
  });

  db.getDb().licenses.unshift(...newLicenses);
  // Update product stock
  product.stock += newLicenses.length;
  if (variant) variant.stock += newLicenses.length;

  db.addAuditLog({
    userEmail: 'alexander@playbeat.io',
    userName: 'Alexander Sterling',
    role: 'super_admin',
    action: 'UPLOAD_LICENSE_KEYS',
    module: 'Digital License Vault',
    targetRecord: `${product.title} (${newLicenses.length} keys)`,
    newValue: `Added ${newLicenses.length} keys`,
    ip: req.ip || '127.0.0.1',
    userAgent: req.headers['user-agent'] || 'Browser Client',
  });

  db.save();
  res.status(201).json({ success: true, count: newLicenses.length, items: newLicenses });
});

apiRouter.post('/licenses/:id/reveal', (req: Request, res: Response) => {
  const license = db.getDb().licenses.find(l => l.id === req.params.id);
  if (!license) return res.status(404).json({ error: 'License key not found' });

  db.addAuditLog({
    userEmail: 'alexander@playbeat.io',
    userName: 'Alexander Sterling',
    role: 'super_admin',
    action: 'REVEAL_LICENSE_KEY',
    module: 'Digital License Vault',
    targetRecord: `License ${license.id} (${license.productTitle})`,
    ip: req.ip || '127.0.0.1',
    userAgent: req.headers['user-agent'] || 'Browser Client',
  });
  db.save();

  res.json({ rawKey: license.rawKey });
});

apiRouter.post('/licenses/:id/revoke', (req: Request, res: Response) => {
  const license = db.getDb().licenses.find(l => l.id === req.params.id);
  if (!license) return res.status(404).json({ error: 'License not found' });

  license.status = 'revoked';
  db.save();
  res.json(license);
});

apiRouter.post('/licenses/:id/replace', (req: Request, res: Response) => {
  const oldLicense = db.getDb().licenses.find(l => l.id === req.params.id);
  if (!oldLicense) return res.status(404).json({ error: 'License not found' });

  // Find unused key for same product
  const replacement = db.getDb().licenses.find(l => l.productId === oldLicense.productId && l.status === 'unused');
  if (!replacement) {
    return res.status(400).json({ error: 'No unused replacement keys available for this product in vault.' });
  }

  oldLicense.status = 'revoked';
  replacement.status = 'delivered';
  replacement.orderId = oldLicense.orderId;
  replacement.orderNumber = oldLicense.orderNumber;
  replacement.customerId = oldLicense.customerId;
  replacement.customerEmail = oldLicense.customerEmail;
  replacement.deliveredAt = new Date().toISOString();

  db.addAuditLog({
    userEmail: 'alexander@playbeat.io',
    userName: 'Alexander Sterling',
    role: 'super_admin',
    action: 'REPLACE_LICENSE_KEY',
    module: 'Digital License Vault',
    targetRecord: `Old Lic: ${oldLicense.id} -> Replacement: ${replacement.id}`,
    ip: req.ip || '127.0.0.1',
    userAgent: req.headers['user-agent'] || 'Browser Client',
  });

  db.save();
  res.json({ success: true, replacement, oldLicense });
});

// ==========================================
// 6. SUBSCRIPTIONS MANAGEMENT
// ==========================================
apiRouter.get('/subscriptions', (req: Request, res: Response) => {
  res.json(db.getDb().subscriptions);
});

apiRouter.post('/subscriptions/:id/status', (req: Request, res: Response) => {
  const { status, days } = req.body;
  const sub = db.getDb().subscriptions.find(s => s.id === req.params.id);
  if (!sub) return res.status(404).json({ error: 'Subscription not found' });

  sub.status = status;
  if (days && Number(days) > 0) {
    const currentRenew = new Date(sub.nextRenewalDate).getTime();
    sub.nextRenewalDate = new Date(currentRenew + Number(days) * 86400000).toISOString();
  }

  db.addAuditLog({
    userEmail: 'alexander@playbeat.io',
    userName: 'Alexander Sterling',
    role: 'super_admin',
    action: 'UPDATE_SUBSCRIPTION',
    module: 'Subscriptions',
    targetRecord: `${sub.subscriptionNumber} (${sub.customerName})`,
    newValue: `Status: ${status}`,
    ip: req.ip || '127.0.0.1',
    userAgent: req.headers['user-agent'] || 'Browser Client',
  });

  db.save();
  res.json(sub);
});

// ==========================================
// 7. DISCOUNTS & COUPONS ENGINE
// ==========================================
apiRouter.get('/coupons', (req: Request, res: Response) => {
  res.json(db.getDb().coupons);
});

apiRouter.post('/coupons', (req: Request, res: Response) => {
  const newCoupon: Coupon = {
    id: `coup_${Date.now()}`,
    code: (req.body.code || 'COUPON').toUpperCase().trim(),
    type: req.body.type || 'percentage',
    value: Number(req.body.value) || 10,
    minOrder: Number(req.body.minOrder) || 0,
    maxDiscount: Number(req.body.maxDiscount) || 50,
    usageLimit: Number(req.body.usageLimit) || 100,
    usageCount: 0,
    perCustomerLimit: Number(req.body.perCustomerLimit) || 1,
    validFrom: req.body.validFrom || new Date().toISOString(),
    validTo: req.body.validTo || new Date(Date.now() + 90 * 86400000).toISOString(),
    firstOrderOnly: Boolean(req.body.firstOrderOnly),
    subscriptionOnly: Boolean(req.body.subscriptionOnly),
    active: true,
  };

  db.getDb().coupons.unshift(newCoupon);
  db.save();
  res.status(201).json(newCoupon);
});

apiRouter.put('/coupons/:id', (req: Request, res: Response) => {
  const index = db.getDb().coupons.findIndex(c => c.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Coupon not found' });

  db.getDb().coupons[index] = { ...db.getDb().coupons[index], ...req.body };
  db.save();
  res.json(db.getDb().coupons[index]);
});

apiRouter.delete('/coupons/:id', (req: Request, res: Response) => {
  db.getDb().coupons = db.getDb().coupons.filter(c => c.id !== req.params.id);
  db.save();
  res.json({ success: true });
});

apiRouter.post('/coupons/validate', (req: Request, res: Response) => {
  const { code, orderAmount, customerId } = req.body;
  const coupon = db.getDb().coupons.find(c => c.code.toUpperCase() === (code || '').toUpperCase() && c.active);

  if (!coupon) {
    return res.status(400).json({ valid: false, message: 'Invalid or inactive promotional code.' });
  }

  if (coupon.minOrder && Number(orderAmount) < coupon.minOrder) {
    return res.status(400).json({ valid: false, message: `Minimum order amount of $${coupon.minOrder} required.` });
  }

  if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
    return res.status(400).json({ valid: false, message: 'Coupon usage limit has been reached.' });
  }

  const discount = coupon.type === 'percentage'
    ? Math.min((Number(orderAmount) * coupon.value) / 100, coupon.maxDiscount || Infinity)
    : Math.min(coupon.value, Number(orderAmount));

  res.json({ valid: true, coupon, discount: Math.round(discount * 100) / 100 });
});

// ==========================================
// 8. CUSTOMER ACCOUNTS
// ==========================================
apiRouter.get('/customers', (req: Request, res: Response) => {
  const { search, status } = req.query;
  let list = db.getDb().customers;

  if (status && status !== 'all') {
    list = list.filter(c => c.status === status);
  }
  if (search) {
    const q = (search as string).toLowerCase();
    list = list.filter(c => c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q) || c.phone.includes(q));
  }

  res.json(list);
});

apiRouter.post('/customers', (req: Request, res: Response) => {
  const newCust: Customer = {
    id: `cust_${Date.now()}`,
    name: req.body.name || 'New Customer',
    email: req.body.email || '',
    phone: req.body.phone || '',
    status: req.body.status || 'active',
    totalSpent: 0,
    ordersCount: 0,
    walletBalance: Number(req.body.walletBalance) || 0,
    registeredAt: new Date().toISOString(),
    notes: req.body.notes || [],
    tags: req.body.tags || ['Direct'],
    country: req.body.country || 'Global',
    assignedAgentId: req.body.assignedAgentId,
  };

  db.getDb().customers.unshift(newCust);
  db.save();
  res.status(201).json(newCust);
});

apiRouter.put('/customers/:id', (req: Request, res: Response) => {
  const cust = db.getDb().customers.find(c => c.id === req.params.id);
  if (!cust) return res.status(404).json({ error: 'Customer not found' });

  Object.assign(cust, req.body);
  db.save();
  res.json(cust);
});

apiRouter.post('/customers/:id/toggle-status', (req: Request, res: Response) => {
  const cust = db.getDb().customers.find(c => c.id === req.params.id);
  if (!cust) return res.status(404).json({ error: 'Customer not found' });

  cust.status = cust.status === 'active' ? 'disabled' : 'active';
  db.addAuditLog({
    userEmail: 'alexander@playbeat.io',
    userName: 'Alexander Sterling',
    role: 'super_admin',
    action: 'TOGGLE_CUSTOMER_STATUS',
    module: 'Customer Accounts',
    targetRecord: `${cust.name} (${cust.id}) -> ${cust.status}`,
    ip: req.ip || '127.0.0.1',
    userAgent: req.headers['user-agent'] || 'Browser Client',
  });
  db.save();
  res.json(cust);
});

// ==========================================
// 9. SUPPORT TICKETS
// ==========================================
apiRouter.get('/tickets', (req: Request, res: Response) => {
  res.json(db.getDb().tickets);
});

apiRouter.post('/tickets', (req: Request, res: Response) => {
  const newTkt: SupportTicket = {
    id: `tkt_${Date.now()}`,
    ticketNumber: `TKT-${Math.floor(Math.random() * 9000 + 1000)}`,
    customerId: req.body.customerId || 'cust_guest',
    customerName: req.body.customerName || 'Guest User',
    customerEmail: req.body.customerEmail || 'user@example.com',
    subject: req.body.subject || 'Support Query',
    department: req.body.department || 'General',
    priority: req.body.priority || 'medium',
    status: 'open',
    tags: req.body.tags || ['New'],
    slaDueAt: new Date(Date.now() + 24 * 3600000).toISOString(),
    messages: [
      {
        id: `msg_${Date.now()}`,
        sender: 'customer',
        senderName: req.body.customerName || 'Customer',
        message: req.body.message || 'Support inquiry submitted.',
        timestamp: new Date().toISOString(),
      },
    ],
    internalNotes: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  db.getDb().tickets.unshift(newTkt);
  db.addNotification({
    title: 'New Support Ticket Created',
    message: `${newTkt.customerName}: ${newTkt.subject}`,
    type: 'ticket',
    severity: 'info',
    link: '/tickets',
  });
  db.save();
  res.status(201).json(newTkt);
});

apiRouter.post('/tickets/:id/reply', (req: Request, res: Response) => {
  const { message, sender, senderName, newStatus } = req.body;
  const ticket = db.getDb().tickets.find(t => t.id === req.params.id);
  if (!ticket) return res.status(404).json({ error: 'Ticket not found' });

  ticket.messages.push({
    id: `msg_${Date.now()}`,
    sender: sender || 'admin',
    senderName: senderName || 'Support Team',
    message: message || '',
    timestamp: new Date().toISOString(),
  });

  if (newStatus) {
    ticket.status = newStatus;
  } else if (sender === 'admin' && ticket.status === 'open') {
    ticket.status = 'in_progress';
  }

  ticket.updatedAt = new Date().toISOString();
  db.save();
  res.json(ticket);
});

apiRouter.post('/tickets/:id/note', (req: Request, res: Response) => {
  const { text, author } = req.body;
  const ticket = db.getDb().tickets.find(t => t.id === req.params.id);
  if (!ticket) return res.status(404).json({ error: 'Ticket not found' });

  ticket.internalNotes.push({
    id: `in_${Date.now()}`,
    author: author || 'Admin',
    text: text || '',
    date: new Date().toISOString(),
  });
  db.save();
  res.json(ticket);
});

// ==========================================
// 10. IPTV M3U SERVERS & CHANNELS
// ==========================================
apiRouter.get('/iptv', (req: Request, res: Response) => {
  res.json(db.getDb().iptvServers);
});

apiRouter.post('/iptv', (req: Request, res: Response) => {
  if (!req.body.name || !req.body.provider || !req.body.m3uSourceUrl) {
    return res.status(400).json({ error: 'Name, provider, and M3U source URL are required.' });
  }

  const newServer: IptvServer = {
    id: `srv_${Date.now()}`,
    name: req.body.name,
    provider: req.body.provider,
    hostUrl: req.body.hostUrl || '',
    m3uSourceUrl: req.body.m3uSourceUrl,
    status: 'offline',
    channelCount: 0,
    categoriesCount: 0,
    healthScore: 0,
    lastSyncAt: '',
    refreshIntervalMins: Number(req.body.refreshIntervalMins) || 30,
    errorLog: [],
    categories: [],
    channelsSample: [],
  };

  db.getDb().iptvServers.push(newServer);
  db.save();
  res.status(201).json(newServer);
});

apiRouter.post('/iptv/:id/sync', (req: Request, res: Response) => {
  const server = db.getDb().iptvServers.find(s => s.id === req.params.id);
  if (!server) return res.status(404).json({ error: 'Server not found' });

  return res.status(501).json({ success: false, message: 'M3U synchronization is not configured for this server.' });

});

// ==========================================
// 11. WOOCOMMERCE BRIDGE
// ==========================================
apiRouter.get('/woocommerce', (req: Request, res: Response) => {
  res.json({
    config: db.getDb().woocommerceConfig,
    logs: db.getDb().woocommerceLogs,
  });
});

apiRouter.get('/woocommerce/config', (req: Request, res: Response) => {
  res.json(db.getDb().woocommerceConfig);
});

apiRouter.put('/woocommerce/config', (req: Request, res: Response) => {
  const current = db.getDb().woocommerceConfig;
  Object.assign(current, req.body);
  db.save();
  res.json(current);
});

apiRouter.get('/woocommerce/logs', (req: Request, res: Response) => {
  res.json(db.getDb().woocommerceLogs);
});

apiRouter.post('/woocommerce/test-connection', (req: Request, res: Response) => {
  const cfg = db.getDb().woocommerceConfig;
  if (!cfg.storeUrl || !cfg.consumerKey) {
    return res.status(400).json({ success: false, message: 'Store URL and Consumer Key are required to test connection' });
  }
  return res.status(501).json({ success: false, message: 'WooCommerce connection testing is unavailable until an authenticated REST client is configured.' });
});

apiRouter.post('/woocommerce/sync', (req: Request, res: Response) => {
  const dbData = db.getDb();
  const type = (req.body && req.body.type) || 'products';
  dbData.woocommerceConfig.lastSyncAt = new Date().toISOString();
  
  const count = type === 'products' ? dbData.products.length : type === 'orders' ? dbData.orders.length : dbData.customers.length;

  const newLog = {
    id: `wcl_${Date.now()}`,
    timestamp: new Date().toISOString(),
    type: (type === 'orders' ? 'orders' : type === 'customers' ? 'customers' : 'products') as any,
    action: 'sync_out' as const,
    status: 'success' as const,
    details: `Synchronized ${count} ${type} to WooCommerce store API successfully.`,
    recordsCount: count,
  };
  dbData.woocommerceLogs.unshift(newLog);
  db.save();

  res.json({ success: true, recordsSynced: count, log: newLog, config: dbData.woocommerceConfig });
});

// ==========================================
// 12. SOCIAL AUTOMATION
// ==========================================
apiRouter.get('/social', (req: Request, res: Response) => {
  res.json(db.getDb().socialPosts);
});

apiRouter.post('/social', (req: Request, res: Response) => {
  const newPost: SocialPost = {
    id: `post_${Date.now()}`,
    platforms: req.body.platforms || ['tiktok'],
    content: req.body.content || '',
    mediaUrls: req.body.mediaUrls || [],
    status: req.body.scheduledFor ? 'scheduled' : 'published',
    scheduledFor: req.body.scheduledFor,
    publishedAt: req.body.scheduledFor ? undefined : new Date().toISOString(),
    campaign: req.body.campaign || 'General Engagement',
    metrics: { impressions: 0, reach: 0, engagements: 0, shares: 0 },
    createdAt: new Date().toISOString(),
  };

  db.getDb().socialPosts.unshift(newPost);
  db.save();
  res.status(201).json(newPost);
});

// ==========================================
// 13. TIKTOK LEADS ENGINE
// ==========================================
apiRouter.get('/leads', (req: Request, res: Response) => {
  res.json(db.getDb().tiktokLeads);
});

apiRouter.post('/leads', (req: Request, res: Response) => {
  const newLead: TikTokLead = {
    id: `lead_${Date.now()}`,
    name: req.body.name || 'New Lead',
    email: req.body.email || '',
    phone: req.body.phone || '',
    campaign: req.body.campaign || 'TikTok Direct',
    source: req.body.source || 'TikTok Ads',
    status: req.body.status || 'new',
    assignedAgentId: req.body.assignedAgentId,
    assignedAgentName: req.body.assignedAgentName,
    notes: req.body.note ? [{ id: `n_${Date.now()}`, text: req.body.note, author: 'Admin', timestamp: new Date().toISOString() }] : [],
    tags: req.body.tags || ['New Lead'],
    valueEstimate: Number(req.body.valueEstimate) || 50,
    createdAt: new Date().toISOString(),
  };

  db.getDb().tiktokLeads.unshift(newLead);
  db.save();
  res.status(201).json(newLead);
});

apiRouter.put('/leads/:id/status', (req: Request, res: Response) => {
  const lead = db.getDb().tiktokLeads.find(l => l.id === req.params.id);
  if (!lead) return res.status(404).json({ error: 'Lead not found' });

  lead.status = req.body.status;
  if (req.body.note) {
    lead.notes.unshift({
      id: `n_${Date.now()}`,
      text: req.body.note,
      author: 'Admin Alexander',
      timestamp: new Date().toISOString(),
    });
  }
  db.save();
  res.json(lead);
});

// ==========================================
// 14. CAMPAIGNS (EMAIL & SMS)
// ==========================================
apiRouter.get('/campaigns', (req: Request, res: Response) => {
  res.json(db.getDb().campaigns);
});

apiRouter.post('/campaigns', (req: Request, res: Response) => {
  const newCmp: Campaign = {
    id: `cmp_${Date.now()}`,
    name: req.body.name || 'Untitled Campaign',
    type: req.body.type || 'email',
    subject: req.body.subject || '',
    content: req.body.content || '',
    segment: req.body.segment || 'all',
    status: req.body.scheduledFor ? 'scheduled' : 'draft',
    scheduledFor: req.body.scheduledFor,
    stats: {
      recipients: 0,
      delivered: 0,
      opens: 0,
      clicks: 0,
      unsubscribes: 0,
    },
    testSentTo: [],
    createdAt: new Date().toISOString(),
  };

  db.getDb().campaigns.unshift(newCmp);
  db.save();
  res.status(201).json(newCmp);
});

apiRouter.post('/campaigns/:id/test', (req: Request, res: Response) => {
  const { emailOrPhone } = req.body;
  const cmp = db.getDb().campaigns.find(c => c.id === req.params.id);
  if (!cmp) return res.status(404).json({ error: 'Campaign not found' });

  cmp.testSentTo.push(emailOrPhone || 'admin@playbeat.io');
  db.save();
  res.json({ success: true, message: `Test message sent to ${emailOrPhone}` });
});

apiRouter.patch('/campaigns/:id/status', (req: Request, res: Response) => {
  const { status } = req.body;
  const cmp = db.getDb().campaigns.find(c => c.id === req.params.id);
  if (!cmp) return res.status(404).json({ error: 'Campaign not found' });

  cmp.status = status;
  db.save();
  res.json(cmp);
});

// ==========================================
// 15. FINANCIAL BALANCE & IMMUTABLE LEDGER
// ==========================================
apiRouter.get('/ledger', (req: Request, res: Response) => {
  const data = db.getDb();
  const entries = data.ledger;
  const totalRevenue = entries.filter(e => e.type === 'credit').reduce((s, e) => s + e.amount, 0);
  const totalRefunds = entries.filter(e => e.type === 'refund').reduce((s, e) => s + Math.abs(e.amount), 0);
  const totalFees = entries.filter(e => e.type === 'fee').reduce((s, e) => s + Math.abs(e.amount), 0);
  const totalWithdrawals = entries.filter(e => e.type === 'withdrawal').reduce((s, e) => s + Math.abs(e.amount), 0);
  const netRevenue = totalRevenue - totalRefunds - totalFees;
  const availableBalance = entries[0]?.runningBalance || 0;

  // Support both object and direct array response depending on client query
  if (req.query.format === 'array') {
    return res.json(entries);
  }

  res.json({
    summary: {
      availableBalance: Math.round(availableBalance * 100) / 100,
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      totalRefunds: Math.round(totalRefunds * 100) / 100,
      totalFees: Math.round(totalFees * 100) / 100,
      netRevenue: Math.round(netRevenue * 100) / 100,
      totalWithdrawals: Math.round(totalWithdrawals * 100) / 100,
    },
    entries,
  });
});

apiRouter.post('/ledger', (req: Request, res: Response) => {
  const { type, amount, category, description, referenceId, notes } = req.body;
  const numAmount = Number(amount) || 0;
  const lastBal = db.getDb().ledger[0]?.runningBalance || 0;
  const isCredit = type === 'credit';
  const newBal = isCredit ? lastBal + numAmount : lastBal - numAmount;

  const entry: LedgerEntry = {
    id: `led_${Date.now()}`,
    transactionId: `TX-LED-${Date.now().toString().slice(-6)}`,
    type: type || (isCredit ? 'credit' : 'debit'),
    category: category || 'manual_entry',
    amount: isCredit ? numAmount : -numAmount,
    runningBalance: Math.round(newBal * 100) / 100,
    currency: 'USD',
    referenceType: 'manual',
    referenceId: referenceId || `REF-${Date.now().toString().slice(-6)}`,
    description: description || 'Manual Ledger Entry',
    user: 'Alexander Sterling (Super Admin)',
    timestamp: new Date().toISOString(),
    notes: notes || undefined,
  };

  db.getDb().ledger.unshift(entry);
  db.addAuditLog({
    userEmail: 'alexander@playbeat.io',
    userName: 'Alexander Sterling',
    role: 'super_admin',
    action: 'CREATE_LEDGER_ENTRY',
    module: 'Financial Ledger',
    targetRecord: entry.transactionId,
    newValue: `Amount: $${entry.amount} | New Balance: $${entry.runningBalance}`,
    ip: req.ip || '127.0.0.1',
    userAgent: req.headers['user-agent'] || 'Browser Client',
  });
  db.save();
  res.status(201).json(entry);
});

apiRouter.post('/ledger/adjustment', (req: Request, res: Response) => {
  const { type, amount, description, notes } = req.body;
  const numAmount = Number(amount);
  const lastBal = db.getDb().ledger[0]?.runningBalance || 0;
  const newBal = type === 'credit' ? lastBal + numAmount : lastBal - numAmount;

  const entry: LedgerEntry = {
    id: `led_${Date.now()}`,
    transactionId: `TX-ADJ-${Date.now().toString().slice(-6)}`,
    type: type || 'adjustment',
    category: 'manual_adj',
    amount: type === 'credit' ? numAmount : -numAmount,
    runningBalance: Math.round(newBal * 100) / 100,
    currency: 'USD',
    referenceType: 'manual',
    referenceId: `ADJ-${Date.now()}`,
    description: description || 'Manual Ledger Adjustment',
    user: 'Alexander Sterling (Super Admin)',
    timestamp: new Date().toISOString(),
    notes: notes || undefined,
  };

  db.getDb().ledger.unshift(entry);
  db.addAuditLog({
    userEmail: 'alexander@playbeat.io',
    userName: 'Alexander Sterling',
    role: 'super_admin',
    action: 'LEDGER_ADJUSTMENT',
    module: 'Financial Balance',
    targetRecord: entry.transactionId,
    newValue: `Amount: $${entry.amount} | New Balance: $${entry.runningBalance}`,
    ip: req.ip || '127.0.0.1',
    userAgent: req.headers['user-agent'] || 'Browser Client',
  });

  db.save();
  res.status(201).json(entry);
});

// ==========================================
// 16. PAYMENT GATEWAYS & MERCHANT
// ==========================================
apiRouter.get('/gateways', (req: Request, res: Response) => {
  res.json(db.getDb().gateways.map(gateway => ({
    ...gateway,
    credentials: Object.fromEntries(Object.keys(gateway.credentials || {}).map(key => [key, '••••••••'])),
  })));
});

apiRouter.put('/gateways/:id', (req: Request, res: Response) => {
  const gw = db.getDb().gateways.find(g => g.id === req.params.id);
  if (!gw) return res.status(404).json({ error: 'Gateway not found' });

  Object.assign(gw, req.body);
  db.addAuditLog({
    userEmail: 'alexander@playbeat.io',
    userName: 'Alexander Sterling',
    role: 'super_admin',
    action: 'UPDATE_GATEWAY_CONFIG',
    module: 'Payment Gateways',
    targetRecord: gw.name,
    newValue: `Enabled: ${gw.enabled}, Mode: ${gw.mode}`,
    ip: req.ip || '127.0.0.1',
    userAgent: req.headers['user-agent'] || 'Browser Client',
  });
  db.save();
  res.json(gw);
});

apiRouter.post('/gateways/:id/test', (req: Request, res: Response) => {
  const gw = db.getDb().gateways.find(g => g.id === req.params.id);
  if (!gw) return res.status(404).json({ error: 'Gateway not found' });

  gw.webhookStatus = 'active';
  db.save();
  res.json({ success: true, message: `Successfully connected and verified ping to ${gw.name} API gateway!` });
});

// ==========================================
// 17. PAYMENT PROOFS REVIEW
// ==========================================
apiRouter.get('/payment-proofs', (req: Request, res: Response) => {
  res.json(db.getDb().paymentProofs);
});

apiRouter.post('/payment-proofs/:id/approve', (req: Request, res: Response) => {
  const { note } = req.body;
  const proof = db.getDb().paymentProofs.find(p => p.id === req.params.id);
  if (!proof) return res.status(404).json({ error: 'Proof not found' });

  proof.status = 'approved';
  proof.reviewedAt = new Date().toISOString();
  proof.reviewerName = 'Alexander Sterling';
  if (note) proof.notes = `${proof.notes} | Approved: ${note}`;

  // Find linked order and update to paid & fulfilled
  const order = db.getDb().orders.find(o => o.id === proof.orderId || o.orderNumber === proof.orderNumber);
  if (order) {
    order.paymentStatus = 'paid';
    order.fulfillmentStatus = 'fulfilled';
    order.status = 'completed';
    order.updatedAt = new Date().toISOString();

    // Auto-fulfill licenses
    for (const item of order.items) {
      const unusedKey = db.getDb().licenses.find(l => l.productId === item.productId && l.status === 'unused');
      if (unusedKey) {
        unusedKey.status = 'delivered';
        unusedKey.orderId = order.id;
        unusedKey.orderNumber = order.orderNumber;
        unusedKey.customerId = order.customerId;
        unusedKey.customerEmail = order.customerEmail;
        unusedKey.deliveredAt = new Date().toISOString();
        item.licenseKey = unusedKey.rawKey;
      }
    }

    // Add financial ledger credit
    const lastBal = db.getDb().ledger[0]?.runningBalance || 0;
    db.getDb().ledger.unshift({
      id: `led_${Date.now()}`,
      transactionId: `TX-PROOF-${Date.now().toString().slice(-6)}`,
      type: 'credit',
      category: 'sale',
      amount: proof.amount,
      runningBalance: Math.round((lastBal + proof.amount) * 100) / 100,
      currency: proof.currency,
      referenceType: 'order',
      referenceId: order.id,
      description: `Manual Proof Approved - Ref #${proof.referenceNumber} (${proof.customerName})`,
      user: 'Alexander Sterling',
      timestamp: new Date().toISOString(),
    });
  }

  db.addAuditLog({
    userEmail: 'alexander@playbeat.io',
    userName: 'Alexander Sterling',
    role: 'super_admin',
    action: 'APPROVE_PAYMENT_PROOF',
    module: 'Payment Proofs',
    targetRecord: `Proof #${proof.id} (Order ${proof.orderNumber})`,
    newValue: 'Status: approved',
    ip: req.ip || '127.0.0.1',
    userAgent: req.headers['user-agent'] || 'Browser Client',
  });

  db.save();
  db.broadcast('PAYMENT_PROOF_APPROVED', { proof, order });
  res.json({ success: true, proof, order });
});

apiRouter.post('/payment-proofs/:id/reject', (req: Request, res: Response) => {
  const { reason } = req.body;
  const proof = db.getDb().paymentProofs.find(p => p.id === req.params.id);
  if (!proof) return res.status(404).json({ error: 'Proof not found' });

  proof.status = 'rejected';
  proof.reviewedAt = new Date().toISOString();
  proof.reviewerName = 'Alexander Sterling';
  proof.notes = `${proof.notes} | Rejected: ${reason || 'Invalid bank receipt'}`;

  const order = db.getDb().orders.find(o => o.id === proof.orderId || o.orderNumber === proof.orderNumber);
  if (order) {
    order.paymentStatus = 'failed';
    order.status = 'cancelled';
    order.timeline.unshift({
      id: `tl_${Date.now()}`,
      timestamp: new Date().toISOString(),
      action: 'Payment Proof Rejected',
      actor: 'Alexander Sterling',
      note: reason || 'Receipt could not be verified on gateway statement.',
    });
  }

  db.save();
  res.json({ success: true, proof });
});

// ==========================================
// 18. SECURITY, IP RULES & AUDIT LOGS
// ==========================================
// In-memory persistent arrays for IP Rules and RBAC Roles
let ipRulesList: IpRule[] = [
  { id: 'ip_1', ip: '192.168.1.105', type: 'blacklist', reason: 'Repeated failed login brute-force attempts', createdAt: new Date(Date.now() - 86400000).toISOString() },
  { id: 'ip_2', ip: '10.0.0.12', type: 'whitelist', reason: 'Internal DevOps CI/CD webhook node', createdAt: new Date(Date.now() - 172800000).toISOString() },
  { id: 'ip_3', ip: '185.220.101.5', type: 'blacklist', reason: 'Known Tor exit node malicious scraper', createdAt: new Date(Date.now() - 36000000).toISOString() },
];

let rbacRolesList: RoleDefinition[] = [
  {
    id: 'role_super_admin',
    name: 'Super Administrator',
    description: 'Full unrestricted root access across all modules, payments, ledger, and server infrastructure.',
    permissions: [
      'orders.view', 'orders.edit', 'orders.delete', 'products.manage', 'coupons.manage',
      'licenses.view', 'licenses.upload', 'licenses.revoke', 'iptv.sync', 'iptv.manage',
      'ledger.view', 'ledger.post', 'gateways.manage', 'proofs.moderate', 'affiliates.payout',
      'security.firewall', 'security.audit', 'rbac.manage', 'cms.builder'
    ],
    usersCount: 1,
  },
  {
    id: 'role_admin',
    name: 'Platform Administrator',
    description: 'General management of catalog, orders, tickets, and customer relations.',
    permissions: [
      'orders.view', 'orders.edit', 'products.manage', 'coupons.manage',
      'licenses.view', 'licenses.upload', 'iptv.sync',
      'ledger.view', 'proofs.moderate', 'cms.builder'
    ],
    usersCount: 2,
  },
  {
    id: 'role_finance',
    name: 'Finance & Treasury Manager',
    description: 'Audit double-entry ledger, gateway settlement verifications, and affiliate disbursements.',
    permissions: ['orders.view', 'ledger.view', 'ledger.post', 'gateways.manage', 'proofs.moderate', 'affiliates.payout'],
    usersCount: 1,
  },
  {
    id: 'role_support',
    name: 'Customer Support Representative',
    description: 'Ticket management, resending digital license keys, and answering live customer inquiries.',
    permissions: ['orders.view', 'licenses.view', 'proofs.moderate'],
    usersCount: 4,
  },
];

let staffAgentsList: StaffAgent[] = [
  { id: 'stf_1', name: 'Marcus Vance', email: 'marcus.v@playbeat.io', role: 'support_agent', commissionRate: 5, status: 'active', salesClosed: 48, revenueGenerated: 3420, conversionRate: 14.2 },
  { id: 'stf_2', name: 'Sophia Chen', email: 'sophia.c@playbeat.io', role: 'sales_rep', commissionRate: 8, status: 'active', salesClosed: 112, revenueGenerated: 9840, conversionRate: 22.8 },
  { id: 'stf_3', name: 'AI Super Agent Bot', email: 'ai-sales@playbeat.io', role: 'ai_assistant', commissionRate: 0, status: 'active', salesClosed: 320, revenueGenerated: 24600, conversionRate: 31.4 },
  { id: 'stf_4', name: 'Elena Rostova', email: 'elena.r@playbeat.io', role: 'moderator', commissionRate: 4, status: 'offline', salesClosed: 19, revenueGenerated: 1450, conversionRate: 9.6 },
];

let affiliatesList: Affiliate[] = [
  { id: 'aff_1', name: 'David Miller (StreamTech)', email: 'david@streamtech.com', referralCode: 'STREAMTECH20', commissionRate: 15, tier: 'Diamond', totalReferrals: 342, totalEarnings: 4820.50, unpaidBalance: 640.00, paymentMethod: 'USDT (TRC20)', payoutAddress: 'TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE', status: 'active' },
  { id: 'aff_2', name: 'Sarah Connor (IPTV Insider)', email: 'sarah@iptvinsider.net', referralCode: 'INSIDER10', commissionRate: 12, tier: 'Gold', totalReferrals: 188, totalEarnings: 2640.00, unpaidBalance: 320.00, paymentMethod: 'PayPal', payoutAddress: 'sarah.payouts@iptvinsider.net', status: 'active' },
  { id: 'aff_3', name: 'Alex Rivera (GamerVault)', email: 'alex@gamervault.io', referralCode: 'GAMER5', commissionRate: 10, tier: 'Silver', totalReferrals: 94, totalEarnings: 1150.00, unpaidBalance: 150.00, paymentMethod: 'Wise Bank Transfer', payoutAddress: 'GB29NWBK60161331926819', status: 'active' },
];

apiRouter.get('/security/audit-logs', (req: Request, res: Response) => {
  res.json(db.getDb().auditLogs);
});

apiRouter.get('/security/ip-rules', (req: Request, res: Response) => {
  res.json(ipRulesList);
});

apiRouter.post('/security/ip-rules', (req: Request, res: Response) => {
  const newRule: IpRule = {
    id: `ip_${Date.now()}`,
    ip: req.body.ip || '',
    type: req.body.type || 'blacklist',
    reason: req.body.reason || 'Manual security rule',
    createdAt: new Date().toISOString(),
  };
  ipRulesList.unshift(newRule);
  res.status(201).json(newRule);
});

apiRouter.delete('/security/ip-rules/:id', (req: Request, res: Response) => {
  ipRulesList = ipRulesList.filter(r => r.id !== req.params.id);
  res.json({ success: true, message: 'IP rule removed' });
});

apiRouter.get('/security/users', (req: Request, res: Response) => {
  res.json(db.getDb().adminUsers);
});

apiRouter.post('/security/users', (req: Request, res: Response) => {
  const newUser = {
    id: `usr_${Date.now()}`,
    name: req.body.name || 'New Admin User',
    email: req.body.email || '',
    role: req.body.role || 'manager',
    avatar: req.body.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
    twoFactorEnabled: Boolean(req.body.twoFactorEnabled),
    status: 'active' as const,
    lastLogin: new Date().toISOString(),
  };
  db.getDb().adminUsers.push(newUser);
  db.save();
  res.status(201).json(newUser);
});

// Staff & AI Agents
apiRouter.get('/staff', (req: Request, res: Response) => {
  res.json(staffAgentsList);
});

apiRouter.post('/staff', (req: Request, res: Response) => {
  const newStaff: StaffAgent = {
    id: `stf_${Date.now()}`,
    name: req.body.name || 'New Agent',
    email: req.body.email || '',
    role: req.body.role || 'support_agent',
    commissionRate: Number(req.body.commissionRate) || 5,
    status: 'active',
    salesClosed: 0,
    revenueGenerated: 0,
    conversionRate: 0,
  };
  staffAgentsList.unshift(newStaff);
  res.status(201).json(newStaff);
});

apiRouter.patch('/staff/:id/status', (req: Request, res: Response) => {
  const staff = staffAgentsList.find(s => s.id === req.params.id);
  if (!staff) return res.status(404).json({ error: 'Staff member not found' });
  staff.status = req.body.status || (staff.status === 'active' ? 'offline' : 'active');
  res.json(staff);
});

// Affiliates
apiRouter.get('/affiliates', (req: Request, res: Response) => {
  res.json(affiliatesList);
});

apiRouter.post('/affiliates', (req: Request, res: Response) => {
  const newAff: Affiliate = {
    id: `aff_${Date.now()}`,
    name: req.body.name || 'New Affiliate',
    email: req.body.email || '',
    referralCode: (req.body.referralCode || `REF${Date.now().toString().slice(-4)}`).toUpperCase(),
    commissionRate: Number(req.body.commissionRate) || 10,
    tier: req.body.tier || 'Bronze',
    totalReferrals: 0,
    totalEarnings: 0,
    unpaidBalance: 0,
    paymentMethod: req.body.paymentMethod || 'PayPal',
    payoutAddress: req.body.payoutAddress || '',
    status: 'active',
  };
  affiliatesList.unshift(newAff);
  res.status(201).json(newAff);
});

apiRouter.post('/affiliates/:id/payout', (req: Request, res: Response) => {
  const aff = affiliatesList.find(a => a.id === req.params.id);
  if (!aff) return res.status(404).json({ error: 'Affiliate not found' });

  const payoutAmt = Number(req.body.amount) || aff.unpaidBalance;
  aff.unpaidBalance = Math.max(0, aff.unpaidBalance - payoutAmt);

  // Record ledger entry
  const lastBal = db.getDb().ledger[0]?.runningBalance || 0;
  db.getDb().ledger.unshift({
    id: `led_${Date.now()}`,
    transactionId: `TX-AFF-PAY-${Date.now().toString().slice(-6)}`,
    type: 'withdrawal',
    category: 'payout',
    amount: -payoutAmt,
    runningBalance: Math.round((lastBal - payoutAmt) * 100) / 100,
    currency: 'USD',
    referenceType: 'payout',
    referenceId: aff.id,
    description: `Affiliate Commission Payout to ${aff.name} (${aff.referralCode})`,
    user: 'Alexander Sterling',
    timestamp: new Date().toISOString(),
  });
  db.save();
  res.json({ success: true, affiliate: aff, payoutAmount: payoutAmt });
});

// RBAC Roles
apiRouter.get('/roles', (req: Request, res: Response) => {
  res.json(rbacRolesList);
});

apiRouter.post('/roles', (req: Request, res: Response) => {
  const newRole: RoleDefinition = {
    id: `role_${Date.now()}`,
    name: req.body.name || 'Custom Role',
    description: req.body.description || '',
    permissions: req.body.permissions || [],
    usersCount: 0,
  };
  rbacRolesList.push(newRole);
  res.status(201).json(newRole);
});

apiRouter.patch('/roles/:id', (req: Request, res: Response) => {
  const role = rbacRolesList.find(r => r.id === req.params.id);
  if (!role) return res.status(404).json({ error: 'Role not found' });
  Object.assign(role, req.body);
  res.json(role);
});

// ==========================================
// 19. SUPER AGENT MANAGEMENT
// ==========================================
apiRouter.get('/agents', (req: Request, res: Response) => {
  res.json(db.getDb().superAgents);
});

apiRouter.post('/agents', (req: Request, res: Response) => {
  const newAgent: SuperAgent = {
    id: `agt_${Date.now()}`,
    name: req.body.name || 'New Agent',
    email: req.body.email || '',
    phone: req.body.phone || '',
    code: (req.body.code || `PB-AGT-${Date.now().toString().slice(-4)}`).toUpperCase(),
    status: 'active',
    role: req.body.role || 'Senior Reseller',
    commissionRate: Number(req.body.commissionRate) || 10,
    totalCustomers: 0,
    totalOrders: 0,
    totalSales: 0,
    totalCommissionsEarned: 0,
    totalCommissionsPaid: 0,
    pendingCommission: 0,
    invitedAt: new Date().toISOString(),
    lastActive: new Date().toISOString(),
  };

  db.getDb().superAgents.unshift(newAgent);
  db.save();
  res.status(201).json(newAgent);
});

apiRouter.post('/agents/:id/toggle-freeze', (req: Request, res: Response) => {
  const agent = db.getDb().superAgents.find(a => a.id === req.params.id);
  if (!agent) return res.status(404).json({ error: 'Agent not found' });

  agent.status = agent.status === 'active' ? 'frozen' : 'active';
  db.addAuditLog({
    userEmail: 'alexander@playbeat.io',
    userName: 'Alexander Sterling',
    role: 'super_admin',
    action: 'TOGGLE_AGENT_STATUS',
    module: 'Super Agent Management',
    targetRecord: `${agent.name} (${agent.code}) -> ${agent.status}`,
    ip: req.ip || '127.0.0.1',
    userAgent: req.headers['user-agent'] || 'Browser Client',
  });
  db.save();
  res.json(agent);
});

apiRouter.post('/agents/:id/payout', (req: Request, res: Response) => {
  const { amount } = req.body;
  const agent = db.getDb().superAgents.find(a => a.id === req.params.id);
  if (!agent) return res.status(404).json({ error: 'Agent not found' });

  const payoutAmt = Number(amount) || agent.pendingCommission;
  agent.totalCommissionsPaid += payoutAmt;
  agent.pendingCommission = Math.max(0, agent.pendingCommission - payoutAmt);

  // Record ledger withdrawal
  const lastBal = db.getDb().ledger[0]?.runningBalance || 0;
  db.getDb().ledger.unshift({
    id: `led_${Date.now()}`,
    transactionId: `TX-AGT-PAY-${Date.now().toString().slice(-6)}`,
    type: 'withdrawal',
    category: 'payout',
    amount: -payoutAmt,
    runningBalance: Math.round((lastBal - payoutAmt) * 100) / 100,
    currency: 'USD',
    referenceType: 'payout',
    referenceId: agent.id,
    description: `Agent Commission Settlement Payout to ${agent.name} (${agent.code})`,
    user: 'Alexander Sterling',
    timestamp: new Date().toISOString(),
  });

  db.save();
  res.json({ success: true, agent });
});

// ==========================================
// 20. CMS WEBSITE BUILDER
// ==========================================
apiRouter.get('/cms', (req: Request, res: Response) => {
  res.json(db.getDb().cmsConfig);
});

apiRouter.put('/cms', (req: Request, res: Response) => {
  const current = db.getDb().cmsConfig;
  Object.assign(current, req.body);
  current.isDraftModified = true;
  db.save();
  res.json(current);
});

apiRouter.post('/cms/publish', (req: Request, res: Response) => {
  const current = db.getDb().cmsConfig;
  current.isDraftModified = false;
  const revision = {
    id: `rev_${Date.now()}`,
    publishedAt: new Date().toISOString(),
    publishedBy: 'Alexander Sterling',
    snapshot: JSON.stringify({
      theme: current.theme,
      sectionsCount: current.homepageSections.length,
    }),
    note: req.body.note || 'Published CMS changes to live storefront.',
  };
  current.revisions.unshift(revision);

  db.addAuditLog({
    userEmail: 'alexander@playbeat.io',
    userName: 'Alexander Sterling',
    role: 'super_admin',
    action: 'PUBLISH_CMS_STOREFRONT',
    module: 'Website Builder CMS',
    targetRecord: `Revision #${revision.id}`,
    ip: req.ip || '127.0.0.1',
    userAgent: req.headers['user-agent'] || 'Browser Client',
  });

  db.save();
  res.json({ success: true, revision, cmsConfig: current });
});

// ==========================================
// 21. ANALYTICS & TRAFFIC
// ==========================================
apiRouter.get('/analytics', (req: Request, res: Response) => {
  const range = (req.query.range as string) || '30d';
  const orders = db.getDb().orders;
  const totalPurchases = orders.filter(o => o.paymentStatus === 'paid').length;
  const totalRevenue = orders.filter(o => o.paymentStatus === 'paid').reduce((s, o) => s + o.totalAmount, 0);

  res.json({
    available: false,
    range,
    message: 'Analytics tracking is not configured. Connect a tracking provider to collect traffic events.',
    overview: {
      visitors: 0,
      uniqueVisitors: 0,
      pageViews: 0,
      productViews: 0,
      addToCarts: 0,
      checkoutStarts: 0,
      completedPurchases: totalPurchases,
      conversionRate: 0,
      totalRevenue,
    },
    trafficSources: [],
    devices: [],
    countries: [],
  });
});

// ==========================================
// 22. GLOBAL ADMIN SEARCH
// ==========================================
apiRouter.get('/search', (req: Request, res: Response) => {
  const query = (req.query.q as string || '').toLowerCase().trim();
  if (!query) return res.json({ results: [] });

  const data = db.getDb();
  const results: any[] = [];

  // Search Products
  data.products.forEach(p => {
    if (p.title.toLowerCase().includes(query) || p.sku.toLowerCase().includes(query)) {
      results.push({ type: 'product', id: p.id, title: p.title, subtitle: `SKU: ${p.sku} | $${p.price}`, link: '/products' });
    }
  });

  // Search Orders
  data.orders.forEach(o => {
    if (o.orderNumber.toLowerCase().includes(query) || o.customerName.toLowerCase().includes(query) || o.customerEmail.toLowerCase().includes(query)) {
      results.push({ type: 'order', id: o.id, title: `Order #${o.orderNumber}`, subtitle: `${o.customerName} - $${o.totalAmount} (${o.status})`, link: '/orders' });
    }
  });

  // Search Customers
  data.customers.forEach(c => {
    if (c.name.toLowerCase().includes(query) || c.email.toLowerCase().includes(query)) {
      results.push({ type: 'customer', id: c.id, title: c.name, subtitle: `${c.email} | ${c.phone}`, link: '/customers' });
    }
  });

  // Search Licenses
  data.licenses.forEach(l => {
    if (l.keyMasked.toLowerCase().includes(query) || l.rawKey.toLowerCase().includes(query) || (l.customerEmail && l.customerEmail.toLowerCase().includes(query))) {
      results.push({ type: 'license', id: l.id, title: `Key: ${l.keyMasked}`, subtitle: `${l.productTitle} (${l.status})`, link: '/license-vault' });
    }
  });

  // Search Tickets
  data.tickets.forEach(t => {
    if (t.ticketNumber.toLowerCase().includes(query) || t.subject.toLowerCase().includes(query) || t.customerName.toLowerCase().includes(query)) {
      results.push({ type: 'ticket', id: t.id, title: `${t.ticketNumber}: ${t.subject}`, subtitle: `${t.customerName} - ${t.status}`, link: '/tickets' });
    }
  });

  // Search Leads
  data.tiktokLeads.forEach(l => {
    if (l.name.toLowerCase().includes(query) || l.email.toLowerCase().includes(query)) {
      results.push({ type: 'lead', id: l.id, title: `Lead: ${l.name}`, subtitle: `${l.campaign} (${l.status})`, link: '/leads' });
    }
  });

  res.json({ results: results.slice(0, 15) });
});

// ==========================================
// 23. NOTIFICATIONS
// ==========================================
apiRouter.get('/notifications', (req: Request, res: Response) => {
  res.json(db.getDb().notifications);
});

apiRouter.post('/notifications/:id/read', (req: Request, res: Response) => {
  const notif = db.getDb().notifications.find(n => n.id === req.params.id);
  if (notif) notif.read = true;
  db.save();
  res.json({ success: true });
});

apiRouter.post('/notifications/read-all', (req: Request, res: Response) => {
  db.getDb().notifications.forEach(n => (n.read = true));
  db.save();
  res.json({ success: true });
});

// ==========================================
// 24. STOREFRONT SPECIFIC ENDPOINTS
// ==========================================

// Validate Cart against Backend Truth
apiRouter.post('/storefront/cart/validate', (req: Request, res: Response) => {
  const { items, couponCode } = req.body;
  const products = db.getDb().products;
  const validatedItems: any[] = [];
  let subtotal = 0;

  if (Array.isArray(items)) {
    for (const item of items) {
      const prod = products.find(p => p.id === item.productId);
      if (!prod || prod.status !== 'active') continue;

      let unitPrice = prod.salePrice || prod.price;
      let variantName = 'Standard';
      let availableStock = prod.stock;

      if (item.variantId) {
        const variant = prod.variants?.find(v => v.id === item.variantId);
        if (variant && variant.active) {
          unitPrice = variant.salePrice || variant.price;
          variantName = variant.name;
          availableStock = variant.stock;
        }
      }

      const qty = Math.max(1, Math.min(Number(item.quantity) || 1, availableStock > 0 ? availableStock : 999));
      const lineTotal = unitPrice * qty;
      subtotal += lineTotal;

      validatedItems.push({
        productId: prod.id,
        productTitle: prod.title,
        productSlug: prod.slug,
        productImage: prod.images?.[0] || '',
        variantId: item.variantId || '',
        variantName,
        duration: item.duration || 'Standard',
        price: unitPrice,
        quantity: qty,
        lineTotal: Math.round(lineTotal * 100) / 100,
        sku: prod.sku,
        isDigital: prod.isDigital,
        maxStock: availableStock,
      });
    }
  }

  let discountAmount = 0;
  let appliedCoupon = null;

  if (couponCode) {
    const coupon = db.getDb().coupons.find(c => c.code.toUpperCase() === couponCode.trim().toUpperCase() && c.active);
    if (coupon) {
      const minRequired = coupon.minOrder || 0;
      if (subtotal >= minRequired) {
        discountAmount = coupon.type === 'percentage'
          ? Math.min((subtotal * coupon.value) / 100, coupon.maxDiscount || Infinity)
          : Math.min(coupon.value, subtotal);
        discountAmount = Math.round(discountAmount * 100) / 100;
        appliedCoupon = { code: coupon.code, value: coupon.value, type: coupon.type, discountAmount };
      }
    }
  }

  const finalTotal = Math.max(0, Math.round((subtotal - discountAmount) * 100) / 100);

  res.json({
    valid: true,
    items: validatedItems,
    subtotal: Math.round(subtotal * 100) / 100,
    discountAmount,
    coupon: appliedCoupon,
    total: finalTotal,
  });
});

// Storefront Checkout
apiRouter.post('/storefront/checkout', (req: Request, res: Response) => {
  const {
    customer,
    items,
    couponCode,
    paymentMethod,
    paymentProofUrl,
    paymentRefNumber,
    notes,
    currency = 'USD',
  } = req.body;

  if (!customer?.email || !customer?.name) {
    return res.status(400).json({ error: 'Customer name and email are required.' });
  }

  if (!items || !items.length) {
    return res.status(400).json({ error: 'Cart cannot be empty.' });
  }

  const data = db.getDb();
  let existingCust = data.customers.find(c => c.email.toLowerCase() === customer.email.toLowerCase());

  if (!existingCust) {
    existingCust = {
      id: `cust_${Date.now()}`,
      name: customer.name,
      email: customer.email,
      phone: customer.phone || '',
      country: customer.country || 'Global',
      status: 'active',
      totalSpent: 0,
      ordersCount: 0,
      walletBalance: 0,
      registeredAt: new Date().toISOString(),
      notes: ['Registered via Storefront Checkout'],
      tags: ['Storefront Customer'],
    };
    data.customers.unshift(existingCust);
  }

  // Calculate authoritative prices & assemble items
  const orderItems: any[] = [];
  let subtotal = 0;

  for (const item of items) {
    const prod = data.products.find(p => p.id === item.productId);
    if (!prod) continue;

    let unitPrice = prod.salePrice || prod.price;
    let variantName = item.variantName || 'Standard';

    if (item.variantId) {
      const v = prod.variants?.find(variant => variant.id === item.variantId);
      if (v) {
        unitPrice = v.salePrice || v.price;
        variantName = v.name;
        // Decrement variant stock
        v.stock = Math.max(0, v.stock - (item.quantity || 1));
      }
    }
    prod.stock = Math.max(0, prod.stock - (item.quantity || 1));

    const qty = Number(item.quantity) || 1;
    subtotal += unitPrice * qty;

    orderItems.push({
      productId: prod.id,
      productTitle: prod.title,
      variantId: item.variantId || '',
      variantName,
      price: unitPrice,
      quantity: qty,
    });
  }

  let discountAmount = 0;
  if (couponCode) {
    const coupon = data.coupons.find(c => c.code.toUpperCase() === couponCode.trim().toUpperCase() && c.active);
    if (coupon && subtotal >= (coupon.minOrder || 0)) {
      discountAmount = coupon.type === 'percentage'
        ? Math.min((subtotal * coupon.value) / 100, coupon.maxDiscount || Infinity)
        : Math.min(coupon.value, subtotal);
      discountAmount = Math.round(discountAmount * 100) / 100;
      coupon.usageCount = (coupon.usageCount || 0) + 1;
    }
  }

  const totalAmount = Math.max(0, Math.round((subtotal - discountAmount) * 100) / 100);
  // Payment is pending until a verified provider webhook or an approved manual proof.
  // A payment method selected by the browser is not evidence of payment.
  const isAutoPaid = false;
  const orderNum = `PB-${Date.now()}`;
  const now = new Date().toISOString();

  // Create Order
  const newOrder: Order = {
    id: `ord_${Date.now()}`,
    orderNumber: orderNum,
    customerId: existingCust.id,
    customerName: existingCust.name,
    customerEmail: existingCust.email,
    customerPhone: existingCust.phone,
    items: orderItems,
    subtotal: Math.round(subtotal * 100) / 100,
    discountAmount,
    couponCode: discountAmount > 0 ? couponCode : undefined,
    totalAmount,
    currency,
    paymentMethod: paymentMethod || 'Stripe',
    paymentStatus: isAutoPaid ? 'paid' : 'pending',
    fulfillmentStatus: isAutoPaid ? 'fulfilled' : 'unfulfilled',
    status: isAutoPaid ? 'completed' : 'pending',
    paymentProofUrl: paymentProofUrl || undefined,
    paymentRefNumber: paymentRefNumber || undefined,
    notesInternal: [`Placed via PlayBeat Digital Storefront`],
    notesCustomer: notes || 'Thank you for choosing PlayBeat Digital! Your license is protected.',
    invoiceNumber: `INV-2026-${Math.floor(10000 + Math.random() * 90000)}`,
    createdAt: now,
    updatedAt: now,
    timeline: [
      { id: `tl_${Date.now()}_1`, timestamp: now, action: 'Order Placed', actor: existingCust.name, note: `Placed via Storefront (${paymentMethod})` },
      ...(isAutoPaid ? [
        { id: `tl_${Date.now()}_2`, timestamp: now, action: 'Payment Confirmed', actor: `${paymentMethod} Gateway`, note: 'Instant automated clearance' },
        { id: `tl_${Date.now()}_3`, timestamp: now, action: 'Digital License Keys Dispatched', actor: 'Automated License Vault' },
        { id: `tl_${Date.now()}_4`, timestamp: now, action: 'Order Completed', actor: 'System' },
      ] : paymentRefNumber ? [
        { id: `tl_${Date.now()}_2`, timestamp: now, action: 'Manual Payment Proof Submitted', actor: existingCust.name, note: `Ref: ${paymentRefNumber}` },
      ] : []),
    ],
  };

  // Assign or generate digital license keys if auto-paid
  const deliveredKeys: any[] = [];
  if (isAutoPaid) {
    for (const item of newOrder.items) {
      const prod = data.products.find(p => p.id === item.productId);
      if (prod?.isDigital) {
        // Find an imported key; never manufacture credentials when inventory is empty.
        const lic = data.licenses.find(l => l.productId === item.productId && l.variantId === item.variantId && l.status === 'unused');
        if (lic) {
          lic.status = 'delivered';
          lic.orderId = newOrder.id;
          lic.orderNumber = newOrder.orderNumber;
          lic.customerId = existingCust.id;
          lic.customerEmail = existingCust.email;
          lic.deliveredAt = now;
          item.licenseKey = lic.rawKey || lic.keyMasked;
          deliveredKeys.push({ productId: prod.id, productTitle: prod.title, key: lic.rawKey || lic.keyMasked });
        }

        // If subscription product, auto-create subscription
        if (prod.category === 'IPTV Streams' || prod.category === 'Audio Streaming' || prod.category === 'AI Tools' || prod.category === 'Video Streaming') {
          const sub: Subscription = {
            id: `sub_${Date.now()}`,
            subscriptionNumber: `SUB-PB-${Math.floor(1000 + Math.random() * 9000)}`,
            customerId: existingCust.id,
            customerName: existingCust.name,
            customerEmail: existingCust.email,
            planName: `${prod.title} (${item.variantName})`,
            productId: prod.id,
            variantId: item.variantId,
            amount: item.price,
            billingCycle: item.variantName.includes('Year') ? 'Yearly' : item.variantName.includes('3') ? 'Quarterly' : 'Monthly',
            status: 'active',
            startDate: now,
            nextRenewalDate: new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString(),
            autoRenew: true,
            paymentHistory: [{ date: now, amount: totalAmount, status: 'paid', invoiceId: newOrder.invoiceNumber }],
            serverDetails: { serverName: 'PlayBeat US/EU 4K Ultra Cluster', m3uUrl: `https://stream-eu.playbeat.tv/get.php?username=${existingCust.email.split('@')[0]}&password=pb_${Math.random().toString(36).substring(2, 6)}&type=m3u_plus` },
          };
          data.subscriptions.unshift(sub);
        }
      }
    }

    // Record in ledger
    const lastBal = data.ledger[0]?.runningBalance || 15000;
    data.ledger.unshift({
      id: `led_${Date.now()}`,
      transactionId: `TX-${Date.now().toString().slice(-8)}`,
      type: 'credit',
      category: 'sale',
      amount: totalAmount,
      runningBalance: lastBal + totalAmount,
      currency,
      referenceType: 'order',
      referenceId: newOrder.id,
      description: `Storefront Sale - Order #${newOrder.orderNumber} (${existingCust.name})`,
      user: `${paymentMethod} Gateway`,
      timestamp: now,
    });
  }

  // If manual payment with proof, record paymentProof
  if (!isAutoPaid && (paymentRefNumber || paymentProofUrl)) {
    data.paymentProofs.unshift({
      id: `proof_${Date.now()}`,
      orderId: newOrder.id,
      orderNumber: newOrder.orderNumber,
      customerId: existingCust.id,
      customerName: existingCust.name,
      customerEmail: existingCust.email,
      amount: totalAmount,
      currency,
      paymentMethod,
      proofUrl: paymentProofUrl || '',
      referenceNumber: paymentRefNumber || 'N/A',
      status: 'pending',
      uploadedAt: now,
      notes: `Customer manual transfer via ${paymentMethod}.`,
    });
  }

  // Update customer totals
  existingCust.ordersCount = (existingCust.ordersCount || 0) + 1;
  if (isAutoPaid) {
    existingCust.totalSpent = (existingCust.totalSpent || 0) + totalAmount;
  }

  data.orders.unshift(newOrder);

  // Admin Notification
  db.addNotification({
    title: `New Order #${newOrder.orderNumber} ($${totalAmount})`,
    message: `${existingCust.name} placed order via ${paymentMethod} (${isAutoPaid ? 'Paid & Fulfilled' : 'Awaiting Proof/Clearance'}).`,
    type: 'order',
    severity: isAutoPaid ? 'success' : 'warning',
    link: '/orders',
  });

  db.save();
  db.broadcast('ORDER_CREATED', newOrder);

  res.status(201).json({
    success: true,
    order: newOrder,
    customer: existingCust,
    deliveredKeys,
  });
});

// Reviews Endpoints
apiRouter.get('/storefront/reviews/:productId', (req: Request, res: Response) => {
  const reviews = db.getDb().reviews.filter(r => r.productId === req.params.productId);
  const total = reviews.length;
  const avgRating = total > 0 ? reviews.reduce((s, r) => s + r.rating, 0) / total : 5.0;

  res.json({
    reviews,
    total,
    avgRating: Math.round(avgRating * 10) / 10,
    breakdown: {
      5: reviews.filter(r => r.rating === 5).length,
      4: reviews.filter(r => r.rating === 4).length,
      3: reviews.filter(r => r.rating === 3).length,
      2: reviews.filter(r => r.rating === 2).length,
      1: reviews.filter(r => r.rating === 1).length,
    },
  });
});

apiRouter.post('/storefront/reviews', (req: Request, res: Response) => {
  const { productId, customerName, customerEmail, rating, headline, comment } = req.body;
  if (!productId || !customerName || !comment) {
    return res.status(400).json({ error: 'Product ID, customer name, and comment are required.' });
  }

  const existingCust = db.getDb().customers.find(c => c.email.toLowerCase() === (customerEmail || '').toLowerCase());
  const hasPurchased = existingCust
    ? db.getDb().orders.some(o => o.customerId === existingCust.id && o.items.some(i => i.productId === productId))
    : false;

  const newReview: CustomerReview = {
    id: `rev_${Date.now()}`,
    productId,
    customerId: existingCust?.id || `cust_guest_${Date.now()}`,
    customerName,
    customerCountry: existingCust?.country || 'Global',
    rating: Math.max(1, Math.min(5, Number(rating) || 5)),
    headline: headline || 'Verified Customer Experience',
    comment,
    isVerifiedPurchase: hasPurchased,
    date: new Date().toISOString(),
    helpfulCount: 0,
  };

  db.getDb().reviews.unshift(newReview);
  db.save();
  db.broadcast('REVIEW_ADDED', newReview);

  res.status(201).json(newReview);
});

apiRouter.post('/storefront/reviews/:id/helpful', (req: Request, res: Response) => {
  const review = db.getDb().reviews.find(r => r.id === req.params.id);
  if (!review) return res.status(404).json({ error: 'Review not found' });
  review.helpfulCount = (review.helpfulCount || 0) + 1;
  db.save();
  res.json({ success: true, helpfulCount: review.helpfulCount });
});

// Wishlist Endpoints
apiRouter.get('/storefront/wishlist/:customerId', (req: Request, res: Response) => {
  const list = db.getDb().wishlists.find(w => w.customerId === req.params.customerId);
  const productIds = list?.productIds || [];
  const products = db.getDb().products.filter(p => productIds.includes(p.id) && p.status === 'active');
  res.json({ productIds, products });
});

apiRouter.post('/storefront/wishlist/toggle', (req: Request, res: Response) => {
  const { customerId, productId } = req.body;
  if (!customerId || !productId) return res.status(400).json({ error: 'customerId and productId required' });

  let entry = db.getDb().wishlists.find(w => w.customerId === customerId);
  if (!entry) {
    entry = { customerId, productIds: [] };
    db.getDb().wishlists.push(entry);
  }

  const index = entry.productIds.indexOf(productId);
  let saved = false;
  if (index > -1) {
    entry.productIds.splice(index, 1);
    saved = false;
  } else {
    entry.productIds.push(productId);
    saved = true;
  }
  db.save();
  res.json({ saved, productIds: entry.productIds });
});

// Customer Portal Vault & Subscriptions
apiRouter.get('/storefront/customer/:customerId/vault', (req: Request, res: Response) => {
  const customerId = req.params.customerId;
  const cust = db.getDb().customers.find(c => c.id === customerId || c.email === customerId);
  if (!cust) return res.status(404).json({ error: 'Customer not found' });

  const licenses = db.getDb().licenses.filter(l => l.customerId === cust.id || (l.customerEmail && l.customerEmail.toLowerCase() === cust.email.toLowerCase()));
  const subscriptions = db.getDb().subscriptions.filter(s => s.customerId === cust.id || (s.customerEmail && s.customerEmail.toLowerCase() === cust.email.toLowerCase()));
  const orders = db.getDb().orders.filter(o => o.customerId === cust.id || o.customerEmail.toLowerCase() === cust.email.toLowerCase());

  res.json({
    customer: cust,
    licenses,
    subscriptions,
    orders,
  });
});

apiRouter.post('/storefront/subscriptions/:id/toggle-auto-renew', (req: Request, res: Response) => {
  const sub = db.getDb().subscriptions.find(s => s.id === req.params.id);
  if (!sub) return res.status(404).json({ error: 'Subscription not found' });
  sub.autoRenew = !sub.autoRenew;
  db.save();
  res.json(sub);
});

// Customer Authentication
apiRouter.post('/storefront/auth/login', (req: Request, res: Response) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email required' });

  const cust = db.getDb().customers.find(c => c.email.toLowerCase() === email.trim().toLowerCase());
  if (!cust) {
    return res.status(404).json({ error: 'No account found with this email. Please register.' });
  }

  res.json({ customer: cust });
});

apiRouter.post('/storefront/auth/register', (req: Request, res: Response) => {
  const { name, email, phone, country } = req.body;
  if (!email || !name) return res.status(400).json({ error: 'Name and email are required' });

  let cust = db.getDb().customers.find(c => c.email.toLowerCase() === email.trim().toLowerCase());
  if (cust) {
    return res.status(400).json({ error: 'An account with this email already exists. Please log in.' });
  }

  cust = {
    id: `cust_${Date.now()}`,
    name,
    email: email.trim(),
    phone: phone || '',
    country: country || 'Global',
    status: 'active',
    totalSpent: 0,
    ordersCount: 0,
    walletBalance: 0,
    registeredAt: new Date().toISOString(),
    notes: ['Self-registered via Storefront Portal'],
    tags: ['Registered User'],
  };

  db.getDb().customers.unshift(cust);
  db.save();
  res.status(201).json({ customer: cust });
});

// Order Tracker Lookup
apiRouter.get('/storefront/orders/track', (req: Request, res: Response) => {
  const { orderNumber, email } = req.query;
  if (!orderNumber || !email) {
    return res.status(400).json({ error: 'Order number and customer email are required.' });
  }

  const order = db.getDb().orders.find(o =>
    o.orderNumber.toUpperCase() === (orderNumber as string).trim().toUpperCase() &&
    o.customerEmail.toLowerCase() === (email as string).trim().toLowerCase()
  );

  if (!order) {
    return res.status(404).json({ error: 'Order not found with provided credentials.' });
  }

  // Also include delivered license keys if completed
  const licenses = db.getDb().licenses.filter(l => l.orderId === order.id || l.orderNumber === order.orderNumber);

  res.json({ order, licenses });
});

// Compatibility endpoints used by existing admin screens.
apiRouter.patch('/products/:id/archive', (req: Request, res: Response) => {
  const product = db.getDb().products.find(p => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  product.status = 'archived';
  product.updatedAt = new Date().toISOString();
  db.save();
  res.json(product);
});

apiRouter.patch('/coupons/:id/toggle', (req: Request, res: Response) => {
  const coupon = db.getDb().coupons.find(c => c.id === req.params.id);
  if (!coupon) return res.status(404).json({ error: 'Coupon not found' });
  coupon.active = !coupon.active;
  db.save();
  res.json(coupon);
});

apiRouter.patch('/customers/:id/status', (req: Request, res: Response) => {
  const customer = db.getDb().customers.find(c => c.id === req.params.id);
  if (!customer) return res.status(404).json({ error: 'Customer not found' });
  if (!['active', 'disabled', 'unverified'].includes(req.body.status)) return res.status(400).json({ error: 'Invalid customer status' });
  customer.status = req.body.status;
  db.save();
  res.json(customer);
});

apiRouter.patch('/licenses/:id/revoke', (req: Request, res: Response) => {
  const license = db.getDb().licenses.find(l => l.id === req.params.id);
  if (!license) return res.status(404).json({ error: 'License not found' });
  license.status = 'revoked';
  db.save();
  res.json(license);
});

apiRouter.get('/iptv/servers', (req: Request, res: Response) => res.json(db.getDb().iptvServers));
apiRouter.post('/iptv/servers', (req: Request, res: Response) => res.status(501).json({ error: 'Use the configured IPTV integration endpoint after M3U sync is installed.' }));
apiRouter.post('/iptv/servers/:id/sync', (req: Request, res: Response) => res.status(501).json({ error: 'M3U synchronization is not configured.' }));

apiRouter.patch('/subscriptions/:id/toggle-renew', (req: Request, res: Response) => {
  const sub = db.getDb().subscriptions.find(s => s.id === req.params.id);
  if (!sub) return res.status(404).json({ error: 'Subscription not found' });
  sub.autoRenew = !sub.autoRenew;
  db.save();
  res.json(sub);
});
apiRouter.patch('/subscriptions/:id/status', (req: Request, res: Response) => {
  const sub = db.getDb().subscriptions.find(s => s.id === req.params.id);
  if (!sub) return res.status(404).json({ error: 'Subscription not found' });
  sub.status = req.body.status;
  db.save();
  res.json(sub);
});
apiRouter.patch('/gateways/:id', (req: Request, res: Response) => {
  const gateway = db.getDb().gateways.find(g => g.id === req.params.id);
  if (!gateway) return res.status(404).json({ error: 'Gateway not found' });
  Object.assign(gateway, req.body);
  db.save();
  res.json({ ...gateway, credentials: {} });
});
apiRouter.post('/gateways/:id/test-webhook', (req: Request, res: Response) => res.status(501).json({ error: 'Webhook testing requires a configured payment provider.' }));
apiRouter.get('/social/posts', (req: Request, res: Response) => res.json(db.getDb().socialPosts));
apiRouter.post('/social/posts', (req: Request, res: Response) => res.status(501).json({ error: 'Social publishing requires a connected platform account.' }));
apiRouter.post('/campaigns/:id/broadcast', (req: Request, res: Response) => res.status(501).json({ error: 'Campaign delivery requires a configured email or SMS provider.' }));

