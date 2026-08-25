import React, { useState, useEffect } from 'react';
import {
  Share2,
  Plus,
  Send,
  Calendar,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Eye,
  Heart,
  Repeat2,
  Trash2,
  X,
  Sparkles,
  Layers,
} from 'lucide-react';
import { SocialPost } from '../../types.ts';
import { apiFetch } from '../../lib/api.ts';

export const SocialAutomationView: React.FC = () => {
  const [posts, setPosts] = useState<SocialPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [showComposer, setShowComposer] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Composer Form
  const [form, setForm] = useState({
    content: '',
    platforms: ['tiktok', 'instagram'] as ('tiktok' | 'instagram' | 'twitter' | 'facebook')[],
    mediaUrls: ['https://images.unsplash.com/photo-1593784991095-a205069470b6?w=800&auto=format&fit=crop&q=80'],
    scheduledFor: '',
    campaign: 'Summer 4K Launch',
  });

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const data = await apiFetch<SocialPost[]>('/api/social/posts');
      setPosts(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleTogglePlatform = (p: 'tiktok' | 'instagram' | 'twitter' | 'facebook') => {
    if (form.platforms.includes(p)) {
      if (form.platforms.length > 1) {
        setForm({ ...form, platforms: form.platforms.filter(x => x !== p) });
      }
    } else {
      setForm({ ...form, platforms: [...form.platforms, p] });
    }
  };

  const handlePublishOrSchedule = async (status: 'published' | 'scheduled') => {
    if (!form.content.trim()) return;
    try {
      await apiFetch('/api/social/posts', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          status,
          publishedAt: status === 'published' ? new Date().toISOString() : undefined,
        }),
      });
      setShowComposer(false);
      setForm({
        content: '',
        platforms: ['tiktok', 'instagram'],
        mediaUrls: ['https://images.unsplash.com/photo-1593784991095-a205069470b6?w=800&auto=format&fit=crop&q=80'],
        scheduledFor: '',
        campaign: 'Summer 4K Launch',
      });
      showToast(status === 'published' ? 'Dispatched viral post across selected platforms!' : 'Post scheduled successfully');
      fetchPosts();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiFetch(`/api/social/posts/${id}`, { method: 'DELETE' });
      showToast('Post removed');
      fetchPosts();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-2xl">
          <CheckCircle2 className="h-4 w-4" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Social Automation & Distribution</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Broadcast promotional clips, discount drops, and viral announcements to TikTok, Instagram & X.
          </p>
        </div>

        <button
          onClick={() => setShowComposer(true)}
          className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-indigo-500 transition-colors shadow-md shadow-indigo-600/20"
        >
          <Plus className="h-4 w-4" />
          <span>Create Social Post</span>
        </button>
      </div>

      {/* Posts List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {posts.map(p => (
          <div
            key={p.id}
            className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/90 p-5 space-y-4 shadow-sm"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  {p.platforms.map(pl => (
                    <span
                      key={pl}
                      className="rounded bg-indigo-950/60 border border-indigo-500/30 px-2 py-0.5 text-[10px] font-bold text-indigo-300 uppercase"
                    >
                      {pl}
                    </span>
                  ))}
                </div>

                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                    p.status === 'published'
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : 'bg-amber-500/20 text-amber-400'
                  }`}
                >
                  {p.status}
                </span>
              </div>

              <p className="text-xs text-slate-200 whitespace-pre-wrap leading-relaxed">{p.content}</p>

              {p.mediaUrls?.[0] && (
                <div className="h-44 w-full rounded-lg overflow-hidden border border-slate-800">
                  <img src={p.mediaUrls[0]} alt="Media" className="h-full w-full object-cover" />
                </div>
              )}

              {/* Engagement Metrics */}
              <div className="grid grid-cols-4 gap-2 pt-2 border-t border-slate-800/80 text-center text-xs">
                <div className="rounded bg-slate-950 p-2 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Impressions</span>
                  <span className="font-mono font-bold text-white">
                    {p.metrics?.impressions?.toLocaleString()}
                  </span>
                </div>
                <div className="rounded bg-slate-950 p-2 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Reach</span>
                  <span className="font-mono font-bold text-indigo-300">
                    {p.metrics?.reach?.toLocaleString()}
                  </span>
                </div>
                <div className="rounded bg-slate-950 p-2 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Likes</span>
                  <span className="font-mono font-bold text-rose-400">
                    {p.metrics?.engagements?.toLocaleString()}
                  </span>
                </div>
                <div className="rounded bg-slate-950 p-2 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Shares</span>
                  <span className="font-mono font-bold text-emerald-400">
                    {p.metrics?.shares?.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-xs">
              <span className="text-[10px] text-slate-500">
                {p.publishedAt ? `Published ${new Date(p.publishedAt).toLocaleDateString()}` : 'Scheduled'}
              </span>
              <button
                onClick={() => handleDelete(p.id)}
                className="p-1 text-slate-400 hover:text-rose-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Composer Modal */}
      {showComposer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-xl border border-slate-700 bg-slate-900 p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white">Compose Multi-Channel Post</h3>
              <button
                onClick={() => setShowComposer(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1.5">Target Platforms</label>
                <div className="flex flex-wrap gap-2">
                  {(['tiktok', 'instagram', 'twitter', 'facebook'] as const).map(pl => {
                    const active = form.platforms.includes(pl);
                    return (
                      <button
                        key={pl}
                        type="button"
                        onClick={() => handleTogglePlatform(pl)}
                        className={`rounded-lg px-3 py-1.5 font-bold uppercase transition-all ${
                          active
                            ? 'bg-indigo-600 text-white shadow'
                            : 'bg-slate-950 text-slate-400 border border-slate-800'
                        }`}
                      >
                        {pl}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Post Caption & Tags</label>
                <textarea
                  rows={4}
                  value={form.content}
                  onChange={e => setForm({ ...form, content: e.target.value })}
                  placeholder="Drop discount codes, 4K match highlights, and IPTV features with #PlayBeat #IPTV..."
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Media URL</label>
                <input
                  type="text"
                  value={form.mediaUrls[0] || ''}
                  onChange={e => setForm({ ...form, mediaUrls: [e.target.value] })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Campaign Tag</label>
                <input
                  type="text"
                  value={form.campaign}
                  onChange={e => setForm({ ...form, campaign: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-white"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setShowComposer(false)}
                className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handlePublishOrSchedule('published')}
                className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-indigo-500"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Publish Now</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
