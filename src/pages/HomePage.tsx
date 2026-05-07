import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { CheckSquare, GitBranch, Calendar, BookOpen, Link2, TrendingUp } from 'lucide-react';

const STAT_CARDS = [
  { label: 'Tasks',     icon: CheckSquare, color: 'text-blue-400',   bg: 'bg-blue-500/10',   desc: 'Track your work' },
  { label: 'Workflows', icon: GitBranch,   color: 'text-violet-400', bg: 'bg-violet-500/10', desc: 'Automate processes' },
  { label: 'Agendas',   icon: Calendar,    color: 'text-emerald-400',bg: 'bg-emerald-500/10',desc: 'Strategic planning' },
  { label: 'Knowledge', icon: BookOpen,    color: 'text-amber-400',  bg: 'bg-amber-500/10',  desc: 'Team wiki' },
  { label: 'Resources', icon: Link2,       color: 'text-rose-400',   bg: 'bg-rose-500/10',   desc: 'Shared links' },
];

export default function HomePage() {
  const { user } = useAuth();
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const name = user?.displayName?.split(' ')[0] || 'there';

  return (
    <div className="p-6 lg:p-8 space-y-8 animate-fade-in">
      {/* Greeting */}
      <div>
        <h2 className="font-display text-3xl font-bold text-surface-50 mb-1">
          {greeting}, {name} 👋
        </h2>
        <p className="text-surface-400">Here's your workspace at a glance.</p>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {STAT_CARDS.map(({ label, icon: Icon, color, bg, desc }, i) => (
          <div
            key={label}
            className="bg-surface-900 border border-surface-800 rounded-xl p-5 hover:border-surface-700 transition-all duration-200 animate-fade-in"
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <div className={`w-10 h-10 rounded-lg ${bg} flex items-center justify-center mb-4`}>
              <Icon size={18} className={color} />
            </div>
            <h3 className="font-display font-semibold text-surface-100 mb-1">{label}</h3>
            <p className="text-surface-500 text-sm">{desc}</p>
          </div>
        ))}
      </div>

      {/* Quick tips */}
      <div className="bg-surface-900 border border-surface-800 rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp size={16} className="text-brand-400" />
          <h3 className="font-display font-semibold text-surface-100">Getting started</h3>
        </div>
        <ul className="space-y-3">
          {[
            'Head to Tasks to create your first task and set a priority.',
            'Use Workflows to organize tasks into project-based collections.',
            'Document team knowledge in the Knowledge Base with Markdown.',
            'Save useful links in Resources for quick team access.',
          ].map((tip, i) => (
            <li key={i} className="flex items-start gap-3 text-sm text-surface-400">
              <span className="w-5 h-5 rounded-full bg-brand-500/15 text-brand-400 flex items-center justify-center text-xs font-semibold shrink-0 mt-0.5">{i + 1}</span>
              {tip}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
