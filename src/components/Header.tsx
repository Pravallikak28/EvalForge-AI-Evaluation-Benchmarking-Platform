import React, { useEffect, useState } from 'react';
import { Search, Keyboard, Sparkles, CheckCircle2, AlertCircle } from 'lucide-react';

interface HeaderProps {
  activePage: string;
  onSearchClick: () => void;
}

export default function Header({ activePage, onSearchClick }: HeaderProps) {
  const [apiKeyStatus, setApiKeyStatus] = useState<{ hasApiKey: boolean; loading: boolean }>({
    hasApiKey: false,
    loading: true
  });

  useEffect(() => {
    fetch('/api/health')
      .then(res => res.json())
      .then(data => {
        setApiKeyStatus({
          hasApiKey: data.hasApiKey,
          loading: false
        });
      })
      .catch(() => {
        setApiKeyStatus({
          hasApiKey: false,
          loading: false
        });
      });
  }, []);

  const getPageTitle = (page: string) => {
    switch (page) {
      case 'dashboard':
        return { title: 'Dashboard', tagline: 'Unified performance audit and cost metrics workspace.' };
      case 'playground':
        return { title: 'Prompt Playground', tagline: 'Author and run prompts through Gemini API and generate analytics.' };
      case 'lab':
        return { title: 'Prompt Lab', tagline: 'Organize prompt templates, categories, and version histories.' };
      case 'eval':
        return { title: 'Evaluation Engine', tagline: 'Multi-dimensional quality scoring and radar metrics profiling.' };
      case 'comparison':
        return { title: 'Prompt Comparison', tagline: 'Test prompt variations side-by-side to evaluate strengths and winners.' };
      case 'benchmarks':
        return { title: 'Benchmark Suites', tagline: 'Run standardized capability suites to stress-test prompts.' };
      case 'analytics':
        return { title: 'Analytics', tagline: 'Continuous intelligence over model latency, score drift, and token consumption.' };
      case 'failures':
        return { title: 'Failure Explorer', tagline: 'Audit failed evaluations and review actionable optimization recommendations.' };
      case 'reviewer':
        return { title: 'AI Prompt Reviewer', tagline: 'Deploy Gemini to critique prompts and recommend structured refinements.' };
      case 'reports':
        return { title: 'Reports', tagline: 'Export comprehensive quality scorecards in PDF, Markdown, or JSON.' };
      default:
        return { title: 'EvalForge', tagline: 'AI Evaluation & Benchmarking Platform.' };
    }
  };

  const { title, tagline } = getPageTitle(activePage);

  return (
    <header id="app-header" className="h-14 border-b border-white/5 bg-[#09090B] px-8 flex items-center justify-between text-zinc-300">
      {/* Title block */}
      <div className="flex items-center gap-4">
        <h2 className="text-sm font-medium text-white tracking-tight font-sans">
          {title} <span className="text-zinc-500 font-normal">/</span> <span className="text-zinc-400 font-normal text-xs">{tagline}</span>
        </h2>
        {activePage === 'dashboard' && (
          <span className="px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 text-[10px] font-medium border border-blue-500/20">Live</span>
        )}
      </div>

      {/* Quick Action Search & Tools */}
      <div className="flex items-center gap-4">
        {/* Search trigger */}
        <button
          onClick={onSearchClick}
          className="flex items-center gap-2 bg-zinc-900 border border-white/5 px-3 py-1.5 rounded-md text-xs text-zinc-400 hover:text-white transition-all cursor-pointer"
        >
          <Search className="w-3.5 h-3.5 text-zinc-500" />
          <span>Search...</span>
          <div className="flex gap-1 ml-1.5">
            <kbd className="bg-zinc-800 px-1.5 py-0.5 rounded border border-white/10 text-[9px] text-zinc-500">⌘</kbd>
            <kbd className="bg-zinc-800 px-1.5 py-0.5 rounded border border-white/10 text-[9px] text-zinc-500">K</kbd>
          </div>
        </button>

        {/* API connection indicator */}
        <div className="flex items-center gap-2 bg-zinc-900 border border-white/5 px-3 py-1.5 rounded-md text-xs">
          {apiKeyStatus.loading ? (
            <div className="w-1.5 h-1.5 rounded-full bg-zinc-500 animate-pulse" />
          ) : apiKeyStatus.hasApiKey ? (
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
              <span className="text-emerald-400 font-medium text-[10px]">GEMINI ACTIVE</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]" />
              <span className="text-amber-400 font-medium text-[10px]">GEMINI FALLBACK</span>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
