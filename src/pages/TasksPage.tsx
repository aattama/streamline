import React, { useState, useEffect } from 'react';
import { collection, query, where, orderBy, onSnapshot, addDoc, updateDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';
import { Plus, Trash2, CheckCircle2, Circle, AlertCircle, Clock, CheckCheck } from 'lucide-react';

type Status = 'todo' | 'in-progress' | 'done';
type Priority = 'low' | 'medium' | 'high';

interface Task {
  id: string;
  title: string;
  description: string;
  status: Status;
  priority: Priority;
  ownerId: string;
  createdAt: any;
}

const STATUS_CONFIG: Record<Status, { label: string; icon: typeof Circle; color: string; bg: string }> = {
  'todo':        { label: 'To Do',       icon: Circle,       color: 'text-surface-400', bg: 'bg-surface-800' },
  'in-progress': { label: 'In Progress', icon: Clock,        color: 'text-amber-400',   bg: 'bg-amber-500/10' },
  'done':        { label: 'Done',        icon: CheckCircle2, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
};
const PRIORITY_CONFIG: Record<Priority, { label: string; color: string }> = {
  low:    { label: 'Low',    color: 'text-surface-400' },
  medium: { label: 'Medium', color: 'text-amber-400' },
  high:   { label: 'High',   color: 'text-rose-400' },
};

export default function TasksPage() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState<Status | 'all'>('all');
  const [form, setForm] = useState({ title: '', description: '', status: 'todo' as Status, priority: 'medium' as Priority });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, 'tasks'),
      where('ownerId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );
    const unsub = onSnapshot(q, snap => {
      setTasks(snap.docs.map(d => ({ id: d.id, ...d.data() } as Task)));
      setLoading(false);
    }, () => setLoading(false));
    return unsub;
  }, [user]);

  const addTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      await addDoc(collection(db, 'tasks'), { ...form, ownerId: user!.uid, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
      setForm({ title: '', description: '', status: 'todo', priority: 'medium' });
      setShowForm(false);
      toast.success('Task created');
    } catch { toast.error('Failed to create task'); }
    setSaving(false);
  };

  const cycleStatus = async (task: Task) => {
    const order: Status[] = ['todo', 'in-progress', 'done'];
    const next = order[(order.indexOf(task.status) + 1) % order.length];
    await updateDoc(doc(db, 'tasks', task.id), { status: next, updatedAt: serverTimestamp() });
  };

  const deleteTask = async (id: string) => {
    await deleteDoc(doc(db, 'tasks', id));
    toast.success('Task deleted');
  };

  const filtered = filter === 'all' ? tasks : tasks.filter(t => t.status === filter);

  return (
    <div className="p-6 lg:p-8 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold text-surface-50">Tasks</h2>
          <p className="text-surface-500 text-sm">{tasks.length} total task{tasks.length !== 1 ? 's' : ''}</p>
        </div>
        <button
          onClick={() => setShowForm(v => !v)}
          className="flex items-center gap-2 px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white text-sm font-medium rounded-lg transition-colors"
        >
          <Plus size={16} />
          New Task
        </button>
      </div>

      {/* Add form */}
      {showForm && (
        <form onSubmit={addTask} className="bg-surface-900 border border-surface-700 rounded-xl p-5 space-y-4 animate-scale-in">
          <input
            autoFocus
            type="text"
            placeholder="Task title"
            value={form.title}
            onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
            className="w-full px-4 py-2.5 bg-surface-800 border border-surface-700 focus:border-brand-500 rounded-lg text-surface-100 text-sm placeholder-surface-500 outline-none transition-colors"
          />
          <textarea
            placeholder="Description (optional)"
            value={form.description}
            onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            rows={2}
            className="w-full px-4 py-2.5 bg-surface-800 border border-surface-700 focus:border-brand-500 rounded-lg text-surface-100 text-sm placeholder-surface-500 outline-none transition-colors resize-none"
          />
          <div className="flex gap-3">
            <select
              value={form.status}
              onChange={e => setForm(f => ({ ...f, status: e.target.value as Status }))}
              className="px-3 py-2 bg-surface-800 border border-surface-700 rounded-lg text-surface-300 text-sm outline-none"
            >
              <option value="todo">To Do</option>
              <option value="in-progress">In Progress</option>
              <option value="done">Done</option>
            </select>
            <select
              value={form.priority}
              onChange={e => setForm(f => ({ ...f, priority: e.target.value as Priority }))}
              className="px-3 py-2 bg-surface-800 border border-surface-700 rounded-lg text-surface-300 text-sm outline-none"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
            <div className="flex-1" />
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-surface-400 hover:text-surface-200 text-sm transition-colors">Cancel</button>
            <button type="submit" disabled={saving} className="px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50">
              {saving ? 'Saving…' : 'Add Task'}
            </button>
          </div>
        </form>
      )}

      {/* Filter tabs */}
      <div className="flex gap-1 bg-surface-900 border border-surface-800 rounded-lg p-1 w-fit">
        {(['all', 'todo', 'in-progress', 'done'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded text-xs font-medium transition-all ${filter === f ? 'bg-brand-500 text-white' : 'text-surface-400 hover:text-surface-200'}`}
          >
            {f === 'all' ? 'All' : STATUS_CONFIG[f].label}
          </button>
        ))}
      </div>

      {/* Task list */}
      {loading ? (
        <div className="space-y-3">
          {[1,2,3].map(i => <div key={i} className="skeleton h-16 w-full" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-surface-500">
          <CheckCheck size={40} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm">No tasks yet. Create your first one!</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((task, i) => {
            const sc = STATUS_CONFIG[task.status];
            const pc = PRIORITY_CONFIG[task.priority];
            const StatusIcon = sc.icon;
            return (
              <div
                key={task.id}
                className="flex items-start gap-4 bg-surface-900 border border-surface-800 hover:border-surface-700 rounded-xl px-4 py-3.5 transition-all animate-fade-in group"
                style={{ animationDelay: `${i * 40}ms` }}
              >
                <button onClick={() => cycleStatus(task)} className={`mt-0.5 ${sc.color} hover:scale-110 transition-transform shrink-0`} title="Cycle status">
                  <StatusIcon size={18} />
                </button>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium ${task.status === 'done' ? 'line-through text-surface-500' : 'text-surface-100'}`}>{task.title}</p>
                  {task.description && <p className="text-surface-500 text-xs mt-0.5 truncate">{task.description}</p>}
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className={`text-xs font-medium ${pc.color}`}>{pc.label}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${sc.bg} ${sc.color}`}>{sc.label}</span>
                  <button
                    onClick={() => deleteTask(task.id)}
                    className="text-surface-600 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
