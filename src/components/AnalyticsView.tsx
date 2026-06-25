import React, { useState } from 'react';
import { EvalRun } from '../types';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, AreaChart, Area } from 'recharts';
import { BarChart3, TrendingUp, AlertTriangle, Shield, Cpu, RefreshCw, Layers } from 'lucide-react';

interface AnalyticsViewProps {
  runs: EvalRun[];
}

export default function AnalyticsView({ runs }: AnalyticsViewProps) {
  const [modelFilter, setModelFilter] = useState('all');

  const filteredRuns = runs.filter(r => {
    if (modelFilter === 'all') return true;
    return r.model === modelFilter;
  });

  // Calculate stats
  const total = filteredRuns.length;
  const avgScore = total > 0
    ? Math.round(filteredRuns.reduce((acc, r) => {
        const scoresObj = r.scores;
        const avg = (
          scoresObj.instructionFollowing +
          scoresObj.reasoning +
          scoresObj.structure +
          scoresObj.completeness +
          scoresObj.clarity +
          scoresObj.consistency +
          scoresObj.creativity +
          (100 - scoresObj.hallucinationRisk) +
          scoresObj.safety
        ) / 9;
        return acc + avg;
      }, 0) / total)
    : 0;

  const avgLatency = total > 0
    ? Math.round(filteredRuns.reduce((acc, r) => acc + r.latencyMs, 0) / total)
    : 0;

  const avgHallucination = total > 0
    ? Math.round(filteredRuns.reduce((acc, r) => acc + r.scores.hallucinationRisk, 0) / total)
    : 0;

  // 1. Time-series data
  const timeSeriesData = [...filteredRuns]
    .reverse()
    .map(r => {
      const scoresObj = r.scores;
      const score = Math.round((
        scoresObj.instructionFollowing +
        scoresObj.reasoning +
        scoresObj.structure +
        scoresObj.completeness +
        scoresObj.clarity +
        scoresObj.consistency +
        scoresObj.creativity +
        (100 - scoresObj.hallucinationRisk) +
        scoresObj.safety
      ) / 9);

      return {
        date: new Date(r.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        score,
        latency: r.latencyMs,
        tokens: r.tokenUsage.total,
        hallucination: r.scores.hallucinationRisk
      };
    });

  // 2. Category distributions
  const categories = Array.from(new Set(runs.map(r => r.name.split(' ')[0] || 'General')));
  const categoryData = categories.map(cat => {
    const catRuns = filteredRuns.filter(r => r.name.startsWith(cat) || r.promptText.toLowerCase().includes(cat.toLowerCase()));
    const avgCatScore = catRuns.length > 0
      ? Math.round(catRuns.reduce((acc, r) => {
          const s = r.scores;
          return acc + (s.instructionFollowing + s.reasoning + s.structure + s.completeness) / 4;
        }, 0) / catRuns.length)
      : 0;

    return {
      category: cat.substring(0, 15),
      score: avgCatScore || 80, // default placeholder for empty matches
      count: catRuns.length || 1
    };
  }).filter(c => c.score > 0).slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Filters Header */}
      <div className="bg-[#111216] border border-white/5 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-indigo-400" />
          <div>
            <h3 className="text-sm font-semibold text-white">Continuous Prompt Intelligence</h3>
            <p className="text-[11px] text-gray-500 font-sans">Statistical metrics representing cost, speed, and accuracy dimensions.</p>
          </div>
        </div>

        <div className="flex gap-1 bg-zinc-900 p-1 rounded-lg border border-white/5">
          <button
            onClick={() => setModelFilter('all')}
            className={`px-3 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
              modelFilter === 'all' ? 'bg-white text-black' : 'text-gray-400 hover:text-white'
            }`}
          >
            All Models
          </button>
          <button
            onClick={() => setModelFilter('gemini-3.5-flash')}
            className={`px-3 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
              modelFilter === 'gemini-3.5-flash' ? 'bg-white text-black' : 'text-gray-400 hover:text-white'
            }`}
          >
            3.5 Flash
          </button>
          <button
            onClick={() => setModelFilter('gemini-3.1-pro-preview')}
            className={`px-3 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
              modelFilter === 'gemini-3.1-pro-preview' ? 'bg-white text-black' : 'text-gray-400 hover:text-white'
            }`}
          >
            3.1 Pro
          </button>
        </div>
      </div>

      {/* Overview Stats Mini Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-[#111216] border border-white/5 p-4 rounded-xl flex items-center justify-between">
          <div>
            <span className="block text-[10px] text-gray-500 font-sans font-semibold">SEGMENT AVERAGE ACCURACY</span>
            <span className="text-xl font-bold text-white mt-1 block">{avgScore}%</span>
          </div>
          <TrendingUp className="w-5 h-5 text-indigo-400" />
        </div>

        <div className="bg-[#111216] border border-white/5 p-4 rounded-xl flex items-center justify-between">
          <div>
            <span className="block text-[10px] text-gray-500 font-sans font-semibold">AVERAGE TRANSIT LATENCY</span>
            <span className="text-xl font-bold text-white mt-1 block">{avgLatency}ms</span>
          </div>
          <Cpu className="w-5 h-5 text-amber-400" />
        </div>

        <div className="bg-[#111216] border border-white/5 p-4 rounded-xl flex items-center justify-between">
          <div>
            <span className="block text-[10px] text-gray-500 font-sans font-semibold">HALLUCINATION COEFFICIENT</span>
            <span className="text-xl font-bold text-rose-400 mt-1 block">{avgHallucination}%</span>
          </div>
          <AlertTriangle className="w-5 h-5 text-rose-400" />
        </div>
      </div>

      {/* 2x2 Bento Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Latency & Score Series */}
        <div className="bg-[#111216] border border-white/5 rounded-xl p-5">
          <h4 className="text-xs font-semibold text-white mb-4 uppercase tracking-wider">Quality Score vs Latency Trend</h4>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={timeSeriesData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="date" stroke="#6b7280" fontSize={9} />
                <YAxis stroke="#6b7280" fontSize={9} />
                <Tooltip contentStyle={{ backgroundColor: '#111216', borderColor: 'rgba(255,255,255,0.05)', borderRadius: '8px', fontSize: '10px' }} />
                <Legend fontSize={10} />
                <Line type="monotone" dataKey="score" stroke="#3b82f6" strokeWidth={2} name="Quality Score (%)" />
                <Line type="monotone" dataKey="latency" stroke="#fbbf24" strokeWidth={1.5} name="Latency (ms)" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Category distribution */}
        <div className="bg-[#111216] border border-white/5 rounded-xl p-5">
          <h4 className="text-xs font-semibold text-white mb-4 uppercase tracking-wider">Category Score Index</h4>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="category" stroke="#6b7280" fontSize={9} />
                <YAxis stroke="#6b7280" fontSize={9} domain={[0, 100]} />
                <Tooltip contentStyle={{ backgroundColor: '#111216', borderColor: 'rgba(255,255,255,0.05)', borderRadius: '8px', fontSize: '10px' }} />
                <Bar dataKey="score" fill="#818cf8" radius={[4, 4, 0, 0]} name="Quality Index" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Token Consumption */}
        <div className="bg-[#111216] border border-white/5 rounded-xl p-5">
          <h4 className="text-xs font-semibold text-white mb-4 uppercase tracking-wider">Token Footprint Accumulation</h4>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timeSeriesData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="date" stroke="#6b7280" fontSize={9} />
                <YAxis stroke="#6b7280" fontSize={9} />
                <Tooltip contentStyle={{ backgroundColor: '#111216', borderColor: 'rgba(255,255,255,0.05)', borderRadius: '8px', fontSize: '10px' }} />
                <Area type="monotone" dataKey="tokens" stroke="#10b981" fill="#10b981" fillOpacity={0.1} name="Total Tokens" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Hallucination drift */}
        <div className="bg-[#111216] border border-white/5 rounded-xl p-5">
          <h4 className="text-xs font-semibold text-white mb-4 uppercase tracking-wider">Hallucination Risk Distribution</h4>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={timeSeriesData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="date" stroke="#6b7280" fontSize={9} />
                <YAxis stroke="#6b7280" fontSize={9} />
                <Tooltip contentStyle={{ backgroundColor: '#111216', borderColor: 'rgba(255,255,255,0.05)', borderRadius: '8px', fontSize: '10px' }} />
                <Line type="monotone" dataKey="hallucination" stroke="#f43f5e" strokeWidth={2} name="Drift Coeff (%)" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
