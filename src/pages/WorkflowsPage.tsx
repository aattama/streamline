import React, { useState, useEffect } from 'react';
import { collection, query, where, orderBy, onSnapshot, addDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';
import { Plus, Trash2, GitBranch, Folder } from 'lucide-react';

interface Workflow {
  id: string;
  name: string;
  ownerId: string;
  createdAt: any;
}

export default function WorkflowsPage() {
  const { user } = useAuth();
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'workflows'), where('ownerId', '==', user.uid), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, snap => {
      setWorkflows(snap.docs.map(d => ({ id: d.id, ...d.data() } as Workflow)));
      setLoading(false);
    }, () => setLoading(false));
    return unsub;
  }, [user]);

  const addWorkflow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      await addDoc(collection(db, 'workflows'), { name: name.trim(), ownerId: user!.uid, createdAt: serverTimestamp() });
      setName('');
      setShowForm(false);
      toast.success('Workflow created');
    } catch { toast.error('Failed to create workflow'); }
    setSaving(false);
  };

  const deleteWorkflow = async (id: string) => {
    await deleteDoc(doc(db, 'workflows', id));
    toast.success('Workflow deleted');
  };

  return (
    <div className="p-6 lg:p-8 space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold text-surface-50">Workflows</h2>
          <p className="text-surface-500 text-sm">{workflows.length} workflow{workflows.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={() => setShowForm(v => !v)} className="flex items-center gap-2 px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white text-sm font-medium rounded-lg transition-colors">
          <Plus size={16} /> New Workflow
        </button>
      </div>

      {showForm && (
        <form onSubmit={addWorkflow} className="flex gap-3 bg-surface-900 border border-surface-700 rounded-xl p-4 animate-scale-in">
          <input
            autoFocus
            type="text"
            placeholder="Workflow name"
            value={name}
            onChange={e => setName(e.target.value)}
            className="flex-1 px-4 py-2.5 bg-surface-800 border border-surface-700 focus:border-brand-500 rounded-lg text-surface-100 text-sm placeholder-surface-500 outline-none transition-colors"
          />
          <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-surface-400 hover:text-surface-200 text-sm">Cancel</button>
          <button type="submit" disabled={saving} className="px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white text-sm font-medium rounded-lg disabled:opacity-50">
            {saving ? 'Saving…' : 'Create'}
          </button>
        </form>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1,2,3].map(i => <div key={i} className="skeleton h-28" />)}
        </div>
      ) : workflows.length === 0 ? (
        <div className="text-center py-16 text-surface-500">
          <GitBranch size={40} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm">No workflows yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {workflows.map((wf, i) => (
            <div key={wf.id} className="bg-surface-900 border border-surface-800 hover:border-surface-700 rounded-xl p-5 transition-all group animate-fade-in" style={{ animationDelay: `${i*50}ms` }}>
              <div className="flex items-start justify-between mb-4">
                <div className="w-9 h-9 bg-violet-500/10 rounded-lg flex items-center justify-center">
                  <Folder size={16} className="text-violet-400" />
                </div>
                <button onClick={() => deleteWorkflow(wf.id)} className="text-surface-600 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-all">
                  <Trash2 size={14} />
                </button>
              </div>
              <h3 className="font-medium text-surface-100 text-sm">{wf.name}</h3>
              <p className="text-surface-500 text-xs mt-1">
                {wf.createdAt?.toDate ? wf.createdAt.toDate().toLocaleDateString() : '—'}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
