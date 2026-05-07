import React, { useState, useEffect } from 'react';
import { collection, query, where, orderBy, onSnapshot, addDoc, updateDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';
import { Plus, Trash2, Calendar, CheckCircle2 } from 'lucide-react';

type AgendaStatus = 'planning' | 'active' | 'completed';

interface Agenda {
  id: string;
  title: string;
  description: string;
  status: AgendaStatus;
  ownerId: string;
  createdAt: any;
}

const STATUS_STYLES: Record<AgendaStatus, string> = {
  planning:  'text-amber-400 bg-amber-500/10',
  active:    'text-brand-400 bg-brand-500/10',
  completed: 'text-emerald-400 bg-emerald-500/10',
};

export default function AgendasPage() {
  const { user } = useAuth();
  const [agendas, setAgendas] = useState<Agenda[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', status: 'planning' as AgendaStatus });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'agendas'), where('ownerId', '==', user.uid), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, snap => {
      setAgendas(snap.docs.map(d => ({ id: d.id, ...d.data() } as Agenda)));
      setLoading(false);
    }, () => setLoading(false));
    return unsub;
  }, [user]);

  const addAgenda = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      await addDoc(collection(db, 'agendas'), { ...form, ownerId: user!.uid, createdAt: serverTimestamp() });
      setForm({ title: '', description: '', status: 'planning' });
      setShowForm(false);
      toast.success('Agenda created');
    } catch { toast.error('Failed to create agenda'); }
    setSaving(false);
  };

  const deleteAgenda = async (id: string) => {
    await deleteDoc(doc(db, 'agendas', id));
    toast.success('Agenda deleted');
  };

  const cycleStatus = async (agenda: Agenda) => {
    const order: AgendaStatus[] = ['planning', 'active', 'completed'];
    const next = order[(order.indexOf(agenda.status) + 1) % order.length];
    await updateDoc(doc(db, 'agendas', agenda.id), { status: next });
  };

  return (
    <div className="p-6 lg:p-8 space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold text-surface-50">Agendas</h2>
          <p className="text-surface-500 text-sm">{agendas.length} agenda{agendas.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={() => setShowForm(v => !v)} className="flex items-center gap-2 px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white text-sm font-medium rounded-lg transition-colors">
          <Plus size={16} /> New Agenda
        </button>
      </div>

      {showForm && (
        <form onSubmit={addAgenda} className="bg-surface-900 border border-surface-700 rounded-xl p-5 space-y-4 animate-scale-in">
          <input autoFocus type="text" placeholder="Agenda title" value={form.title}
            onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
            className="w-full px-4 py-2.5 bg-surface-800 border border-surface-700 focus:border-brand-500 rounded-lg text-surface-100 text-sm placeholder-surface-500 outline-none transition-colors"
          />
          <textarea placeholder="Description (optional)" value={form.description} rows={2}
            onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            className="w-full px-4 py-2.5 bg-surface-800 border border-surface-700 focus:border-brand-500 rounded-lg text-surface-100 text-sm placeholder-surface-500 outline-none transition-colors resize-none"
          />
          <div className="flex gap-3 items-center">
            <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as AgendaStatus }))}
              className="px-3 py-2 bg-surface-800 border border-surface-700 rounded-lg text-surface-300 text-sm outline-none">
              <option value="planning">Planning</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
            </select>
            <div className="flex-1" />
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-surface-400 hover:text-surface-200 text-sm">Cancel</button>
            <button type="submit" disabled={saving} className="px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white text-sm font-medium rounded-lg disabled:opacity-50">
              {saving ? 'Saving…' : 'Create'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="skeleton h-20" />)}</div>
      ) : agendas.length === 0 ? (
        <div className="text-center py-16 text-surface-500">
          <Calendar size={40} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm">No agendas yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {agendas.map((agenda, i) => (
            <div key={agenda.id} className="flex items-start gap-4 bg-surface-900 border border-surface-800 hover:border-surface-700 rounded-xl px-5 py-4 transition-all group animate-fade-in" style={{ animationDelay: `${i*40}ms` }}>
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-surface-100 text-sm">{agenda.title}</h3>
                {agenda.description && <p className="text-surface-500 text-xs mt-1 truncate">{agenda.description}</p>}
              </div>
              <button onClick={() => cycleStatus(agenda)} className={`text-xs px-2.5 py-1 rounded-full font-medium ${STATUS_STYLES[agenda.status]} shrink-0 capitalize hover:opacity-80 transition-opacity`}>
                {agenda.status}
              </button>
              <button onClick={() => deleteAgenda(agenda.id)} className="text-surface-600 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-all shrink-0">
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
