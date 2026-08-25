import React, { useState, useEffect, useRef } from 'react';
import {
  Package,
  Plus,
  Search,
  Edit2,
  Trash2,
  Copy,
  Archive,
  RotateCcw,
  CheckCircle2,
  X,
  Layers,
  Sparkles,
  Tag,
  DollarSign,
  Image as ImageIcon,
  Upload,
  Download,
  FileSpreadsheet,
  AlertCircle,
  Check,
  FileText,
  RefreshCw,
} from 'lucide-react';
import { Product, ProductVariant } from '../../types.ts';
import { apiFetch } from '../../lib/api.ts';

export const CatalogProductsView: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // CSV Import State
  const [showCsvModal, setShowCsvModal] = useState(false);
  const [csvRawText, setCsvRawText] = useState('');
  const [parsedCsvItems, setParsedCsvItems] = useState<Partial<Product>[]>([]);
  const [csvParseError, setCsvParseError] = useState<string | null>(null);
  const [updateExistingProducts, setUpdateExistingProducts] = useState(true);
  const [defaultImportStatus, setDefaultImportStatus] = useState<'active' | 'draft'>('active');
  const [isImporting, setIsImporting] = useState(false);
  const [importResult, setImportResult] = useState<{ created: number; updated: number; total: number } | null>(null);
  const csvFileInputRef = useRef<HTMLInputElement>(null);

  const initialProductState: Product = {
    id: '',
    title: '',
    slug: '',
    description: '',
    category: 'IPTV Subscriptions',
    brand: 'PlayBeat',
    sku: 'PB-PROD-001',
    price: 19.99,
    costPrice: 5.0,
    stock: 100,
    availability: 'in_stock',
    status: 'active',
    tags: ['4K', 'Premium'],
    seoTitle: '',
    seoDescription: '',
    images: ['https://images.unsplash.com/photo-1593784991095-a205069470b6?w=600&auto=format&fit=crop&q=80'],
    variants: [
      {
        id: 'var_1m',
        name: '1 Month Access',
        duration: '1 Month',
        price: 14.99,
        costPrice: 4.0,
        sku: 'PB-1M',
        stock: 500,
        active: true,
      },
      {
        id: 'var_1y',
        name: '1 Year Access Pass',
        duration: '1 Year',
        price: 89.99,
        costPrice: 20.0,
        sku: 'PB-1Y',
        stock: 500,
        active: true,
      },
    ],
    customFields: [],
    isDigital: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const [formData, setFormData] = useState<Product>(initialProductState);
  const [newTag, setNewTag] = useState('');
  const [newImageUrl, setNewImageUrl] = useState('');

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (categoryFilter !== 'all') params.append('category', categoryFilter);
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (searchQuery.trim()) params.append('search', searchQuery.trim());

      const data = await apiFetch<Product[]>(`/api/products?${params.toString()}`);
      setProducts(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [categoryFilter, statusFilter, searchQuery]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleOpenCreate = () => {
    setFormData({ ...initialProductState, id: `prod_${Date.now()}` });
    setEditingProduct(null);
    setShowModal(true);
  };

  const handleOpenEdit = (p: Product) => {
    setFormData(JSON.parse(JSON.stringify(p)));
    setEditingProduct(p);
    setShowModal(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await apiFetch(`/api/products/${formData.id}`, {
          method: 'PUT',
          body: JSON.stringify(formData),
        });
        showToast('Product updated successfully');
      } else {
        await apiFetch('/api/products', {
          method: 'POST',
          body: JSON.stringify(formData),
        });
        showToast('Product created successfully');
      }
      setShowModal(false);
      fetchProducts();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDuplicate = async (p: Product) => {
    try {
      await apiFetch(`/api/products/${p.id}/duplicate`, { method: 'POST' });
      showToast(`Duplicated product "${p.title}"`);
      fetchProducts();
    } catch (e) {
      console.error(e);
    }
  };

  const handleArchive = async (p: Product) => {
    try {
      await apiFetch(`/api/products/${p.id}/archive`, { method: 'PATCH' });
      showToast(`Product ${p.status === 'archived' ? 'restored' : 'archived'}`);
      fetchProducts();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async (p: Product) => {
    if (!window.confirm(`Are you sure you want to permanently delete "${p.title}"?`)) return;
    try {
      await apiFetch(`/api/products/${p.id}`, { method: 'DELETE' });
      showToast('Product permanently deleted');
      fetchProducts();
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddVariant = () => {
    const newVar: ProductVariant = {
      id: `var_${Date.now()}`,
      name: 'New Duration Variant',
      duration: '3 Months',
      price: 39.99,
      costPrice: 10.0,
      sku: `PB-VAR-${Date.now().toString().slice(-4)}`,
      stock: 100,
      active: true,
    };
    setFormData({ ...formData, variants: [...formData.variants, newVar] });
  };

  const handleRemoveVariant = (id: string) => {
    setFormData({ ...formData, variants: formData.variants.filter(v => v.id !== id) });
  };

  // CSV Helper Functions
  const parseCsvText = (text: string): Partial<Product>[] => {
    const lines = text.split(/\r?\n/).filter(line => line.trim().length > 0);
    if (lines.length === 0) return [];

    const parseLine = (line: string): string[] => {
      const values: string[] = [];
      let current = '';
      let inQuotes = false;
      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"' || char === "'") {
          inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
          values.push(current.trim());
          current = '';
        } else {
          current += char;
        }
      }
      values.push(current.trim());
      return values;
    };

    const headers = parseLine(lines[0]).map(h => h.toLowerCase().replace(/[^a-z0-9]/g, ''));
    const items: Partial<Product>[] = [];

    for (let i = 1; i < lines.length; i++) {
      const rawValues = parseLine(lines[i]);
      if (rawValues.length === 0 || (rawValues.length === 1 && !rawValues[0])) continue;

      const row: Record<string, string> = {};
      headers.forEach((h, idx) => {
        row[h] = rawValues[idx] || '';
      });

      const title = row['title'] || row['productname'] || row['name'] || '';
      if (!title) continue;

      const sku = row['sku'] || row['code'] || `PB-${Date.now().toString().slice(-4)}-${i}`;
      const price = parseFloat(row['price'] || row['regularprice'] || '0') || 19.99;
      const salePrice = row['saleprice'] && !isNaN(parseFloat(row['saleprice'])) ? parseFloat(row['saleprice']) : undefined;
      const costPrice = parseFloat(row['costprice'] || row['cost'] || '0') || 5.0;
      const stock = parseInt(row['stock'] || row['quantity'] || '100', 10) || 100;
      const category = row['category'] || row['type'] || 'IPTV Subscriptions';
      const brand = row['brand'] || 'PlayBeat';
      const description = row['description'] || row['desc'] || 'High-performance digital pass with instant delivery.';
      const status = (['active', 'draft', 'archived'].includes(row['status']?.toLowerCase()) ? row['status'].toLowerCase() : defaultImportStatus) as any;
      const isDigital = row['isdigital'] ? row['isdigital'].toLowerCase() !== 'false' && row['isdigital'] !== '0' : true;
      const imageUrl = row['imageurl'] || row['image'] || row['images'] || 'https://images.unsplash.com/photo-1593784991095-a205069470b6?w=600&auto=format&fit=crop&q=80';
      const tagsRaw = row['tags'] || row['tag'] || '';
      const tags = tagsRaw ? tagsRaw.split(';').map(t => t.trim()).filter(Boolean) : ['CSV Imported', 'Instant Delivery'];

      items.push({
        title,
        sku,
        category,
        brand,
        price,
        salePrice,
        costPrice,
        stock,
        status,
        description,
        isDigital,
        images: [imageUrl],
        tags,
      });
    }

    return items;
  };

  const handleCsvTextChange = (text: string) => {
    setCsvRawText(text);
    setCsvParseError(null);
    setImportResult(null);
    try {
      const items = parseCsvText(text);
      setParsedCsvItems(items);
      if (items.length === 0 && text.trim().length > 10) {
        setCsvParseError('No valid product rows identified. Please verify header row has "title" or "productName".');
      }
    } catch (err: any) {
      setCsvParseError(`CSV Parsing error: ${err.message}`);
    }
  };

  const handleCsvFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        handleCsvTextChange(content);
      }
    };
    reader.readAsText(file);
  };

  const handleDownloadSampleCsv = () => {
    const sampleCsv = `title,sku,category,price,salePrice,costPrice,stock,status,isDigital,description,imageUrl,tags
"4K Live Sports & Cinema 12M Pass",PB-IPTV-12M,"IPTV Subscriptions",89.99,74.99,25.00,500,active,true,"Stream 18,000+ live 4K channels with zero lag and instant key delivery.","https://images.unsplash.com/photo-1593784991095-a205069470b6?w=600",4K;Sports;Live;IPTV
"Studio Master FLAC 24-Bit Stream",PB-FLAC-PRO,"Music Streaming",19.99,,5.00,300,active,true,"Lossless master audio stream with uncompressed 192kHz dynamic range.","https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600",FLAC;Lossless;Studio
"4K Laser Cinema Projector X9",PB-PROJ-4K,"Smart Projectors",499.00,429.00,280.00,45,active,false,"Ultra-bright 3500 ANSI lumen projector with Android TV and HDR10 support.","https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=600",Hardware;Laser;4K;Projector
"Claude 3.7 & GPT-4o VIP Dev Pass",PB-AI-DEV,"AI Tools",29.99,24.99,8.00,200,active,true,"Direct API workspace access with 10M token monthly quota and zero rate limits.","https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600",AI;Developer;Claude;API`;

    const blob = new Blob([sampleCsv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'playbeat_sample_products_template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportCatalogCsv = () => {
    if (products.length === 0) {
      alert('No products available to export.');
      return;
    }
    const headers = ['title', 'sku', 'category', 'brand', 'price', 'salePrice', 'costPrice', 'stock', 'status', 'isDigital', 'description', 'imageUrl', 'tags'];
    const rows = products.map(p => [
      `"${p.title.replace(/"/g, '""')}"`,
      `"${p.sku || ''}"`,
      `"${p.category || ''}"`,
      `"${p.brand || 'PlayBeat'}"`,
      p.price,
      p.salePrice || '',
      p.costPrice || '',
      p.stock,
      p.status,
      p.isDigital ? 'true' : 'false',
      `"${(p.description || '').replace(/"/g, '""')}"`,
      `"${p.images?.[0] || ''}"`,
      `"${(p.tags || []).join(';')}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `playbeat_catalog_export_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Catalog exported to CSV successfully!');
  };

  const handleExecuteCsvImport = async () => {
    if (parsedCsvItems.length === 0) {
      alert('No valid product rows to import.');
      return;
    }
    setIsImporting(true);
    setCsvParseError(null);
    try {
      const response = await apiFetch<{
        success: boolean;
        total: number;
        created: number;
        updated: number;
        products: Product[];
      }>('/api/products/bulk-import', {
        method: 'POST',
        body: JSON.stringify({
          items: parsedCsvItems,
          updateExisting: updateExistingProducts,
          defaultStatus: defaultImportStatus,
        }),
      });

      if (response.success) {
        setImportResult({
          created: response.created,
          updated: response.updated,
          total: response.total,
        });
        showToast(`Successfully imported ${response.total} products (${response.created} new, ${response.updated} updated)!`);
        await fetchProducts();
      }
    } catch (err: any) {
      setCsvParseError(`Failed to complete bulk import: ${err.message}`);
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-2xl animate-fade-in">
          <CheckCircle2 className="h-4 w-4" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Catalog Products & Inventory Manager</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Manage IPTV streaming plans, digital audio passes, laser projectors, and bulk CSV uploads for the live storefront.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Export Catalog CSV */}
          <button
            onClick={handleExportCatalogCsv}
            className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 transition-colors"
            title="Export all products to CSV"
          >
            <Download className="h-3.5 w-3.5 text-emerald-400" />
            <span>Export CSV</span>
          </button>

          {/* Import CSV Button */}
          <button
            onClick={() => {
              setShowCsvModal(true);
              setImportResult(null);
            }}
            className="flex items-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-950/60 px-3 py-1.5 text-xs font-bold text-indigo-200 hover:bg-indigo-900/80 transition-colors shadow-sm shadow-indigo-500/20"
          >
            <Upload className="h-3.5 w-3.5 text-cyan-400" />
            <span>Import CSV</span>
          </button>

          {/* Add Product Button */}
          <button
            onClick={handleOpenCreate}
            className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-indigo-500 transition-colors shadow-md shadow-indigo-600/20"
          >
            <Plus className="h-4 w-4" />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search catalog products..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-slate-800 bg-slate-950 py-1.5 pl-8 pr-3 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-300 focus:border-indigo-500"
          >
            <option value="all">All Categories</option>
            <option value="IPTV Subscriptions">IPTV Subscriptions</option>
            <option value="Music Streaming">Music Streaming</option>
            <option value="Sports Passes">Sports Passes</option>
          </select>

          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-300 focus:border-indigo-500"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="archived">Archived</option>
            <option value="draft">Draft</option>
          </select>
        </div>
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {products.map(prod => (
          <div
            key={prod.id}
            className={`flex flex-col justify-between rounded-xl border bg-slate-900/90 p-4 shadow-sm transition-all ${
              prod.status === 'archived' ? 'border-slate-800/40 opacity-60' : 'border-slate-800 hover:border-slate-700'
            }`}
          >
            <div className="space-y-3">
              <div className="relative h-40 w-full overflow-hidden rounded-lg bg-slate-950 border border-slate-800/80">
                <img
                  src={prod.images[0] || 'https://images.unsplash.com/photo-1593784991095-a205069470b6?w=600&auto=format&fit=crop&q=80'}
                  alt={prod.title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute top-2 left-2 flex gap-1">
                  <span className="rounded bg-black/70 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-xs">
                    {prod.category}
                  </span>
                  <span
                    className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase backdrop-blur-xs ${
                      prod.status === 'active'
                        ? 'bg-emerald-500/80 text-white'
                        : prod.status === 'archived'
                        ? 'bg-slate-700 text-slate-300'
                        : 'bg-amber-500/80 text-white'
                    }`}
                  >
                    {prod.status}
                  </span>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold text-white line-clamp-1">{prod.title}</h3>
                <p className="text-xs text-slate-400 line-clamp-2 mt-1">{prod.description}</p>
              </div>

              {/* Variants Pill List */}
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Configured Variants ({prod.variants.length})
                </span>
                <div className="flex flex-wrap gap-1">
                  {prod.variants.map(v => (
                    <span
                      key={v.id}
                      className="rounded bg-slate-950 px-2 py-0.5 text-[10px] font-medium text-slate-300 border border-slate-800"
                    >
                      {v.duration} (${v.price})
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-xs">
                <div>
                  <span className="text-slate-400">Stock:</span>{' '}
                  <span className="font-bold text-white font-mono">{prod.stock} units</span>
                </div>
                <div>
                  <span className="text-slate-400">From:</span>{' '}
                  <span className="font-bold text-emerald-400 font-mono text-sm">${prod.price.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Actions Bar */}
            <div className="flex items-center justify-end gap-1.5 pt-4 mt-2 border-t border-slate-800/80">
              <button
                onClick={() => handleDuplicate(prod)}
                className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-slate-800"
                title="Duplicate Product"
              >
                <Copy className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => handleArchive(prod)}
                className="p-1.5 text-slate-400 hover:text-amber-300 rounded hover:bg-slate-800"
                title={prod.status === 'archived' ? 'Restore Product' : 'Archive Product'}
              >
                {prod.status === 'archived' ? <RotateCcw className="h-3.5 w-3.5" /> : <Archive className="h-3.5 w-3.5" />}
              </button>
              <button
                onClick={() => handleDelete(prod)}
                className="p-1.5 text-slate-400 hover:text-rose-400 rounded hover:bg-slate-800"
                title="Delete Product"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => handleOpenEdit(prod)}
                className="flex items-center gap-1 rounded bg-indigo-600 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-500"
              >
                <Edit2 className="h-3 w-3" />
                <span>Edit</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Create / Edit Product Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveProduct}
            className="w-full max-w-3xl rounded-2xl border border-slate-700 bg-slate-900 p-6 space-y-6 shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white">
                {editingProduct ? `Edit Product: ${editingProduct.title}` : 'Create New Catalog Product'}
              </h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-300 mb-1">Product Title</label>
                <input
                  required
                  type="text"
                  value={formData.title}
                  onChange={e => setFormData({ ...formData, title: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Category</label>
                <select
                  value={formData.category}
                  onChange={e => setFormData({ ...formData, category: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                >
                  <option value="IPTV Subscriptions">IPTV Subscriptions</option>
                  <option value="Music Streaming">Music Streaming</option>
                  <option value="Sports Passes">Sports Passes</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">SKU</label>
                <input
                  type="text"
                  value={formData.sku}
                  onChange={e => setFormData({ ...formData, sku: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white font-mono"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-300 mb-1">Product Description</label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Base Price ($)</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.price}
                  onChange={e => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Inventory Stock</label>
                <input
                  type="number"
                  value={formData.stock}
                  onChange={e => setFormData({ ...formData, stock: parseInt(e.target.value) || 0 })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white font-mono"
                />
              </div>
            </div>

            {/* Variants Manager */}
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white uppercase tracking-wider">
                  Subscription Duration Variants
                </span>
                <button
                  type="button"
                  onClick={handleAddVariant}
                  className="rounded bg-indigo-600/30 px-2 py-1 text-[11px] font-semibold text-indigo-300 hover:bg-indigo-600/50"
                >
                  + Add Duration
                </button>
              </div>

              <div className="space-y-2">
                {formData.variants.map((v, i) => (
                  <div
                    key={v.id}
                    className="grid grid-cols-1 sm:grid-cols-5 gap-2 rounded-lg bg-slate-900 p-2.5 text-xs items-center"
                  >
                    <input
                      type="text"
                      value={v.name}
                      onChange={e => {
                        v.name = e.target.value;
                        setFormData({ ...formData });
                      }}
                      className="rounded border border-slate-700 bg-slate-950 px-2 py-1 text-white sm:col-span-2"
                      placeholder="Variant Name"
                    />

                    <select
                      value={v.duration}
                      onChange={e => {
                        v.duration = e.target.value as any;
                        setFormData({ ...formData });
                      }}
                      className="rounded border border-slate-700 bg-slate-950 px-2 py-1 text-white"
                    >
                      <option value="1 Month">1 Month</option>
                      <option value="3 Months">3 Months</option>
                      <option value="6 Months">6 Months</option>
                      <option value="1 Year">1 Year</option>
                      <option value="Custom Duration">Custom</option>
                    </select>

                    <input
                      type="number"
                      step="0.01"
                      value={v.price}
                      onChange={e => {
                        v.price = parseFloat(e.target.value) || 0;
                        setFormData({ ...formData });
                      }}
                      className="rounded border border-slate-700 bg-slate-950 px-2 py-1 text-white font-mono"
                      placeholder="Price"
                    />

                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleRemoveVariant(v.id)}
                        className="text-rose-400 hover:text-rose-300 p-1"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Images Manager */}
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3">
              <span className="text-xs font-bold text-white uppercase tracking-wider">Product Gallery Images</span>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Paste Image URL..."
                  value={newImageUrl}
                  onChange={e => setNewImageUrl(e.target.value)}
                  className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (newImageUrl.trim()) {
                      setFormData({ ...formData, images: [...formData.images, newImageUrl.trim()] });
                      setNewImageUrl('');
                    }
                  }}
                  className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white"
                >
                  Add Image
                </button>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                {formData.images.map((img, i) => (
                  <div key={i} className="relative h-16 w-20 rounded-lg overflow-hidden border border-slate-700 group">
                    <img src={img} alt="Product" className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() =>
                        setFormData({ ...formData, images: formData.images.filter((_, idx) => idx !== i) })
                      }
                      className="absolute top-1 right-1 rounded-full bg-rose-600 p-0.5 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-indigo-600 px-5 py-2 text-xs font-bold text-white hover:bg-indigo-500"
              >
                Save Product
              </button>
            </div>
          </form>
        </div>
      )}

      {/* CSV BULK IMPORT MODAL */}
      {showCsvModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-6 shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-400">
                  <FileSpreadsheet className="w-5 h-5 text-cyan-400" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Bulk Import Products via CSV</h3>
                  <p className="text-xs text-slate-400">
                    Upload a spreadsheet or paste raw CSV data to import multiple items into the PlayBeat catalog.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadSampleCsv}
                  className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 transition-colors"
                >
                  <Download className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Download Sample CSV</span>
                </button>

                <button
                  onClick={() => setShowCsvModal(false)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Success Summary Banner */}
            {importResult && (
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/40 p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-white">
                      Bulk Import Completed Successfully!
                    </p>
                    <p className="text-xs text-emerald-300">
                      Processed {importResult.total} products: <span className="font-bold">{importResult.created} created</span>, <span className="font-bold">{importResult.updated} updated</span>.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowCsvModal(false)}
                  className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500"
                >
                  Done
                </button>
              </div>
            )}

            {/* Error Banner */}
            {csvParseError && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-950/40 p-4 flex items-center gap-3 text-rose-300 text-xs">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{csvParseError}</span>
              </div>
            )}

            {/* Import Methods Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Method A: File Upload Dropzone */}
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5 text-cyan-400" />
                    Option 1: Upload CSV File
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">.csv, .txt</span>
                </div>

                <input
                  type="file"
                  ref={csvFileInputRef}
                  onChange={handleCsvFileUpload}
                  accept=".csv,text/csv,text/plain"
                  className="hidden"
                />

                <div
                  onClick={() => csvFileInputRef.current?.click()}
                  className="border-2 border-dashed border-slate-700 hover:border-cyan-400 rounded-xl p-6 text-center cursor-pointer transition-colors bg-slate-900/40 hover:bg-cyan-950/20 group"
                >
                  <div className="w-10 h-10 rounded-full bg-slate-800 group-hover:bg-cyan-900/50 flex items-center justify-center mx-auto mb-2 transition-colors">
                    <Upload className="w-5 h-5 text-slate-400 group-hover:text-cyan-300" />
                  </div>
                  <p className="text-xs font-semibold text-slate-200 group-hover:text-cyan-200">
                    Click to select or drag & drop CSV file
                  </p>
                  <p className="text-[10px] text-slate-400 mt-1">
                    Standard comma-delimited columns supported
                  </p>
                </div>
              </div>

              {/* Method B: Raw CSV Paste Editor */}
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-indigo-400" />
                    Option 2: Paste Raw CSV Text
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">
                    {parsedCsvItems.length} valid rows found
                  </span>
                </div>

                <textarea
                  rows={5}
                  value={csvRawText}
                  onChange={e => handleCsvTextChange(e.target.value)}
                  placeholder={`title,sku,category,price,stock,status\n"IPTV 1 Month",PB-IPTV-1M,"IPTV Subscriptions",14.99,100,active\n"FLAC 1 Year",PB-FLAC-1Y,"Music Streaming",89.99,50,active`}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 p-2.5 text-xs text-white font-mono placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            {/* Import Options & Preferences */}
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="update-existing-check"
                  checked={updateExistingProducts}
                  onChange={e => setUpdateExistingProducts(e.target.checked)}
                  className="rounded border-slate-700 bg-slate-900 text-indigo-600 focus:ring-0 cursor-pointer"
                />
                <label htmlFor="update-existing-check" className="text-xs text-slate-300 font-medium cursor-pointer">
                  Update existing products if SKU or Title matches
                </label>
              </div>

              <div className="flex items-center gap-2">
                <label className="text-xs text-slate-400">Default Status for New Items:</label>
                <select
                  value={defaultImportStatus}
                  onChange={e => setDefaultImportStatus(e.target.value as any)}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-white"
                >
                  <option value="active">Active (Immediately Live)</option>
                  <option value="draft">Draft (Hidden in Catalog)</option>
                </select>
              </div>
            </div>

            {/* Parsed Rows Preview Table */}
            {parsedCsvItems.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    Previewing {parsedCsvItems.length} Products to Import
                  </span>
                  <button
                    onClick={() => {
                      setCsvRawText('');
                      setParsedCsvItems([]);
                      setCsvParseError(null);
                    }}
                    className="text-[11px] text-slate-400 hover:text-rose-400"
                  >
                    Clear All
                  </button>
                </div>

                <div className="max-h-60 overflow-x-auto overflow-y-auto rounded-xl border border-slate-800 bg-slate-950">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-900 text-slate-400 font-semibold border-b border-slate-800 sticky top-0">
                      <tr>
                        <th className="p-2.5">#</th>
                        <th className="p-2.5">SKU</th>
                        <th className="p-2.5">Product Title</th>
                        <th className="p-2.5">Category</th>
                        <th className="p-2.5">Price</th>
                        <th className="p-2.5">Cost</th>
                        <th className="p-2.5">Stock</th>
                        <th className="p-2.5">Type</th>
                        <th className="p-2.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-850 text-slate-200">
                      {parsedCsvItems.map((item, idx) => (
                        <tr key={idx} className="hover:bg-slate-900/60">
                          <td className="p-2.5 text-slate-500 font-mono text-[11px]">{idx + 1}</td>
                          <td className="p-2.5 font-mono text-cyan-400 text-[11px]">{item.sku || 'AUTO-GEN'}</td>
                          <td className="p-2.5 font-semibold text-white max-w-[180px] truncate">{item.title}</td>
                          <td className="p-2.5 text-slate-400">{item.category}</td>
                          <td className="p-2.5 font-mono font-semibold text-emerald-400">${Number(item.price || 0).toFixed(2)}</td>
                          <td className="p-2.5 font-mono text-slate-400 text-[11px]">${Number(item.costPrice || 0).toFixed(2)}</td>
                          <td className="p-2.5 font-mono">{item.stock ?? 100}</td>
                          <td className="p-2.5">
                            <span className="rounded bg-indigo-950 px-2 py-0.5 text-[10px] font-bold text-indigo-300 border border-indigo-800/40">
                              {item.isDigital ? 'Digital Key' : 'Physical Hardware'}
                            </span>
                          </td>
                          <td className="p-2.5">
                            <span className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                              item.status === 'active' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
                            }`}>
                              {item.status || defaultImportStatus}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Modal Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-800">
              <span className="text-xs text-slate-500">
                Products will appear in the Catalog and live Storefront immediately upon import.
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowCsvModal(false)}
                  className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-700"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleExecuteCsvImport}
                  disabled={isImporting || parsedCsvItems.length === 0}
                  className={`flex items-center gap-2 rounded-lg px-5 py-2 text-xs font-bold text-white shadow-lg transition-all ${
                    isImporting || parsedCsvItems.length === 0
                      ? 'bg-slate-700 opacity-50 cursor-not-allowed'
                      : 'bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 shadow-indigo-600/30'
                  }`}
                >
                  {isImporting ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Importing Products...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4" />
                      <span>Import {parsedCsvItems.length} Products to Storefront</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
