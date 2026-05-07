import React, { useState, useEffect } from 'react';
import { collection, query, where, orderBy, onSnapshot, addDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';
import { Plus, Trash2, BookOpen, Tag, X } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface Article {
  id: string;
  title: string;
  content: string;
  category: string;
  authorId: string;
  createdAt: any;
}

export default function KnowledgePage() {
  const { user } = useAuth();
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState<Article | null>(null);
  const [form, setForm] = useState({ title: '', content: '', category: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'knowledgeArticles'), where('authorId', '==', user.uid), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, snap => {
      setArticles(snap.docs.map(d => ({ id: d.id, ...d.data() } as Article)));
      setLoading(false);
    }, () => setLoading(false));
    return unsub;
  }, [user]);

  const addArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) return;
    setSaving(true);
    try {
      await addDoc(collection(db, 'knowledgeArticles'), { ...form, category: form.category || 'General', authorId: user!.uid, createdAt: serverTimestamp() });
      setForm({ title: '', content: '', category: '' });
      setShowForm(false);
      toast.success('Article created');
    } catch { toast.error('Failed to create article'); }
    setSaving(false);
  };

  const deleteArticle = async (id: string) => {
    await deleteDoc(doc(db, 'knowledgeArticles', id));
    if (selected?.id === id) setSelected(null);
    toast.success('Article deleted');
  };

  return (
    <div className="flex h-full animate-fade-in">
      {/* List */}
      <div className={`${selected ? 'hidden lg:flex' : 'flex'} flex-col w-full lg:w-80 xl:w-96 border-r border-surface-800 shrink-0`}>
        <div className="p-4 border-b border-surface-800 flex items-center justify-between">
          <span className="text-surface-300 text-sm font-medium">{articles.length} article{articles.length !== 1 ? 's' : ''}</span>
          <button onClick={() => setShowForm(v => !v)} className="flex items-center gap-1.5 px-3 py-1.5 bg-brand-500 hover:bg-brand-600 text-white text-xs font-medium rounded-lg transition-colors">
            <Plus size={13} /> New
          </button>
        </div>

        {showForm && (
          <form onSubmit={addArticle} className="p-4 border-b border-surface-800 space-y-3 bg-surface-900 animate-scale-in">
            <input autoFocus type="text" placeholder="Article title" value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              className="w-full px-3 py-2 bg-surface-800 border border-surface-700 focus:border-brand-500 rounded-lg text-surface-100 text-sm placeholder-surface-500 outline-none"
            />
            <input type="text" placeholder="Category (e.g. Onboarding)" value={form.category}
              onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
              className="w-full px-3 py-2 bg-surface-800 border border-surface-700 focus:border-brand-500 rounded-lg text-surface-100 text-sm placeholder-surface-500 outline-none"
            />
            <textarea placeholder="Write in Markdown…" value={form.content} rows={5}
              onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
              className="w-full px-3 py-2 bg-surface-800 border border-surface-700 focus:border-brand-500 rounded-lg text-surface-100 text-sm placeholder-surface-500 outline-none resize-none font-mono"
            />
            <div className="flex gap-2">
              <button type="button" onClick={() => setShowForm(false)} className="flex-1 py-2 text-surface-400 hover:text-surface-200 text-xs border border-surface-700 rounded-lg">Cancel</button>
              <button type="submit" disabled={saving} className="flex-1 py-2 bg-brand-500 text-white text-xs font-medium rounded-lg disabled:opacity-50">
                {saving ? 'Saving…' : 'Publish'}
              </button>
            </div>
          </form>
        )}

        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="p-4 space-y-3">{[1,2,3].map(i => <div key={i} className="skeleton h-16" />)}</div>
          ) : articles.length === 0 ? (
            <div className="text-center py-12 text-surface-500 px-4">
              <BookOpen size={32} className="mx-auto mb-2 opacity-30" />
              <p className="text-xs">No articles yet.</p>
            </div>
          ) : (
            articles.map((a, i) => (
              <button key={a.id} onClick={() => setSelected(a)}
                className={`w-full text-left p-4 border-b border-surface-800 hover:bg-surface-800/50 transition-colors animate-fade-in ${selected?.id === a.id ? 'bg-brand-500/10 border-l-2 border-l-brand-500' : ''}`}
                style={{ animationDelay: `${i*30}ms` }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-surface-100 text-sm font-medium truncate">{a.title}</p>
                    <div className="flex items-center gap-1 mt-1">
                      <Tag size={10} className="text-surface-500" />
                      <span className="text-surface-500 text-xs">{a.category}</span>
                    </div>
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Article viewer */}
      {selected ? (
        <div className="flex-1 overflow-y-auto p-6 lg:p-8">
          <div className="max-w-2xl">
            <div className="flex items-center justify-between mb-6">
              <button onClick={() => setSelected(null)} className="lg:hidden text-surface-400 hover:text-surface-200 flex items-center gap-1.5 text-sm">
                <X size={16} /> Back
              </button>
              <button onClick={() => deleteArticle(selected.id)} className="flex items-center gap-1.5 text-rose-400 hover:text-rose-300 text-xs ml-auto">
                <Trash2 size={13} /> Delete
              </button>
            </div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs px-2.5 py-1 bg-surface-800 text-surface-400 rounded-full">{selected.category}</span>
            </div>
            <h1 className="font-display text-2xl font-bold text-surface-50 mb-6">{selected.title}</h1>
            <div className="prose prose-invert prose-sm max-w-none text-surface-300 leading-relaxed">
              <ReactMarkdown>{selected.content}</ReactMarkdown>
            </div>
          </div>
        </div>
      ) : (
        <div className="hidden lg:flex flex-1 items-center justify-center text-surface-600">
          <div className="text-center">
            <BookOpen size={48} className="mx-auto mb-3 opacity-20" />
            <p className="text-sm">Select an article to read</p>
          </div>
        </div>
      )}
    </div>
  );
}
