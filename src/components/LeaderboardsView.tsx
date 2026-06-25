import React, { useState } from 'react';
import { EvalRun } from '../types';
import { Trophy, Medal, Zap, Coins, Award, Activity, Sparkles, TrendingUp, HelpCircle } from 'lucide-react';

interface LeaderboardsViewProps {
  runs: EvalRun[];
}

export default function LeaderboardsView({ runs }: LeaderboardsViewProps) {
  const [activeLeaderboard, setActiveLeaderboard] = useState<'score' | 'latency' | 'cost' | 'frequency' | 'improved'>('score');

  const totalRuns = runs.length;

  // Helper: calculate average score of a run
  const getAvgScore = (run: EvalRun) => {
    const s = run.scores;
    return Math.round((
      s.instructionFollowing +
      s.reasoning +
      s.structure +
      s.completeness +
      s.clarity +
      s.consistency +
      s.creativity +
      (100 - s.hallucinationRisk) +
      s.safety
    ) / 9);
  };

  // Group runs by their unique prompt name
  const groupedByName = runs.reduce((acc, run) => {
    if (!acc[run.name]) {
      acc[run.name] = [];
    }
    acc[run.name].push(run);
    return acc;
  }, {} as Record<string, EvalRun[]>);

  // 1. Highest Scoring Prompts
  const highestScoringLeaderboard = Object.entries(groupedByName).map(([name, group]) => {
    const totalScore = group.reduce((sum, r) => sum + getAvgScore(r), 0);
    const avgScore = Math.round(totalScore / group.length);
    return { name, value: avgScore, unit: '%', count: group.length, model: group[0].model };
  }).sort((a, b) => b.value - a.value).slice(0, 5);

  // 2. Fastest Responses (Lowest Latency, successful runs only)
  const fastestLeaderboard = Object.entries(groupedByName).map(([name, group]) => {
    const successRuns = group.filter(r => r.status === 'success');
    const totalLatency = successRuns.reduce((sum, r) => sum + r.latencyMs, 0);
    const avgLatency = successRuns.length > 0 ? Math.round(totalLatency / successRuns.length) : 9999;
    return { name, value: avgLatency, unit: 'ms', count: successRuns.length, model: group[0].model };
  }).filter(item => item.value < 9999).sort((a, b) => a.value - b.value).slice(0, 5);

  // 3. Lowest Cost Prompts
  const lowestCostLeaderboard = Object.entries(groupedByName).map(([name, group]) => {
    const totalCost = group.reduce((sum, r) => sum + r.cost, 0);
    const avgCost = totalCost / group.length;
    return { name, value: avgCost, unit: ' USD', count: group.length, model: group[0].model };
  }).sort((a, b) => a.value - b.value).slice(0, 5);

  // 4. Most Frequently Used Prompt
  const frequentlyUsedLeaderboard = Object.entries(groupedByName).map(([name, group]) => {
    return { name, value: group.length, unit: ' executions', count: group.length, model: group[0].model };
  }).sort((a, b) => b.value - a.value).slice(0, 5);

  // 5. Most Improved Prompt
  // Measures delta between earliest score and latest score for prompts with at least 2 runs
  const mostImprovedLeaderboard = Object.entries(groupedByName).map(([name, group]) => {
    if (group.length < 2) return null;
    const sortedByTime = [...group].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
    const initialScore = getAvgScore(sortedByTime[0]);
    const latestScore = getAvgScore(sortedByTime[sortedByTime.length - 1]);
    const delta = latestScore - initialScore;
    return { name, value: delta, unit: ' pts', count: group.length, initialScore, latestScore, model: group[0].model };
  }).filter(Boolean).map(x => x!).sort((a, b) => b.value - a.value).slice(0, 5);

  // Select current active list
  const getActiveList = () => {
    switch (activeLeaderboard) {
      case 'score': return { title: 'Highest Quality Prompts', icon: <Award className="w-5 h-5 text-purple-400" />, data: highestScoringLeaderboard, desc: 'Highest composite heuristic scores evaluated across 9 distinct core quality metrics.' };
      case 'latency': return { title: 'Lowest Latency Prompts', icon: <Zap className="w-5 h-5 text-emerald-400" />, data: fastestLeaderboard, desc: 'Most performant prompts with the fastest end-to-end network transit latencies.' };
      case 'cost': return { title: 'Lowest Cost Prompts', icon: <Coins className="w-5 h-5 text-indigo-400" />, data: lowestCostLeaderboard, desc: 'Prompt templates requiring the lowest token footprints and financial overhead.' };
      case 'frequency': return { title: 'Most Frequently Used Prompts', icon: <Activity className="w-5 h-5 text-blue-400" />, data: frequentlyUsedLeaderboard, desc: 'Workhorse prompts with the highest volume of execution trials in this session.' };
      case 'improved': return { title: 'Most Improved Prompts', icon: <TrendingUp className="w-5 h-5 text-pink-400" />, data: mostImprovedLeaderboard, desc: 'Prompt templates showing the greatest positive quality score delta between first and current runs.' };
    }
  };

  const activeData = getActiveList();

  const getRankBadge = (idx: number) => {
    if (idx === 0) return <Trophy className="w-5 h-5 text-amber-400 animate-bounce" />;
    if (idx === 1) return <Medal className="w-5 h-5 text-zinc-300" />;
    if (idx === 2) return <Medal className="w-5 h-5 text-amber-600" />;
    return <span className="w-5 h-5 rounded-full bg-zinc-800 text-zinc-400 text-xs font-bold flex items-center justify-center font-mono">{idx + 1}</span>;
  };

  return (
    <div className="space-y-6">
      {/* Intro Header banner */}
      <div className="bg-[#111216] border border-white/5 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <Trophy className="w-5 h-5 text-amber-400" />
          <div>
            <h3 className="text-sm font-bold text-white font-sans">Workspace Performance Leaderboards</h3>
            <p className="text-[11px] text-gray-500 font-medium font-sans">Compare, track, and rank prompt templates dynamically across latency, score, cost, and usage metrics.</p>
          </div>
        </div>

        <div className="text-[10px] font-mono bg-amber-400/10 border border-amber-500/20 text-amber-400 px-2.5 py-1 rounded font-bold uppercase">
          LIVE AUDIT RANKINGS
        </div>
      </div>

      {/* Tabs list */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
        {(['score', 'latency', 'cost', 'frequency', 'improved'] as const).map(tab => {
          const isActive = activeLeaderboard === tab;
          let label = 'Highest Score';
          let icon = <Award className="w-4 h-4" />;
          if (tab === 'latency') { label = 'Fastest Transit'; icon = <Zap className="w-4 h-4" />; }
          if (tab === 'cost') { label = 'Lowest Cost'; icon = <Coins className="w-4 h-4" />; }
          if (tab === 'frequency') { label = 'Volume Frequency'; icon = <Activity className="w-4 h-4" />; }
          if (tab === 'improved') { label = 'Most Improved'; icon = <TrendingUp className="w-4 h-4" />; }

          return (
            <button
              key={tab}
              onClick={() => setActiveLeaderboard(tab)}
              className={`flex items-center gap-2 justify-center p-3 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
                isActive
                  ? 'bg-zinc-800/60 border-zinc-500 text-white shadow-lg shadow-black/10'
                  : 'bg-zinc-900/40 border-white/5 text-gray-400 hover:text-white hover:bg-zinc-900/60'
              }`}
            >
              {icon}
              <span className="truncate">{label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Leaderboard Details Display */}
      <div className="bg-[#111216] border border-white/5 rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          {activeData.icon}
          <div>
            <h4 className="text-sm font-bold text-white font-sans">{activeData.title}</h4>
            <p className="text-xs text-gray-500 mt-0.5 font-sans">{activeData.desc}</p>
          </div>
        </div>

        <div className="space-y-2 pt-2">
          {activeData.data.length === 0 ? (
            <div className="text-center text-gray-500 text-xs py-12 bg-[#09090B] border border-white/5 rounded-lg font-sans">
              No metrics history available to populate rankings. Add execution trials in the Playground.
            </div>
          ) : (
            activeData.data.map((item, idx) => {
              // Custom coloring for score card formatting
              let scoreColor = 'text-white';
              if (activeLeaderboard === 'score') {
                const scoreVal = item.value as number;
                scoreColor = scoreVal >= 85 ? 'text-emerald-400' : scoreVal >= 70 ? 'text-amber-400' : 'text-rose-400';
              } else if (activeLeaderboard === 'latency') {
                const latVal = item.value as number;
                scoreColor = latVal < 1000 ? 'text-emerald-400' : latVal < 2000 ? 'text-amber-400' : 'text-rose-400';
              } else if (activeLeaderboard === 'improved') {
                const val = item.value as number;
                scoreColor = val > 0 ? 'text-emerald-400' : 'text-zinc-400';
              }

              return (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3.5 bg-[#09090B] border border-white/5 rounded-xl hover:border-zinc-700/60 transition-all group"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    {getRankBadge(idx)}
                    <div className="min-w-0">
                      <span className="font-bold text-white text-xs truncate block font-sans">{item.name}</span>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[9px] bg-zinc-800 text-zinc-400 px-1.5 py-0.5 rounded uppercase font-mono font-bold">
                          {item.model === 'gemini-3.1-pro-preview' ? '3.1 PRO' : '3.5 FLASH'}
                        </span>
                        <span className="text-[10px] text-gray-500 font-mono">
                          {item.count} total executions tracked
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className={`text-sm font-black font-mono tracking-tight ${scoreColor}`}>
                      {activeLeaderboard === 'cost' 
                        ? `$${(item.value as number).toFixed(5)}` 
                        : `${activeLeaderboard === 'improved' && (item.value as number) > 0 ? '+' : ''}${item.value}${item.unit}`}
                    </span>
                    
                    {activeLeaderboard === 'improved' && 'initialScore' in item && (
                      <span className="block text-[9px] text-gray-500 font-mono mt-0.5">
                        {(item as any).initialScore}% → {(item as any).latestScore}% delta
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Leaderboard Summary Insights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-[#111216] border border-white/5 rounded-xl p-4 flex gap-3.5 items-start">
          <div className="w-8 h-8 rounded-full bg-amber-500/10 text-amber-400 flex items-center justify-center border border-amber-500/20 shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h5 className="text-xs font-bold text-white uppercase tracking-wider font-sans">Gold Badge Champion</h5>
            <p className="text-[11px] text-gray-400 leading-relaxed mt-1 font-sans">
              {highestScoringLeaderboard.length > 0 
                ? `"${highestScoringLeaderboard[0].name}" is currently leading the composite quality score metrics with a stellar average of ${highestScoringLeaderboard[0].value}%.` 
                : 'No champion crowned yet. Run prompt audits to determine leader standings.'}
            </p>
          </div>
        </div>

        <div className="bg-[#111216] border border-white/5 rounded-xl p-4 flex gap-3.5 items-start">
          <div className="w-8 h-8 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20 shrink-0">
            <Zap className="w-4 h-4" />
          </div>
          <div>
            <h5 className="text-xs font-bold text-white uppercase tracking-wider font-sans">Fastest Pipeline Champion</h5>
            <p className="text-[11px] text-gray-400 leading-relaxed mt-1 font-sans">
              {fastestLeaderboard.length > 0 
                ? `"${fastestLeaderboard[0].name}" delivers the fastest successful outputs, registering a lightning-fast average latency of ${fastestLeaderboard[0].value}ms.` 
                : 'No performance stats collected. Complete run evaluations in the Prompt Playground.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
