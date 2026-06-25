import React, { useState, useEffect, useRef } from 'react';
import { Search, Terminal, Play, BookOpen, Layers, BarChart3, AlertOctagon, Sparkles, FileText, Settings2, Trash2 } from 'lucide-react';

interface CommandItem {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  icon: React.ReactNode;
  action: () => void;
  shortcut?: string[];
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (page: string) => void;
  onTriggerQuickRun?: () => void;
  onClearData?: () => void;
}

export default function CommandPalette({
  isOpen,
  onClose,
  onNavigate,
  onTriggerQuickRun,
  onClearData
}: CommandPaletteProps) {
  const [search, setSearch] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const items: CommandItem[] = [
    { id: 'nav-dash', title: 'Go to Dashboard', subtitle: 'View system health & performance metrics', category: 'Navigation', icon: <BarChart3 className="w-4 h-4" />, action: () => onNavigate('dashboard') },
    { id: 'nav-play', title: 'Go to Prompt Playground', subtitle: 'Interactive prompt engineering sandbox', category: 'Navigation', icon: <Play className="w-4 h-4 text-emerald-400" />, action: () => onNavigate('playground'), shortcut: ['P', 'G'] },
    { id: 'nav-lab', title: 'Go to Prompt Lab', subtitle: 'Manage prompt templates & version history', category: 'Navigation', icon: <BookOpen className="w-4 h-4 text-blue-400" />, action: () => onNavigate('lab') },
    { id: 'nav-eval', title: 'Go to Evaluation Engine', subtitle: 'Inspect detailed grading dimension scores', category: 'Navigation', icon: <Layers className="w-4 h-4 text-purple-400" />, action: () => onNavigate('eval') },
    { id: 'nav-comp', title: 'Go to Prompt Comparison', subtitle: 'Compare prompt variations side-by-side', category: 'Navigation', icon: <Terminal className="w-4 h-4" />, action: () => onNavigate('comparison') },
    { id: 'nav-bench', title: 'Go to Benchmark Suites', subtitle: 'Run reusable test suites and view leaderboards', category: 'Navigation', icon: <Terminal className="w-4 h-4 text-amber-400" />, action: () => onNavigate('benchmarks') },
    { id: 'nav-analytics', title: 'Go to Analytics & Trends', subtitle: 'Inspect latency, cost & hallucination graphs', category: 'Navigation', icon: <BarChart3 className="w-4 h-4 text-indigo-400" />, action: () => onNavigate('analytics') },
    { id: 'nav-failures', title: 'Go to Failure Explorer', subtitle: 'Investigate failed runs with AI insights', category: 'Navigation', icon: <AlertOctagon className="w-4 h-4 text-rose-400" />, action: () => onNavigate('failures') },
    { id: 'nav-reviewer', title: 'Go to AI Prompt Reviewer', subtitle: 'Optimize prompts with Gemini suggestions', category: 'Navigation', icon: <Sparkles className="w-4 h-4 text-pink-400" />, action: () => onNavigate('reviewer') },
    { id: 'nav-reports', title: 'Go to Evaluation Reports', subtitle: 'Generate and export markdown or JSON audits', category: 'Navigation', icon: <FileText className="w-4 h-4" />, action: () => onNavigate('reports') },
    { id: 'action-run', title: 'Execute Active Prompt', subtitle: 'Run the current editor prompt in the playground', category: 'Actions', icon: <Play className="w-4 h-4 text-emerald-400" />, action: () => { onNavigate('playground'); if (onTriggerQuickRun) onTriggerQuickRun(); } },
    { id: 'action-clear', title: 'Reset Platform Database', subtitle: 'Clear evaluation runs and templates from storage', category: 'System', icon: <Trash2 className="w-4 h-4 text-rose-500" />, action: () => { if (onClearData) onClearData(); } }
  ];

  const filtered = items.filter(
    item =>
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.subtitle.toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase())
  );

  useEffect(() => {
    if (isOpen) {
      setSearch('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => (prev + 1) % Math.max(1, filtered.length));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => (prev - 1 + filtered.length) % Math.max(1, filtered.length));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filtered[selectedIndex]) {
          filtered[selectedIndex].action();
          onClose();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filtered, selectedIndex]);

  if (!isOpen) return null;

  return (
    <div id="command-palette-overlay" className="fixed inset-0 bg-[#000000aa] backdrop-blur-md z-50 flex items-start justify-center pt-[10vh]">
      <div
        ref={containerRef}
        id="command-palette-modal"
        className="w-full max-w-2xl bg-[#111216] border border-[#272832] rounded-xl shadow-2xl overflow-hidden text-gray-200"
        onClick={e => e.stopPropagation()}
      >
        {/* Search header */}
        <div className="flex items-center gap-3 px-4 py-4 border-b border-[#272832]">
          <Search className="w-5 h-5 text-gray-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            className="w-full bg-transparent text-gray-100 placeholder-gray-500 focus:outline-none text-base"
            placeholder="Type a command or page name..."
            value={search}
            onChange={e => {
              setSearch(e.target.value);
              setSelectedIndex(0);
            }}
          />
          <div className="text-[10px] bg-gray-800 text-gray-400 px-2 py-1 rounded border border-gray-700 font-mono">
            ESC
          </div>
        </div>

        {/* Results list */}
        <div className="max-h-[350px] overflow-y-auto py-2">
          {filtered.length === 0 ? (
            <div className="px-4 py-8 text-center text-gray-500 text-sm">
              No matching commands or navigation routes found.
            </div>
          ) : (
            filtered.map((item, index) => {
              const isActive = index === selectedIndex;
              return (
                <div
                  key={item.id}
                  id={`cmd-item-${item.id}`}
                  className={`flex items-center justify-between px-4 py-3 cursor-pointer transition-colors ${
                    isActive ? 'bg-blue-600/15 border-l-2 border-blue-500 text-white' : 'hover:bg-gray-800/40'
                  }`}
                  onClick={() => {
                    item.action();
                    onClose();
                  }}
                  onMouseEnter={() => setSelectedIndex(index)}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`p-1.5 rounded ${isActive ? 'bg-blue-600/30 text-blue-400' : 'bg-gray-800 text-gray-400'}`}>
                      {item.icon}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold truncate">{item.title}</div>
                      <div className="text-xs text-gray-400 truncate">{item.subtitle}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 pl-3">
                    <span className="text-[10px] bg-gray-900/80 text-gray-500 px-2 py-0.5 rounded uppercase tracking-wider font-mono">
                      {item.category}
                    </span>
                    {item.shortcut && (
                      <div className="flex gap-1">
                        {item.shortcut.map(key => (
                          <kbd
                            key={key}
                            className="text-[10px] bg-gray-800 text-gray-400 px-1.5 py-0.5 rounded border border-gray-700 font-mono"
                          >
                            {key}
                          </kbd>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Command palette footer */}
        <div className="bg-[#09090B] px-4 py-2 border-t border-[#272832] flex items-center justify-between text-[11px] text-gray-500 font-mono">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <span className="text-gray-400">↑↓</span> to navigate
            </span>
            <span className="flex items-center gap-1">
              <span className="text-gray-400">Enter</span> to select
            </span>
          </div>
          <div>
            EvalForge ⌘K CLI
          </div>
        </div>
      </div>
    </div>
  );
}
