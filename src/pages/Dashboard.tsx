import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';
import {
  Zap, LayoutDashboard, CheckSquare, GitBranch, Calendar, BookOpen,
  Link2, LogOut, Menu, X, ChevronRight, User,
} from 'lucide-react';
import TasksPage from './TasksPage';
import WorkflowsPage from './WorkflowsPage';
import AgendasPage from './AgendasPage';
import KnowledgePage from './KnowledgePage';
import ResourcesPage from './ResourcesPage';
import HomePage from './HomePage';

const NAV = [
  { id: 'home',      label: 'Overview',   icon: LayoutDashboard },
  { id: 'tasks',     label: 'Tasks',      icon: CheckSquare },
  { id: 'workflows', label: 'Workflows',  icon: GitBranch },
  { id: 'agendas',   label: 'Agendas',    icon: Calendar },
  { id: 'knowledge', label: 'Knowledge',  icon: BookOpen },
  { id: 'resources', label: 'Resources',  icon: Link2 },
] as const;

type PageId = typeof NAV[number]['id'];

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [page, setPage] = useState<PageId>('home');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    toast.success('Signed out');
  };

  const PageComponent = {
    home: HomePage,
    tasks: TasksPage,
    workflows: WorkflowsPage,
    agendas: AgendasPage,
    knowledge: KnowledgePage,
    resources: ResourcesPage,
  }[page];

  const avatar = user?.photoURL;
  const initials = (user?.displayName || user?.email || 'U').slice(0, 2).toUpperCase();

  return (
    <div className="flex h-screen bg-surface-950 overflow-hidden">
      {/* Sidebar */}
      <aside
        className={`
          fixed lg:relative inset-y-0 left-0 z-40
          w-64 bg-surface-900 border-r border-surface-800
          flex flex-col transition-transform duration-300
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 h-16 border-b border-surface-800 shrink-0">
          <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center">
            <Zap size={16} className="text-white" />
          </div>
          <span className="font-display text-lg font-bold text-surface-50 tracking-tight">Streamline</span>
          <button onClick={() => setSidebarOpen(false)} className="ml-auto lg:hidden text-surface-500 hover:text-surface-300">
            <X size={18} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          {NAV.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => { setPage(id); setSidebarOpen(false); }}
              className={`
                w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group
                ${page === id
                  ? 'bg-brand-500/15 text-brand-400'
                  : 'text-surface-400 hover:text-surface-100 hover:bg-surface-800'}
              `}
            >
              <Icon size={16} className={page === id ? 'text-brand-400' : 'text-surface-500 group-hover:text-surface-300'} />
              {label}
              {page === id && <ChevronRight size={14} className="ml-auto text-brand-400" />}
            </button>
          ))}
        </nav>

        {/* User */}
        <div className="p-3 border-t border-surface-800 shrink-0">
          <div className="flex items-center gap-3 px-2 py-2">
            {avatar
              ? <img src={avatar} alt="" className="w-8 h-8 rounded-full object-cover" />
              : <div className="w-8 h-8 rounded-full bg-brand-500/20 flex items-center justify-center text-brand-400 text-xs font-semibold">{initials}</div>
            }
            <div className="flex-1 min-w-0">
              <p className="text-surface-100 text-sm font-medium truncate">{user?.displayName || 'User'}</p>
              <p className="text-surface-500 text-xs truncate">{user?.email}</p>
            </div>
            <button
              onClick={handleLogout}
              title="Sign out"
              className="text-surface-500 hover:text-surface-200 transition-colors p-1 rounded"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>

      {/* Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar */}
        <header className="h-16 border-b border-surface-800 flex items-center px-6 gap-4 shrink-0 bg-surface-950">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-surface-400 hover:text-surface-200">
            <Menu size={20} />
          </button>
          <h1 className="font-display text-lg font-semibold text-surface-50 capitalize">
            {NAV.find(n => n.id === page)?.label}
          </h1>
        </header>

        <div className="flex-1 overflow-y-auto">
          <PageComponent />
        </div>
      </main>
    </div>
  );
}
