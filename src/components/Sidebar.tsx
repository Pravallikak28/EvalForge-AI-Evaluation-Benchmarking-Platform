import React from 'react';
import {
  BarChart3,
  Play,
  BookOpen,
  Layers,
  Terminal,
  Trophy,
  AlertOctagon,
  Sparkles,
  FileText,
  Coins,
  Award
} from 'lucide-react';

interface SidebarProps {
  activePage: string;
  onPageChange: (page: string) => void;
  failureCount: number;
}

export default function Sidebar({ activePage, onPageChange, failureCount }: SidebarProps) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'playground', label: 'Prompt Playground', icon: <Play className="w-4 h-4 text-emerald-400" /> },
    { id: 'lab', label: 'Prompt Lab', icon: <BookOpen className="w-4 h-4 text-blue-400" /> },
    { id: 'eval', label: 'Evaluation Engine', icon: <Layers className="w-4 h-4 text-purple-400" /> },
    { id: 'comparison', label: 'Prompt Comparison', icon: <Terminal className="w-4 h-4 text-teal-400" /> },
    { id: 'benchmarks', label: 'Benchmark Suites', icon: <Trophy className="w-4 h-4 text-amber-400" /> },
    { id: 'analytics', label: 'Analytics', icon: <BarChart3 className="w-4 h-4 text-indigo-400" /> },
    {
      id: 'failures',
      label: 'Failure Explorer',
      icon: <AlertOctagon className="w-4 h-4 text-rose-400" />,
      badge: failureCount > 0 ? failureCount : undefined
    },
    { id: 'reviewer', label: 'AI Prompt Reviewer', icon: <Sparkles className="w-4 h-4 text-pink-400" /> },
    { id: 'cost', label: 'Cost Dashboard', icon: <Coins className="w-4 h-4 text-indigo-400" /> },
    { id: 'leaderboards', label: 'Leaderboards', icon: <Award className="w-4 h-4 text-amber-400" /> },
    { id: 'reports', label: 'Reports', icon: <FileText className="w-4 h-4 text-sky-400" /> }
  ];

  return (
    <div id="app-sidebar" className="w-60 bg-[#09090B] border-r border-white/5 flex flex-col justify-between h-full text-zinc-300">
      {/* Platform Logo */}
      <div className="h-14 flex items-center px-6 border-b border-white/5">
        <div className="flex items-center gap-2.5">
          <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-purple-600 rounded flex items-center justify-center">
            <div className="w-2.5 h-2.5 bg-white rotate-45 rounded-sm"></div>
          </div>
          <div>
            <span className="font-semibold tracking-tight text-white text-sm">EvalForge</span>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        <div className="text-[10px] uppercase tracking-wider text-zinc-500 font-bold px-3 py-2">Workspace</div>
        {navItems.map(item => {
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              id={`sidebar-link-${item.id}`}
              onClick={() => onPageChange(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-sm transition-all duration-150 ${
                isActive
                  ? 'bg-zinc-800/50 text-white font-medium'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-900/30'
              }`}
            >
              <div className="flex items-center gap-3">
                {item.icon}
                <span>{item.label}</span>
              </div>
              {item.badge !== undefined && (
                <span className="bg-rose-500/10 text-rose-400 text-[10px] font-semibold px-2 py-0.5 rounded-full border border-rose-500/20">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Profile Section */}
      <div className="p-4 border-t border-white/5 bg-[#111216]/20">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-xs border border-blue-500/10">
            PK
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-medium text-zinc-200 truncate font-sans">pravallikak2016</div>
            <div className="text-[10px] text-zinc-500 truncate italic">Pro Developer</div>
          </div>
        </div>
        <div className="mt-3 text-[10px] text-zinc-500 font-mono text-center flex items-center justify-center gap-1">
          Press <kbd className="bg-zinc-900 text-zinc-400 px-1.5 py-0.5 rounded border border-white/5">⌘K</kbd> for Command Menu
        </div>
      </div>
    </div>
  );
}
