import React, { useState, useEffect } from 'react';
import { collection, query, where, orderBy, onSnapshot, addDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';
import { Plus, Trash2, Link2, ExternalLink, Tag } from 'lucide-react';

interface Resource {
  id: string;
  title: string;
  url: string;
  description: string;
  category: string;
  authorId: string;
  createdAt: any;
}

export default function ResourcesPage() {
  const { user } = useAuth();
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', url: '', description: '', category: '' });
  const [saving, setSaving] = useState(false);
  const [filterCat, setFilterCat] = useState<string>('all');

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'resourceLinks'), where('authorId', '==', user.uid), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, snap => {
      setResources(snap.docs.map(d => ({ id: d.id, ...d.data() } as Resource)));
      setLoading(false);
    }, () => setLoading(false));
    return unsub;
  }, [user]);

  const addResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.url.trim()) return;
    setSaving(true);
    try {
      let url = form.url.trim();
      if (!url.startsWith('http')) url = 'https://' + url;
      await addDoc(collection(db, 'resourceLinks'), { ...form, url, category: form.category || 'General', authorId: user!.uid, createdAt: serverTimestamp() });
      setForm({ title: '', url: '', description: '', category: '' });
      setShowForm(false);
      toast.success('Resource added');
    } catch { toast.error('Failed to add resource'); }
    setSaving(false);
  };

  const deleteResource = async (id: string) => {
    await deleteDoc(doc(db, 'resourceLinks', id));
    toast.success('Resource deleted');
  };

  const categories = ['all', ...Array.from(new Set(resources.map(r => r.category)))];
  const filtered = filterCat === 'all' ? resources : resources.filter(r => r.category === filterCat);

  const getDomain = (url: string) => { try { return new URL(url).hostname.replace('www.', ''); } catch { return url; } };

  return (
    <div className="p-6 lg:p-8 space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold text-surface-50">Resources</h2>
          <p className="text-surface-500 text-sm">{resources.length} link{resources.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={() => setShowForm(v => !v)} className="flex items-center gap-2 px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white text-sm font-medium rounded-lg transition-colors">
          <Plus size={16} /> Add Link
        </button>
      </div>

      {showForm && (
        <form onSubmit={addResource} className="bg-surface-900 border border-surface-700 rounded-xl p-5 space-y-4 animate-scale-in">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input autoFocus type="text" placeholder="Title" value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              className="px-4 py-2.5 bg-surface-800 border border-surface-700 focus:border-brand-500 rounded-lg text-surface-100 text-sm placeholder-surface-500 outline-none"
            />
            <input type="text" placeholder="URL (https://…)" value={form.url}
              onChange={e => setForm(f => ({ ...f, url: e.target.value }))}
              className="px-4 py-2.5 bg-surface-800 border border-surface-700 focus:border-brand-500 rounded-lg text-surface-100 text-sm placeholder-surface-500 outline-none"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input type="text" placeholder="Description (optional)" value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              className="px-4 py-2.5 bg-surface-800 border border-surface-700 focus:border-brand-500 rounded-lg text-surface-100 text-sm placeholder-surface-500 outline-none"
            />
            <input type="text" placeholder="Category (e.g. Design)" value={form.category}
              onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
              className="px-4 py-2.5 bg-surface-800 border border-surface-700 focus:border-brand-500 rounded-lg text-surface-100 text-sm placeholder-surface-500 outline-none"
            />
          </div>
          <div className="flex gap-3 justify-end">
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-surface-400 hover:text-surface-200 text-sm">Cancel</button>
            <button type="submit" disabled={saving} className="px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white text-sm font-medium rounded-lg disabled:opacity-50">
              {saving ? 'Saving…' : 'Add Resource'}
            </button>
          </div>
        </form>
      )}

      {/* Category filter */}
      {categories.length > 1 && (
        <div className="flex gap-2 flex-wrap">
          {categories.map(cat => (
            <button key={cat} onClick={() => setFilterCat(cat)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all capitalize ${filterCat === cat ? 'bg-brand-500 text-white' : 'bg-surface-800 text-surface-400 hover:text-surface-200'}`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1,2,3].map(i => <div key={i} className="skeleton h-28" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-surface-500">
          <Link2 size={40} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm">No resources yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((r, i) => (
            <div key={r.id} className="bg-surface-900 border border-surface-800 hover:border-surface-700 rounded-xl p-4 transition-all group animate-fade-in" style={{ animationDelay: `${i*40}ms` }}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-1.5">
                  <Tag size={11} className="text-surface-500" />
                  <span className="text-xs text-surface-500">{r.category}</span>
                </div>
                <button onClick={() => deleteResource(r.id)} className="text-surface-600 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-all">
                  <Trash2 size={13} />
                </button>
              </div>
              <h3 className="font-medium text-surface-100 text-sm mb-1 line-clamp-1">{r.title}</h3>
              {r.description && <p className="text-surface-500 text-xs mb-3 line-clamp-2">{r.description}</p>}
              <a href={r.url} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-brand-400 hover:text-brand-300 text-xs transition-colors mt-2"
              >
                <ExternalLink size={12} />
                {getDomain(r.url)}
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
