import React, { useState, useEffect, useRef } from 'react';
import {
  Palette,
  Eye,
  Save,
  Upload,
  Plus,
  Trash2,
  MoveUp,
  MoveDown,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  Globe,
  Sliders,
  Type,
  Layout,
  Layers,
  Image as ImageIcon,
  Check,
  Clock,
  History,
  Link as LinkIcon,
  Shield,
  Zap,
} from 'lucide-react';
import { CMSConfig, CMSSection, CMSBranding } from '../../types.ts';
import { apiFetch } from '../../lib/api.ts';
import { PlayBeatBrandLogo } from '../common/PlayBeatBrandLogo.tsx';

export const CMSBuilderView: React.FC = () => {
  const [config, setConfig] = useState<CMSConfig | null>(null);
  const [activeTab, setActiveTab] = useState<'branding' | 'sections' | 'theme' | 'navigation' | 'announcement' | 'revisions'>('branding');
  const [previewMode, setPreviewMode] = useState(false);
  const [selectedSectionId, setSelectedSectionId] = useState<string>('sec_hero');
  const [isSaving, setIsSaving] = useState(false);
  const [publishNote, setPublishNote] = useState('');
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const defaultBranding: CMSBranding = {
    logoUrl: '',
    logoHeight: 38,
    logoType: 'preset_chrome',
    storeName: 'PLAYBEAT',
    storeDomain: 'https://playbeat.digital',
    tagline: 'Next-Gen Digital Commerce & Ultra-HD Entertainment Ecosystem',
    faviconUrl: '',
    badgeText: '⚡ OFFICIAL STORE',
  };

  const fetchCMS = async () => {
    try {
      const data = await apiFetch<CMSConfig>('/api/cms');
      setConfig(data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchCMS();
  }, []);

  const showToast = (msg: string) => {
    setSuccessToast(msg);
    setTimeout(() => setSuccessToast(null), 3000);
  };

  const handleSaveDraft = async () => {
    if (!config) return;
    setIsSaving(true);
    try {
      await apiFetch('/api/cms', {
        method: 'PUT',
        body: JSON.stringify(config),
      });
      showToast('Draft layout and styling changes saved successfully.');
      fetchCMS();
    } catch (e) {
      console.error(e);
    } finally {
      setIsSaving(false);
    }
  };

  const handlePublish = async () => {
    if (!config) return;
    setIsSaving(true);
    try {
      await apiFetch('/api/cms/publish', {
        method: 'POST',
        body: JSON.stringify({ note: publishNote || 'Updated live storefront CMS' }),
      });
      setShowPublishModal(false);
      setPublishNote('');
      showToast('Published changes to live storefront successfully!');
      fetchCMS();
    } catch (e) {
      console.error(e);
    } finally {
      setIsSaving(false);
    }
  };

  const handleReorderSection = (index: number, direction: 'up' | 'down') => {
    if (!config) return;
    const newSections = [...config.homepageSections];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newSections.length) return;

    const temp = newSections[index];
    newSections[index] = newSections[targetIndex];
    newSections[targetIndex] = temp;

    // re-index order
    newSections.forEach((s, idx) => (s.order = idx + 1));
    setConfig({ ...config, homepageSections: newSections });
  };

  const handleToggleSectionVisible = (id: string) => {
    if (!config) return;
    const newSections = config.homepageSections.map(s => (s.id === id ? { ...s, visible: !s.visible } : s));
    setConfig({ ...config, homepageSections: newSections });
  };

  const handleDeleteSection = (id: string) => {
    if (!config) return;
    const newSections = config.homepageSections.filter(s => s.id !== id);
    setConfig({ ...config, homepageSections: newSections });
  };

  const handleAddSection = (type: CMSSection['type']) => {
    if (!config) return;
    const newSec: CMSSection = {
      id: `sec_${Date.now()}`,
      type,
      title: `New ${type.replace('_', ' ').toUpperCase()} Section`,
      order: config.homepageSections.length + 1,
      visible: true,
      content: {
        heading: 'New Custom Content Heading',
        subheading: 'Customize this visual section seamlessly in the PlayBeat CMS editor.',
      },
    };
    setConfig({ ...config, homepageSections: [...config.homepageSections, newSec] });
    setSelectedSectionId(newSec.id);
  };

  const handleLogoFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert('File size exceeds 5MB limit. Please upload a smaller logo image.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (dataUrl && config) {
        const currentBranding = config.branding || defaultBranding;
        setConfig({
          ...config,
          branding: {
            ...currentBranding,
            logoUrl: dataUrl,
            logoType: 'upload',
          },
        });
        showToast('New logo image uploaded! Click Save or Publish to update storefront.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSetPreset = (presetKey: CMSBranding['logoType']) => {
    if (!config) return;
    const currentBranding = config.branding || defaultBranding;
    setConfig({
      ...config,
      branding: {
        ...currentBranding,
        logoType: presetKey,
        logoUrl: '',
      },
    });
    showToast(`Applied ${presetKey?.replace('preset_', '').toUpperCase()} logo style.`);
  };

  if (!config) {
    return <div className="p-12 text-center text-slate-400">Loading CMS visual editor...</div>;
  }

  const selectedSection = config.homepageSections.find(s => s.id === selectedSectionId) || config.homepageSections[0];
  const activeBranding = config.branding || defaultBranding;

  return (
    <div className="space-y-6 pb-12">
      {/* Toast */}
      {successToast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-2xl animate-fade-in">
          <CheckCircle2 className="h-4 w-4" />
          <span>{successToast}</span>
        </div>
      )}

      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-white tracking-tight">Website Builder CMS & Storefront Manager</h2>
            {config.isDraftModified && (
              <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[11px] font-bold text-amber-400">
                Unpublished Draft
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Configure storefront logo branding, live visual theme, hero banners, navigation, and landing sections.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setPreviewMode(!previewMode)}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold border transition-colors ${
              previewMode
                ? 'border-indigo-500 bg-indigo-600 text-white'
                : 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            <span>{previewMode ? 'Exit Preview' : 'Live Store Preview'}</span>
          </button>

          <button
            onClick={handleSaveDraft}
            disabled={isSaving}
            className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 transition-colors"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Save Draft</span>
          </button>

          <button
            onClick={() => setShowPublishModal(true)}
            className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-md shadow-emerald-600/30 hover:bg-emerald-500 transition-colors"
          >
            <Globe className="h-3.5 w-3.5" />
            <span>Publish Live</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2 text-xs font-semibold overflow-x-auto">
        <button
          onClick={() => setActiveTab('branding')}
          className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition-colors shrink-0 ${
            activeTab === 'branding' ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <ImageIcon className="h-3.5 w-3.5 text-cyan-400" />
          <span>Brand & Storefront Logo</span>
        </button>

        <button
          onClick={() => setActiveTab('sections')}
          className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition-colors shrink-0 ${
            activeTab === 'sections' ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Layers className="h-3.5 w-3.5" />
          <span>Homepage Sections ({config.homepageSections.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('theme')}
          className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition-colors shrink-0 ${
            activeTab === 'theme' ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Palette className="h-3.5 w-3.5" />
          <span>Theme & Typography</span>
        </button>

        <button
          onClick={() => setActiveTab('navigation')}
          className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition-colors shrink-0 ${
            activeTab === 'navigation' ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Layout className="h-3.5 w-3.5" />
          <span>Navigation & Footer</span>
        </button>

        <button
          onClick={() => setActiveTab('announcement')}
          className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition-colors shrink-0 ${
            activeTab === 'announcement' ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>Top Announcement Bar</span>
        </button>

        <button
          onClick={() => setActiveTab('revisions')}
          className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition-colors shrink-0 ${
            activeTab === 'revisions' ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <History className="h-3.5 w-3.5" />
          <span>Revision History ({config.revisions.length})</span>
        </button>
      </div>

      {/* 0. BRAND & STOREFRONT LOGO MANAGER TAB */}
      {activeTab === 'branding' && (
        <div className="space-y-6">
          {/* Dual Canvas Live Preview */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                  Live Storefront Logo Preview
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  See how your official logo and branding appears in the dark navigation header, footer, and light invoice headers.
                </p>
              </div>
              <span className="text-[11px] font-mono text-cyan-400 bg-cyan-950/60 border border-cyan-800/60 px-2.5 py-1 rounded-md self-start">
                Render Height: {activeBranding.logoHeight || 38}px
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Dark Canvas / Storefront Navbar Stage */}
              <div className="rounded-xl border border-slate-750 bg-[#080c16] p-6 flex flex-col items-center justify-center min-h-[140px] relative overflow-hidden group shadow-inner">
                <div className="absolute top-2 left-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                  Storefront Dark Navbar
                </div>
                <div className="pt-3">
                  <PlayBeatBrandLogo
                    branding={activeBranding}
                    customHeight={activeBranding.logoHeight || 38}
                    showDomain={true}
                  />
                </div>
              </div>

              {/* Light Canvas / PDF & Invoices Stage */}
              <div className="rounded-xl border border-slate-300 bg-slate-100 p-6 flex flex-col items-center justify-center min-h-[140px] relative overflow-hidden group shadow-inner">
                <div className="absolute top-2 left-3 text-[10px] font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-slate-500" />
                  Receipts & Invoices
                </div>
                <div className="pt-3">
                  <PlayBeatBrandLogo
                    branding={activeBranding}
                    customHeight={activeBranding.logoHeight || 38}
                    showDomain={true}
                    lightBg={true}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Logo Image Source Selection */}
            <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-slate-900/90 p-6 space-y-6">
              <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-3 flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-indigo-400" />
                Storefront Logo Configuration
              </h3>

              {/* Option 1: File Upload */}
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5 text-cyan-400" />
                    Upload Custom Logo Image
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">PNG, SVG, JPG, WebP (Max 5MB)</span>
                </div>

                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleLogoFileUpload}
                  accept="image/png, image/jpeg, image/svg+xml, image/webp"
                  className="hidden"
                />

                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-slate-700 hover:border-cyan-500 rounded-xl p-5 text-center cursor-pointer transition-colors bg-slate-900/50 hover:bg-cyan-950/20 group"
                >
                  <div className="w-10 h-10 rounded-full bg-slate-800 group-hover:bg-cyan-900/50 flex items-center justify-center mx-auto mb-2 transition-colors">
                    <Upload className="w-5 h-5 text-slate-400 group-hover:text-cyan-300" />
                  </div>
                  <p className="text-xs font-semibold text-slate-200 group-hover:text-cyan-200">
                    Click or drag & drop to upload a new logo file
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    High-resolution transparent PNG or SVG recommended
                  </p>
                </div>
              </div>

              {/* Option 2: Image URL */}
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-3">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <LinkIcon className="w-3.5 h-3.5 text-indigo-400" />
                  Or Enter Direct Logo Image URL
                </span>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="https://cdn.example.com/playbeat-logo.png"
                    value={activeBranding.logoUrl || ''}
                    onChange={e => {
                      setConfig({
                        ...config,
                        branding: {
                          ...activeBranding,
                          logoUrl: e.target.value,
                          logoType: e.target.value ? 'custom_url' : 'preset_chrome',
                        },
                      });
                    }}
                    className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white placeholder-slate-500 font-mono focus:outline-none focus:border-indigo-500"
                  />
                  {activeBranding.logoUrl && (
                    <button
                      onClick={() => {
                        setConfig({
                          ...config,
                          branding: {
                            ...activeBranding,
                            logoUrl: '',
                            logoType: 'preset_chrome',
                          },
                        });
                        showToast('Cleared custom image URL.');
                      }}
                      className="px-3 py-2 rounded-lg bg-rose-950/60 border border-rose-800/60 text-rose-300 text-xs font-semibold hover:bg-rose-900/60"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {/* Option 3: Official Built-in Style Presets */}
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-3">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  Or Select Official PlayBeat Presets
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {/* Preset 1: 3D Electric Chrome */}
                  <div
                    onClick={() => handleSetPreset('preset_chrome')}
                    className={`p-3 rounded-xl border cursor-pointer transition-all ${
                      activeBranding.logoType === 'preset_chrome' && !activeBranding.logoUrl
                        ? 'border-cyan-400 bg-cyan-950/40 shadow-lg shadow-cyan-500/20'
                        : 'border-slate-800 bg-slate-900/80 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-white flex items-center gap-1.5">
                        <Zap className="w-3 h-3 text-cyan-400" />
                        3D Electric Chrome (Official)
                      </span>
                      {activeBranding.logoType === 'preset_chrome' && !activeBranding.logoUrl && (
                        <Check className="w-3.5 h-3.5 text-cyan-400" />
                      )}
                    </div>
                    <div className="py-2 flex justify-center bg-slate-950/70 rounded-lg">
                      <PlayBeatBrandLogo
                        branding={{ ...activeBranding, logoType: 'preset_chrome', logoUrl: '' }}
                        customHeight={32}
                        showDomain={true}
                      />
                    </div>
                  </div>

                  {/* Preset 2: Clean Minimalist Vector */}
                  <div
                    onClick={() => handleSetPreset('preset_minimal')}
                    className={`p-3 rounded-xl border cursor-pointer transition-all ${
                      activeBranding.logoType === 'preset_minimal' && !activeBranding.logoUrl
                        ? 'border-indigo-400 bg-indigo-950/40 shadow-lg shadow-indigo-500/20'
                        : 'border-slate-800 bg-slate-900/80 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-white flex items-center gap-1.5">
                        <Shield className="w-3 h-3 text-indigo-400" />
                        Clean Minimalist Vector
                      </span>
                      {activeBranding.logoType === 'preset_minimal' && !activeBranding.logoUrl && (
                        <Check className="w-3.5 h-3.5 text-indigo-400" />
                      )}
                    </div>
                    <div className="py-2 flex justify-center bg-slate-950/70 rounded-lg">
                      <PlayBeatBrandLogo
                        branding={{ ...activeBranding, logoType: 'preset_minimal', logoUrl: '' }}
                        customHeight={30}
                        showDomain={true}
                      />
                    </div>
                  </div>

                  {/* Preset 3: Cyberpunk Neon */}
                  <div
                    onClick={() => handleSetPreset('preset_cyber')}
                    className={`p-3 rounded-xl border cursor-pointer transition-all ${
                      activeBranding.logoType === 'preset_cyber' && !activeBranding.logoUrl
                        ? 'border-fuchsia-400 bg-fuchsia-950/40 shadow-lg shadow-fuchsia-500/20'
                        : 'border-slate-800 bg-slate-900/80 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-white">Cyberpunk Ultraviolet</span>
                      {activeBranding.logoType === 'preset_cyber' && !activeBranding.logoUrl && (
                        <Check className="w-3.5 h-3.5 text-fuchsia-400" />
                      )}
                    </div>
                    <div className="py-2 flex justify-center bg-slate-950/70 rounded-lg">
                      <PlayBeatBrandLogo
                        branding={{ ...activeBranding, logoType: 'preset_cyber', logoUrl: '' }}
                        customHeight={30}
                        showDomain={true}
                      />
                    </div>
                  </div>

                  {/* Preset 4: VIP 24K Gold */}
                  <div
                    onClick={() => handleSetPreset('preset_gold')}
                    className={`p-3 rounded-xl border cursor-pointer transition-all ${
                      activeBranding.logoType === 'preset_gold' && !activeBranding.logoUrl
                        ? 'border-amber-400 bg-amber-950/40 shadow-lg shadow-amber-500/20'
                        : 'border-slate-800 bg-slate-900/80 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-white">VIP 24K Gold</span>
                      {activeBranding.logoType === 'preset_gold' && !activeBranding.logoUrl && (
                        <Check className="w-3.5 h-3.5 text-amber-400" />
                      )}
                    </div>
                    <div className="py-2 flex justify-center bg-slate-950/70 rounded-lg">
                      <PlayBeatBrandLogo
                        branding={{ ...activeBranding, logoType: 'preset_gold', logoUrl: '' }}
                        customHeight={30}
                        showDomain={true}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Brand Dimensions & Storefront Identity */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 space-y-5">
              <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-3 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-cyan-400" />
                Logo Sizing & Store Details
              </h3>

              {/* Height Slider */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-300">Logo Height (Pixels)</label>
                  <span className="text-xs font-mono font-bold text-cyan-400">{activeBranding.logoHeight || 38}px</span>
                </div>
                <input
                  type="range"
                  min="24"
                  max="64"
                  step="2"
                  value={activeBranding.logoHeight || 38}
                  onChange={e => {
                    setConfig({
                      ...config,
                      branding: {
                        ...activeBranding,
                        logoHeight: Number(e.target.value),
                      },
                    });
                  }}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                  <span>24px (Compact)</span>
                  <span>38px (Standard)</span>
                  <span>64px (Large)</span>
                </div>
              </div>

              {/* Storefront Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Storefront Brand Name
                </label>
                <input
                  type="text"
                  value={activeBranding.storeName || 'PLAYBEAT'}
                  onChange={e => {
                    setConfig({
                      ...config,
                      branding: {
                        ...activeBranding,
                        storeName: e.target.value,
                      },
                    });
                  }}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-xs text-white font-bold"
                />
              </div>

              {/* Official Storefront Domain */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Storefront Domain / URL
                </label>
                <input
                  type="text"
                  value={activeBranding.storeDomain || 'https://playbeat.digital'}
                  onChange={e => {
                    setConfig({
                      ...config,
                      branding: {
                        ...activeBranding,
                        storeDomain: e.target.value,
                      },
                    });
                  }}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-xs text-white font-mono"
                />
              </div>

              {/* Tagline */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Brand Tagline / Mission
                </label>
                <textarea
                  rows={2}
                  value={activeBranding.tagline || ''}
                  onChange={e => {
                    setConfig({
                      ...config,
                      branding: {
                        ...activeBranding,
                        tagline: e.target.value,
                      },
                    });
                  }}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-xs text-white"
                />
              </div>

              {/* Header Badge Text */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Header Promo Pill Badge
                </label>
                <input
                  type="text"
                  value={activeBranding.badgeText || ''}
                  onChange={e => {
                    setConfig({
                      ...config,
                      branding: {
                        ...activeBranding,
                        badgeText: e.target.value,
                      },
                    });
                  }}
                  placeholder="e.g. ⚡ OFFICIAL STORE"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-xs text-white"
                />
              </div>

              {/* Quick Actions */}
              <div className="pt-2 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={handleSaveDraft}
                  disabled={isSaving}
                  className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-600/20 transition-colors flex items-center justify-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Branding Changes</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowPublishModal(true)}
                  className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-600/20 transition-colors flex items-center justify-center gap-2"
                >
                  <Globe className="w-4 h-4" />
                  <span>Publish to Live Storefront</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Tab Content */}
      {activeTab === 'sections' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Section List (Reorderable) */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-4 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <span className="text-xs font-bold text-white uppercase tracking-wider">Page Structure</span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleAddSection('promo_banner')}
                  className="rounded bg-slate-800 px-2 py-1 text-[10px] font-semibold text-indigo-400 hover:bg-slate-700"
                >
                  + Promo
                </button>
                <button
                  onClick={() => handleAddSection('testimonials')}
                  className="rounded bg-slate-800 px-2 py-1 text-[10px] font-semibold text-indigo-400 hover:bg-slate-700"
                >
                  + Reviews
                </button>
              </div>
            </div>

            <div className="space-y-2">
              {config.homepageSections.map((sec, idx) => (
                <div
                  key={sec.id}
                  onClick={() => setSelectedSectionId(sec.id)}
                  className={`flex items-center justify-between rounded-lg p-2.5 text-xs transition-all cursor-pointer border ${
                    selectedSectionId === sec.id
                      ? 'border-indigo-500 bg-indigo-950/40 text-white font-semibold'
                      : 'border-slate-800/80 bg-slate-950/60 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <span className="text-[10px] font-mono text-slate-500">{idx + 1}</span>
                    <span className="truncate">{sec.title}</span>
                  </div>

                  <div className="flex items-center gap-1 shrink-0" onClick={e => e.stopPropagation()}>
                    <button
                      onClick={() => handleReorderSection(idx, 'up')}
                      disabled={idx === 0}
                      className="p-1 text-slate-400 hover:text-white disabled:opacity-30"
                      title="Move Up"
                    >
                      <MoveUp className="h-3 w-3" />
                    </button>
                    <button
                      onClick={() => handleReorderSection(idx, 'down')}
                      disabled={idx === config.homepageSections.length - 1}
                      className="p-1 text-slate-400 hover:text-white disabled:opacity-30"
                      title="Move Down"
                    >
                      <MoveDown className="h-3 w-3" />
                    </button>
                    <button
                      onClick={() => handleToggleSectionVisible(sec.id)}
                      className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                        sec.visible ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-500'
                      }`}
                    >
                      {sec.visible ? 'ON' : 'OFF'}
                    </button>
                    {config.homepageSections.length > 1 && (
                      <button
                        onClick={() => handleDeleteSection(sec.id)}
                        className="p-1 text-rose-400 hover:text-rose-300"
                        title="Delete Section"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section Inspector & Form */}
          <div className="lg:col-span-2 rounded-xl border border-slate-800 bg-slate-900/90 p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-sm font-bold text-white">{selectedSection.title}</h3>
                <span className="text-[11px] font-mono text-indigo-400 uppercase">Type: {selectedSection.type}</span>
              </div>
              <input
                type="text"
                value={selectedSection.title}
                onChange={e => {
                  const newSections = config.homepageSections.map(s =>
                    s.id === selectedSection.id ? { ...s, title: e.target.value } : s
                  );
                  setConfig({ ...config, homepageSections: newSections });
                }}
                className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-white"
                placeholder="Section Display Name"
              />
            </div>

            {/* Content Fields according to section type */}
            <div className="space-y-4 text-xs">
              {selectedSection.type === 'hero' && (
                <>
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Top Eyebrow Badge</label>
                    <input
                      type="text"
                      value={selectedSection.content.badge || ''}
                      onChange={e => {
                        selectedSection.content.badge = e.target.value;
                        setConfig({ ...config });
                      }}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Main Hero Headline</label>
                    <input
                      type="text"
                      value={selectedSection.content.heading || ''}
                      onChange={e => {
                        selectedSection.content.heading = e.target.value;
                        setConfig({ ...config });
                      }}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Hero Subheading Text</label>
                    <textarea
                      rows={3}
                      value={selectedSection.content.subheading || ''}
                      onChange={e => {
                        selectedSection.content.subheading = e.target.value;
                        setConfig({ ...config });
                      }}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold text-slate-300 mb-1">Primary Button Text</label>
                      <input
                        type="text"
                        value={selectedSection.content.primaryBtnText || ''}
                        onChange={e => {
                          selectedSection.content.primaryBtnText = e.target.value;
                          setConfig({ ...config });
                        }}
                        className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-300 mb-1">Primary Button Link</label>
                      <input
                        type="text"
                        value={selectedSection.content.primaryBtnLink || ''}
                        onChange={e => {
                          selectedSection.content.primaryBtnLink = e.target.value;
                          setConfig({ ...config });
                        }}
                        className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Hero Background Image URL</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={selectedSection.content.backgroundImage || ''}
                        onChange={e => {
                          selectedSection.content.backgroundImage = e.target.value;
                          setConfig({ ...config });
                        }}
                        className="flex-1 rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                      />
                    </div>
                    {selectedSection.content.backgroundImage && (
                      <div className="mt-2 h-28 w-full rounded-lg overflow-hidden border border-slate-800">
                        <img
                          src={selectedSection.content.backgroundImage}
                          alt="Hero Preview"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}
                  </div>
                </>
              )}

              {selectedSection.type === 'promo_banner' && (
                <>
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Promo Banner Headline</label>
                    <input
                      type="text"
                      value={selectedSection.content.title || ''}
                      onChange={e => {
                        selectedSection.content.title = e.target.value;
                        setConfig({ ...config });
                      }}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Description & Terms</label>
                    <textarea
                      rows={2}
                      value={selectedSection.content.description || ''}
                      onChange={e => {
                        selectedSection.content.description = e.target.value;
                        setConfig({ ...config });
                      }}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold text-slate-300 mb-1">Coupon Code Attached</label>
                      <input
                        type="text"
                        value={selectedSection.content.couponCode || ''}
                        onChange={e => {
                          selectedSection.content.couponCode = e.target.value;
                          setConfig({ ...config });
                        }}
                        className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 font-mono uppercase text-indigo-400"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-300 mb-1">CTA Button Text</label>
                      <input
                        type="text"
                        value={selectedSection.content.buttonText || ''}
                        onChange={e => {
                          selectedSection.content.buttonText = e.target.value;
                          setConfig({ ...config });
                        }}
                        className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                      />
                    </div>
                  </div>
                </>
              )}

              {selectedSection.type !== 'hero' && selectedSection.type !== 'promo_banner' && (
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Section Title</label>
                  <input
                    type="text"
                    value={selectedSection.content.heading || ''}
                    onChange={e => {
                      selectedSection.content.heading = e.target.value;
                      setConfig({ ...config });
                    }}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                  />
                  <label className="block font-semibold text-slate-300 mt-3 mb-1">Section Subheading</label>
                  <textarea
                    rows={3}
                    value={selectedSection.content.subheading || ''}
                    onChange={e => {
                      selectedSection.content.subheading = e.target.value;
                      setConfig({ ...config });
                    }}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Theme & Typography Tab */}
      {activeTab === 'theme' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-5 space-y-4">
            <h3 className="text-sm font-bold text-white pb-2 border-b border-slate-800">
              Color Palette & Canvas
            </h3>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Primary Brand Accent Color
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={config.theme.primaryColor}
                  onChange={e => setConfig({ ...config, theme: { ...config.theme, primaryColor: e.target.value } })}
                  className="h-10 w-16 cursor-pointer rounded-lg bg-transparent border-0"
                />
                <input
                  type="text"
                  value={config.theme.primaryColor}
                  onChange={e => setConfig({ ...config, theme: { ...config.theme, primaryColor: e.target.value } })}
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 font-mono text-xs text-white uppercase"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Secondary Accent / Success Color
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={config.theme.accentColor}
                  onChange={e => setConfig({ ...config, theme: { ...config.theme, accentColor: e.target.value } })}
                  className="h-10 w-16 cursor-pointer rounded-lg bg-transparent border-0"
                />
                <input
                  type="text"
                  value={config.theme.accentColor}
                  onChange={e => setConfig({ ...config, theme: { ...config.theme, accentColor: e.target.value } })}
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 font-mono text-xs text-white uppercase"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Border Radius Style
              </label>
              <select
                value={config.theme.borderRadius}
                onChange={e => setConfig({ ...config, theme: { ...config.theme, borderRadius: e.target.value } })}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-xs text-white"
              >
                <option value="4px">Sharp Minimal (4px)</option>
                <option value="8px">Standard Clean (8px)</option>
                <option value="12px">Modern Rounded (12px)</option>
                <option value="16px">Extra Smooth (16px)</option>
              </select>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-5 space-y-4">
            <h3 className="text-sm font-bold text-white pb-2 border-b border-slate-800">
              Typography & Fonts
            </h3>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Display & Heading Font
              </label>
              <input
                type="text"
                value={config.theme.fontHeading}
                onChange={e => setConfig({ ...config, theme: { ...config.theme, fontHeading: e.target.value } })}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Body & Interface Font
              </label>
              <input
                type="text"
                value={config.theme.fontBody}
                onChange={e => setConfig({ ...config, theme: { ...config.theme, fontBody: e.target.value } })}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Layout Density Archetype
              </label>
              <select
                value={config.theme.layoutStyle}
                onChange={e => setConfig({ ...config, theme: { ...config.theme, layoutStyle: e.target.value as any } })}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-xs text-white"
              >
                <option value="modern">Modern Spacing (Standard PlayBeat)</option>
                <option value="luxury">Luxury Cinema High Contrast</option>
                <option value="compact">Compact High Density</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Navigation Tab */}
      {activeTab === 'navigation' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-5 space-y-4">
            <h3 className="text-sm font-bold text-white pb-2 border-b border-slate-800">
              Header Navigation Links
            </h3>
            <div className="space-y-2">
              {config.navigation.map((nav, idx) => (
                <div key={nav.id} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={nav.label}
                    onChange={e => {
                      nav.label = e.target.value;
                      setConfig({ ...config });
                    }}
                    className="w-1/2 rounded-lg border border-slate-700 bg-slate-950 p-2 text-xs text-white"
                    placeholder="Menu Label"
                  />
                  <input
                    type="text"
                    value={nav.link}
                    onChange={e => {
                      nav.link = e.target.value;
                      setConfig({ ...config });
                    }}
                    className="flex-1 rounded-lg border border-slate-700 bg-slate-950 p-2 text-xs text-white font-mono"
                    placeholder="#link"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-5 space-y-4">
            <h3 className="text-sm font-bold text-white pb-2 border-b border-slate-800">
              Footer Content & Social Links
            </h3>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Copyright Line</label>
              <input
                type="text"
                value={config.footer.copyright}
                onChange={e => setConfig({ ...config, footer: { ...config.footer, copyright: e.target.value } })}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Telegram Community Link</label>
              <input
                type="text"
                value={config.footer.social.telegram || ''}
                onChange={e =>
                  setConfig({
                    ...config,
                    footer: { ...config.footer, social: { ...config.footer.social, telegram: e.target.value } },
                  })
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-xs text-white"
              />
            </div>
          </div>
        </div>
      )}

      {/* Announcement Bar Tab */}
      {activeTab === 'announcement' && (
        <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-5 max-w-2xl space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <h3 className="text-sm font-bold text-white">Top Alert & Announcement Bar</h3>
            <button
              onClick={() =>
                setConfig({
                  ...config,
                  announcementBar: { ...config.announcementBar, enabled: !config.announcementBar.enabled },
                })
              }
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                config.announcementBar.enabled ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-500'
              }`}
            >
              {config.announcementBar.enabled ? 'Enabled on Store' : 'Disabled'}
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Announcement Message Text</label>
            <input
              type="text"
              value={config.announcementBar.text}
              onChange={e =>
                setConfig({ ...config, announcementBar: { ...config.announcementBar, text: e.target.value } })
              }
              className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-xs text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Background Color</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={config.announcementBar.bgColor}
                  onChange={e =>
                    setConfig({ ...config, announcementBar: { ...config.announcementBar, bgColor: e.target.value } })
                  }
                  className="h-8 w-12 cursor-pointer rounded bg-transparent border-0"
                />
                <span className="text-xs font-mono uppercase text-slate-300">{config.announcementBar.bgColor}</span>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Target Link</label>
              <input
                type="text"
                value={config.announcementBar.link}
                onChange={e =>
                  setConfig({ ...config, announcementBar: { ...config.announcementBar, link: e.target.value } })
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-xs text-white font-mono"
              />
            </div>
          </div>
        </div>
      )}

      {/* Revision History Tab */}
      {activeTab === 'revisions' && (
        <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-5 space-y-4">
          <h3 className="text-sm font-bold text-white pb-2 border-b border-slate-800">
            Published Revision History
          </h3>

          <div className="space-y-3">
            {config.revisions.map((rev, idx) => (
              <div
                key={rev.id}
                className="flex items-center justify-between rounded-lg bg-slate-950/60 p-3 border border-slate-800"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-indigo-400">Revision #{rev.id}</span>
                    {idx === 0 && (
                      <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                        Current Live
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-300 mt-1">{rev.note}</p>
                  <span className="text-[10px] text-slate-500">
                    Published by {rev.publishedBy} • {new Date(rev.publishedAt).toLocaleString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Live Storefront Preview Modal / Overlay */}
      {previewMode && (
        <div className="rounded-2xl border-2 border-indigo-500/60 bg-slate-950 p-6 shadow-2xl space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-rose-500" />
              <span className="h-3 w-3 rounded-full bg-amber-500" />
              <span className="h-3 w-3 rounded-full bg-emerald-500" />
              <span className="text-xs text-slate-400 font-mono ml-2">https://storefront.playbeat.tv (Live Preview)</span>
            </div>
            <button
              onClick={() => setPreviewMode(false)}
              className="text-xs text-slate-400 hover:text-white"
            >
              Close Preview
            </button>
          </div>

          {/* Simulated Storefront */}
          {config.announcementBar.enabled && (
            <div
              style={{ backgroundColor: config.announcementBar.bgColor }}
              className="py-2 text-center text-xs font-bold text-white shadow-inner"
            >
              {config.announcementBar.text}
            </div>
          )}

          {/* Hero Section Preview */}
          {config.homepageSections
            .filter(s => s.visible && s.type === 'hero')
            .map(s => (
              <div
                key={s.id}
                style={{
                  backgroundImage: s.content.backgroundImage ? `linear-gradient(rgba(15, 23, 42, 0.8), rgba(15, 23, 42, 0.9)), url(${s.content.backgroundImage})` : undefined,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }}
                className="rounded-xl p-10 text-center space-y-4 border border-slate-800"
              >
                {s.content.badge && (
                  <span className="inline-block rounded-full bg-indigo-600/30 border border-indigo-400/40 px-3 py-1 text-[11px] font-bold text-indigo-300">
                    {s.content.badge}
                  </span>
                )}
                <h1 className="text-3xl font-black text-white max-w-2xl mx-auto tracking-tight">
                  {s.content.heading}
                </h1>
                <p className="text-sm text-slate-300 max-w-xl mx-auto">{s.content.subheading}</p>
                <div className="flex justify-center gap-3 pt-2">
                  <button className="rounded-lg bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-600/30">
                    {s.content.primaryBtnText || 'Get Started'}
                  </button>
                  <button className="rounded-lg border border-slate-700 bg-slate-900/80 px-5 py-2.5 text-xs font-bold text-slate-200">
                    {s.content.secondaryBtnText || 'Learn More'}
                  </button>
                </div>
              </div>
            ))}
        </div>
      )}

      {/* Publish Modal */}
      {showPublishModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-700 bg-slate-900 p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white">Publish to Live Storefront</h3>
            <p className="text-xs text-slate-400">
              This action pushes all modified homepage sections, navigation changes, and theme styles live to all visiting customers.
            </p>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Release Note</label>
              <input
                type="text"
                value={publishNote}
                onChange={e => setPublishNote(e.target.value)}
                placeholder="e.g., Updated 4K Hero banner & new navigation menu"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-xs text-white"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowPublishModal(false)}
                className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-700"
              >
                Cancel
              </button>
              <button
                onClick={handlePublish}
                disabled={isSaving}
                className="rounded-lg bg-emerald-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-emerald-500"
              >
                {isSaving ? 'Publishing...' : 'Confirm & Deploy'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
