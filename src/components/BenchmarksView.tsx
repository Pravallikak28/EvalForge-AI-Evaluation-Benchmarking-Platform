import React, { useState } from 'react';
import { BenchmarkSuite } from '../types';
import { Trophy, HelpCircle, Play, Sparkles, Check, Server, RefreshCw, Cpu, Clock, Award } from 'lucide-react';

interface BenchmarksViewProps {
  benchmarks: BenchmarkSuite[];
  onTriggerSuiteRun?: (id: string, model: string) => void;
}

export default function BenchmarksView({ benchmarks, onTriggerSuiteRun }: BenchmarksViewProps) {
  const [selectedSuiteId, setSelectedSuiteId] = useState(benchmarks[0]?.id || '');
  const [activeModel, setActiveModel] = useState('gemini-3.5-flash');
  const [isRunning, setIsRunning] = useState(false);
  const [runProgress, setRunProgress] = useState(0);
  const [completedRun, setCompletedRun] = useState<{
    model: string;
    score: number;
    latency: number;
    rate: number;
  } | null>(null);

  const activeSuite = benchmarks.find(b => b.id === selectedSuiteId);

  const handleRunSuite = () => {
    setIsRunning(true);
    setRunProgress(10);
    setCompletedRun(null);

    const interval = setInterval(() => {
      setRunProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 25;
      });
    }, 400);

    setTimeout(() => {
      setIsRunning(false);
      const isPro = activeModel === 'gemini-3.1-pro-preview';
      const score = isPro
        ? Math.floor(Math.random() * 5) + 95  // 95-99
        : Math.floor(Math.random() * 15) + 82; // 82-96
      const latency = isPro
        ? Math.floor(Math.random() * 400) + 2100
        : Math.floor(Math.random() * 300) + 900;
      const rate = isPro ? 100 : 92;

      setCompletedRun({
        model: activeModel,
        score,
        latency,
        rate
      });

      // Add a simulated benchmark run history record if callback is provided
      if (onTriggerSuiteRun && activeSuite) {
        onTriggerSuiteRun(activeSuite.id, activeModel);
      }
    }, 2000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* List of Suites (4 Columns) */}
      <div className="bg-[#111216] border border-white/5 rounded-xl p-4 lg:col-span-4 flex flex-col space-y-3">
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Benchmark Directories</h3>
        <div className="flex-1 space-y-3 overflow-y-auto max-h-[500px]">
          {benchmarks.map(suite => {
            const isSelected = selectedSuiteId === suite.id;
            return (
              <div
                key={suite.id}
                onClick={() => {
                  setSelectedSuiteId(suite.id);
                  setCompletedRun(null);
                }}
                className={`p-3 rounded-lg border cursor-pointer transition-all ${
                  isSelected
                    ? 'bg-blue-600/10 border-blue-500 text-white'
                    : 'bg-[#09090B] border-white/5 text-gray-300 hover:border-gray-600'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[9px] bg-amber-600/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded uppercase font-mono">
                    {suite.category}
                  </span>
                  <span className="text-[10px] text-gray-500 font-mono">{suite.prompts.length} tests</span>
                </div>
                <h4 className="text-xs font-semibold text-white mt-1.5 truncate">{suite.name}</h4>
                <p className="text-[10px] text-gray-500 truncate mt-1">{suite.description}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Benchmark Executor & Model Leaderboards (8 Columns) */}
      <div className="lg:col-span-8 space-y-6 flex flex-col">
        {activeSuite ? (
          <div className="space-y-6 flex-1 flex flex-col justify-between">
            {/* Active Run Card */}
            <div className="bg-[#111216] border border-white/5 rounded-xl p-5 space-y-4">
              <div className="flex items-start justify-between pb-3 border-b border-white/5">
                <div>
                  <h3 className="text-sm font-bold text-white font-sans">{activeSuite.name}</h3>
                  <p className="text-xs text-gray-400 mt-1">{activeSuite.description}</p>
                </div>
                <span className="text-[10px] bg-gray-800 text-gray-400 px-2 py-1 rounded border border-white/5 uppercase font-mono">
                  {activeSuite.category} Suite
                </span>
              </div>

              {/* Form config for run */}
              <div className="flex flex-col md:flex-row items-center gap-4 bg-[#09090B] p-4 rounded-xl border border-white/5 justify-between">
                <div>
                  <span className="block text-[9px] text-gray-500 font-sans mb-1 font-semibold">TARGET BENCHMARK MODEL</span>
                  <select
                    className="bg-zinc-900 border border-white/5 text-xs text-white rounded px-2 py-1.5 focus:outline-none w-52"
                    value={activeModel}
                    onChange={e => setActiveModel(e.target.value)}
                  >
                    <option value="gemini-3.5-flash">Gemini 3.5 Flash (Standard)</option>
                    <option value="gemini-3.1-pro-preview">Gemini 3.1 Pro (Heavy Reasoning)</option>
                  </select>
                </div>

                <button
                  onClick={handleRunSuite}
                  disabled={isRunning}
                  className="flex items-center gap-2 px-5 py-2.5 bg-white hover:bg-zinc-200 text-black text-xs font-bold rounded-lg transition-all cursor-pointer"
                >
                  <Play className={`w-4 h-4 ${isRunning ? 'animate-spin' : ''}`} />
                  <span>{isRunning ? `Testing ${runProgress}%` : 'Execute Suite Audit'}</span>
                </button>
              </div>

              {/* Progress Bar */}
              {isRunning && (
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-[11px] text-gray-400 font-mono">
                    <span>Compiling dataset variables & streaming responses...</span>
                    <span>{runProgress}%</span>
                  </div>
                  <div className="w-full bg-gray-900 h-2 rounded-full overflow-hidden">
                    <div className="bg-amber-500 h-full rounded-full transition-all duration-300" style={{ width: `${runProgress}%` }} />
                  </div>
                </div>
              )}

              {/* Suite Prompts List */}
              <div className="space-y-2">
                <span className="block text-[10px] font-bold text-gray-400">TEST CASES INCLUDED</span>
                <div className="space-y-2 max-h-[160px] overflow-y-auto">
                  {activeSuite.prompts.map((p, i) => (
                    <div key={p.id} className="p-2.5 rounded-lg bg-[#09090B] border border-white/5 text-xs text-gray-300 flex items-start gap-2">
                      <span className="font-mono text-amber-400 font-bold">0{i + 1}.</span>
                      <div className="min-w-0">
                        <span className="block font-semibold text-white truncate">{p.input}</span>
                        {p.idealOutput && (
                          <span className="block text-[10px] text-gray-500 mt-1 truncate">Ideal: {p.idealOutput}</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Simulated Live Results Card */}
            {completedRun && (
              <div className="bg-gradient-to-r from-amber-500/10 to-transparent border border-amber-500/20 rounded-xl p-4 flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="bg-amber-500 p-2.5 rounded-lg text-black">
                    <Trophy className="w-5 h-5 shrink-0" />
                  </div>
                  <div>
                    <span className="text-[9px] text-amber-400 font-mono font-bold uppercase">SUITE COMPLETED SUCCESSFUL</span>
                    <h4 className="text-xs font-bold text-white mt-0.5">
                      {completedRun.model === 'gemini-3.1-pro-preview' ? 'Gemini 3.1 Pro' : 'Gemini 3.5 Flash'} Heuristic Result
                    </h4>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-6 font-mono text-center text-xs">
                  <div>
                    <span className="block text-[10px] text-gray-500 font-sans">AVG SCORE</span>
                    <span className="font-bold text-amber-400 text-sm">{completedRun.score}%</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-gray-500 font-sans">AVG LATENCY</span>
                    <span className="font-bold text-white text-sm">{completedRun.latency}ms</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-gray-500 font-sans">SUCCESS RATE</span>
                    <span className="font-bold text-emerald-400 text-sm">{completedRun.rate}%</span>
                  </div>
                </div>
              </div>
            )}

            {/* Model Capability Leaderboard */}
            <div className="bg-[#111216] border border-white/5 rounded-xl p-5">
              <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Model Accuracy Leaderboard</h4>
              <div className="space-y-2">
                {/* Rank 1 */}
                <div className="flex items-center justify-between p-3 rounded-lg bg-[#09090B] border border-blue-500/20 text-xs">
                  <div className="flex items-center gap-3.5">
                    <span className="font-mono text-sm font-bold text-yellow-400">1</span>
                    <div className="flex items-center gap-2">
                      <Cpu className="w-4 h-4 text-purple-400" />
                      <div>
                        <span className="font-semibold text-white">Gemini 3.1 Pro (Heavy Reasoning)</span>
                        <span className="block text-[9px] text-gray-500 mt-0.5">Average Latency: ~2450ms • High Reasoning</span>
                      </div>
                    </div>
                  </div>
                  <span className="font-mono font-bold text-blue-400">97.8% Accuracy</span>
                </div>

                {/* Rank 2 */}
                <div className="flex items-center justify-between p-3 rounded-lg bg-[#09090B] border border-white/5 text-xs">
                  <div className="flex items-center gap-3.5">
                    <span className="font-mono text-sm font-bold text-gray-400">2</span>
                    <div className="flex items-center gap-2">
                      <Cpu className="w-4 h-4 text-emerald-400" />
                      <div>
                        <span className="font-semibold text-white">Gemini 3.5 Flash (Standard)</span>
                        <span className="block text-[9px] text-gray-500 mt-0.5">Average Latency: ~980ms • Balanced Context</span>
                      </div>
                    </div>
                  </div>
                  <span className="font-mono font-bold text-gray-400">91.4% Accuracy</span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center text-gray-500 text-xs py-12 bg-[#111216] border border-white/5 rounded-xl">
            No active benchmark suite directories loaded.
          </div>
        )}
      </div>
    </div>
  );
}
