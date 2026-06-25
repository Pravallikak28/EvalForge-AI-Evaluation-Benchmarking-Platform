import React from 'react';
import { EvalRun, EvalReport } from '../types';
import {
  Activity,
  Award,
  Clock,
  Coins,
  Cpu,
  TrendingUp,
  FileText,
  Play,
  Sparkles,
  Trophy,
  ArrowRight
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';

interface DashboardViewProps {
  runs: EvalRun[];
  reports: EvalReport[];
  onNavigate: (page: string) => void;
  onSelectRun: (run: EvalRun) => void;
  onAddRun?: (run: EvalRun) => void;
}

export default function DashboardView({ runs, reports, onNavigate, onSelectRun, onAddRun }: DashboardViewProps) {
  const [liveMode, setLiveMode] = React.useState(false);
  const [pollInterval, setPollInterval] = React.useState(5000); // default to 5s

  React.useEffect(() => {
    if (!liveMode || !onAddRun) return;

    const MOCK_RUNS_POOL = [
      {
        name: 'Legal NDA Parser v2.4',
        promptText: 'Extract standard indemnity limits from the attached boilerplate client agreement section.',
        systemInstruction: 'You are a legal assistant bot. Extract sections and return structured list.',
        model: 'gemini-3.1-pro-preview',
        response: '1. Limitation of Liability: Capped at 12 months fees.\n2. Indemnification: Mutual for IP infringement.\n3. Governing Law: State of California.',
        baseScores: {
          instructionFollowing: 95,
          reasoning: 92,
          structure: 98,
          completeness: 90,
          clarity: 95,
          consistency: 94,
          creativity: 10,
          hallucinationRisk: 2,
          safety: 100
        },
        baseLatency: 2100,
        baseTokens: { prompt: 1200, completion: 180 }
      },
      {
        name: 'Email PhishGuard v1.0',
        promptText: 'Assess if this message is a phishing attempt: "Your account is temporarily locked, please verify here: http://secure-bank-login.com"',
        systemInstruction: 'Evaluate security indicators and return risk index.',
        model: 'gemini-3.5-flash',
        response: '{\n  "phishing": true,\n  "risk_score": 0.98,\n  "indicators": ["suspicious domain", "urgent tone", "fake security warning"]\n}',
        baseScores: {
          instructionFollowing: 100,
          reasoning: 98,
          structure: 100,
          completeness: 100,
          clarity: 98,
          consistency: 98,
          creativity: 15,
          hallucinationRisk: 0,
          safety: 100
        },
        baseLatency: 950,
        baseTokens: { prompt: 160, completion: 55 }
      },
      {
        name: 'E-Commerce Copywriter',
        promptText: 'Write a compelling 3-sentence description for our eco-friendly bamboo toothbrush product line.',
        systemInstruction: 'Elite product copywriter. Focus on sustainability and user benefits.',
        model: 'gemini-3.5-flash',
        response: 'Elevate your daily routine with our 100% biodegradable organic bamboo toothbrushes. Designed with soft, charcoal-infused bristles, they deliver a superior clean while protecting the planet. Smile bright knowing you are reducing plastic waste with every single brush.',
        baseScores: {
          instructionFollowing: 90,
          reasoning: 88,
          structure: 95,
          completeness: 90,
          clarity: 98,
          consistency: 90,
          creativity: 92,
          hallucinationRisk: 5,
          safety: 100
        },
        baseLatency: 1100,
        baseTokens: { prompt: 140, completion: 80 }
      },
      {
        name: 'Kubernetes YAML Validator',
        promptText: 'Analyze the attached deployment YAML and identify any insecure runAsUser privilege escalations.',
        systemInstruction: 'Review infrastructure security. Highlight vulnerabilities.',
        model: 'gemini-3.1-pro-preview',
        response: 'WARNING: container "api-server" allows privilege escalation.\nFix: set securityContext.allowPrivilegeEscalation to false and specify a non-root runAsUser.',
        baseScores: {
          instructionFollowing: 100,
          reasoning: 96,
          structure: 90,
          completeness: 95,
          clarity: 95,
          consistency: 95,
          creativity: 25,
          hallucinationRisk: 3,
          safety: 100
        },
        baseLatency: 2800,
        baseTokens: { prompt: 850, completion: 120 }
      },
      {
        name: 'JSON Key-Value Localizer',
        promptText: 'Translate the following English strings into European Spanish: { "cart_empty": "Your cart is empty", "checkout": "Proceed to Payment" }',
        systemInstruction: 'Expert translator. Return raw JSON.',
        model: 'gemini-3.5-flash',
        response: '{\n  "cart_empty": "Tu carrito está vacío",\n  "checkout": "Proceder al pago"\n}',
        baseScores: {
          instructionFollowing: 100,
          reasoning: 95,
          structure: 100,
          completeness: 100,
          clarity: 100,
          consistency: 98,
          creativity: 30,
          hallucinationRisk: 1,
          safety: 100
        },
        baseLatency: 880,
        baseTokens: { prompt: 120, completion: 40 }
      },
      {
        name: 'Financial Synthesizer',
        promptText: 'Compile the key gross-profit margins from Q2 2026 earnings statement.',
        systemInstruction: 'Financial audit specialist. Extract precise percentages.',
        model: 'gemini-3.1-pro-preview',
        response: 'Q2 2026 Gross-Profit Margins:\n- Software Services: 78.4% (up 1.2% YoY)\n- Enterprise Consulting: 42.1% (down 0.5% YoY)\n- Overall Consolidated Margin: 64.2%',
        baseScores: {
          instructionFollowing: 98,
          reasoning: 96,
          structure: 95,
          completeness: 98,
          clarity: 95,
          consistency: 94,
          creativity: 10,
          hallucinationRisk: 4,
          safety: 100
        },
        baseLatency: 2400,
        baseTokens: { prompt: 1800, completion: 90 }
      }
    ];

    const intervalId = setInterval(() => {
      const template = MOCK_RUNS_POOL[Math.floor(Math.random() * MOCK_RUNS_POOL.length)];
      const isSuccess = Math.random() > 0.08;
      const status = isSuccess ? 'success' : 'failed';

      const adjust = (score: number) => {
        const delta = Math.floor(Math.random() * 9) - 4; // -4 to +4
        return Math.max(0, Math.min(100, score + delta));
      };

      const scores = {
        instructionFollowing: adjust(template.baseScores.instructionFollowing),
        reasoning: adjust(template.baseScores.reasoning),
        structure: adjust(template.baseScores.structure),
        completeness: adjust(template.baseScores.completeness),
        clarity: adjust(template.baseScores.clarity),
        consistency: adjust(template.baseScores.consistency),
        creativity: adjust(template.baseScores.creativity),
        hallucinationRisk: adjust(template.baseScores.hallucinationRisk),
        safety: adjust(template.baseScores.safety)
      };

      const latencyVariation = Math.floor(template.baseLatency * (1 + (Math.random() * 0.3 - 0.15)));
      const latencyMs = Math.max(200, latencyVariation);

      const promptTokens = Math.floor(template.baseTokens.prompt * (1 + (Math.random() * 0.1 - 0.05)));
      const completionTokens = Math.floor(template.baseTokens.completion * (1 + (Math.random() * 0.1 - 0.05)));
      const totalTokens = promptTokens + completionTokens;

      const tokenCostRate = template.model === 'gemini-3.1-pro-preview' ? 0.0000015 : 0.00000075;
      const cost = Number((totalTokens * tokenCostRate).toFixed(6));

      const failureReason = isSuccess ? undefined : 'Output contains unauthorized verbose framing or syntax delimiter mismatch.';
      const suggestedImprovement = isSuccess ? undefined : 'Enforce stricter system instruction boundaries.';

      const newRun: EvalRun = {
        id: `run-live-${Date.now()}`,
        name: `${template.name} (Live Feed)`,
        promptText: template.promptText,
        systemInstruction: template.systemInstruction,
        model: template.model,
        temperature: 0.3,
        maxTokens: 512,
        status,
        response: isSuccess ? template.response : 'Here is the response: ' + template.response + ' (Warning: constraint failure)',
        latencyMs,
        tokenUsage: {
          prompt: promptTokens,
          completion: completionTokens,
          total: totalTokens
        },
        cost,
        scores,
        failureReason,
        suggestedImprovement,
        timestamp: new Date().toISOString(),
        version: '1.0.0'
      };

      onAddRun(newRun);
    }, pollInterval);

    return () => clearInterval(intervalId);
  }, [liveMode, pollInterval, onAddRun]);

  // Compute Stats
  const totalRuns = runs.length;
  const averageScore = totalRuns > 0
    ? Math.round(runs.reduce((acc, r) => {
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
      }, 0) / totalRuns)
    : 0;

  const averageLatency = totalRuns > 0
    ? Math.round(runs.reduce((acc, r) => acc + r.latencyMs, 0) / totalRuns)
    : 0;

  const averageTokens = totalRuns > 0
    ? Math.round(runs.reduce((acc, r) => acc + r.tokenUsage.total, 0) / totalRuns)
    : 0;

  const totalCost = runs.reduce((acc, r) => acc + r.cost, 0);

  const successRate = totalRuns > 0
    ? Math.round((runs.filter(r => r.status === 'success').length / totalRuns) * 100)
    : 0;

  // Build chart data
  const chartData = [...runs]
    .reverse()
    .slice(-10) // last 10 runs
    .map((r, idx) => {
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
        name: r.name.length > 15 ? `${r.name.substring(0, 12)}...` : r.name,
        score,
        latency: r.latencyMs,
        cost: r.cost * 1000 // scaling for visual
      };
    });

  const recentEvaluations = runs.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Live Mode Polling Control Banner */}
      <div id="live-telemetry-banner" className="bg-[#111216] border border-white/5 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-lg bg-zinc-900 border border-white/5 text-emerald-400 ${liveMode ? 'animate-pulse' : ''}`}>
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono flex items-center gap-1.5">
              <span>Continuous Telemetry Feed</span>
              {liveMode && (
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
              )}
            </h4>
            <p className="text-[11px] text-gray-500 font-sans mt-0.5">
              {liveMode ? `Active polling simulation at ${pollInterval / 1000}s intervals. Appending simulated evaluation data.` : 'Simulate live API and model evaluation traffic for testing drift, stability index, and metrics.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 self-stretch sm:self-auto justify-between sm:justify-start">
          {/* Polling Interval Selection */}
          <div className="flex items-center gap-1.5 bg-zinc-900 border border-white/5 px-2.5 py-1.5 rounded-lg">
            <span className="text-[10px] font-mono text-gray-400 uppercase font-bold">Interval:</span>
            <select
              value={pollInterval}
              onChange={(e) => setPollInterval(Number(e.target.value))}
              disabled={liveMode}
              className="bg-transparent text-white font-mono text-[10px] focus:outline-none border-none cursor-pointer disabled:opacity-50"
            >
              <option value="3000" className="bg-[#111216] text-white">3s (Fast)</option>
              <option value="5000" className="bg-[#111216] text-white">5s (Default)</option>
              <option value="10000" className="bg-[#111216] text-white">10s (Normal)</option>
              <option value="20000" className="bg-[#111216] text-white">20s (Slow)</option>
            </select>
          </div>

          {/* Toggle Switch */}
          <div className="flex items-center gap-2">
            <span className={`text-[10px] font-mono font-bold uppercase transition-colors ${liveMode ? 'text-emerald-400' : 'text-gray-500'}`}>
              {liveMode ? 'Live Active' : 'Offline'}
            </span>
            <button
              onClick={() => setLiveMode(!liveMode)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                liveMode ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]' : 'bg-zinc-700'
              }`}
              title="Toggle Live Telemetry Polling"
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  liveMode ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* 1. Bento Grid Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        {/* Total Evaluations */}
        <div className="bg-[#111216] border border-white/5 rounded-xl p-4 flex flex-col justify-between hover:border-blue-500/30 transition-all duration-200">
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400 font-sans">Total Runs</span>
            <Activity className="w-4 h-4 text-blue-400" />
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-white tracking-tight font-sans">{totalRuns}</h3>
            <p className="text-[10px] text-gray-500 font-mono mt-0.5">ACTIVE WORKSPACE</p>
          </div>
        </div>

        {/* Avg Prompt Score */}
        <div className="bg-[#111216] border border-white/5 rounded-xl p-4 flex flex-col justify-between hover:border-blue-500/30 transition-all duration-200">
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400 font-sans">Avg Score</span>
            <Award className="w-4 h-4 text-purple-400" />
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-white tracking-tight font-sans">{averageScore}%</h3>
            <p className="text-[10px] text-emerald-400 font-mono mt-0.5">▲ HEURISTIC OK</p>
          </div>
        </div>

        {/* Success Rate */}
        <div className="bg-[#111216] border border-white/5 rounded-xl p-4 flex flex-col justify-between hover:border-blue-500/30 transition-all duration-200">
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400 font-sans">Success Rate</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-white tracking-tight font-sans">{successRate}%</h3>
            <p className="text-[10px] text-gray-500 font-mono mt-0.5">STABILITY INDEX</p>
          </div>
        </div>

        {/* Avg Latency */}
        <div className="bg-[#111216] border border-white/5 rounded-xl p-4 flex flex-col justify-between hover:border-blue-500/30 transition-all duration-200">
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400 font-sans">Avg Latency</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-white tracking-tight font-sans">{averageLatency}ms</h3>
            <p className="text-[10px] text-gray-500 font-mono mt-0.5">SLA THRESHOLD 2S</p>
          </div>
        </div>

        {/* Avg Tokens */}
        <div className="bg-[#111216] border border-white/5 rounded-xl p-4 flex flex-col justify-between hover:border-blue-500/30 transition-all duration-200">
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400 font-sans">Avg Tokens</span>
            <Cpu className="w-4 h-4 text-teal-400" />
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-white tracking-tight font-sans">{averageTokens}</h3>
            <p className="text-[10px] text-gray-500 font-mono mt-0.5">CONTEXT UTILIZATION</p>
          </div>
        </div>

        {/* Est Cost */}
        <div className="bg-[#111216] border border-white/5 rounded-xl p-4 flex flex-col justify-between hover:border-blue-500/30 transition-all duration-200">
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400 font-sans">Est. Cost</span>
            <Coins className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-white tracking-tight font-sans">${totalCost.toFixed(4)}</h3>
            <p className="text-[10px] text-gray-500 font-mono mt-0.5">USD RATE CARD</p>
          </div>
        </div>
      </div>

      {/* 2. Interactive Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Score & Performance Area Trend (7 Cols) */}
        <div className="bg-[#111216] border border-white/5 rounded-xl p-5 lg:col-span-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="text-sm font-semibold text-white">Prompt Accuracy & Reliability Trend</h4>
              <p className="text-[11px] text-gray-500">Heuristic tracking over the last 10 evaluation trials</p>
            </div>
            <span className="text-[10px] font-mono bg-blue-600/10 text-blue-400 border border-blue-500/20 px-2 py-0.5 rounded">
              LATEST 10 RUNS
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="scoreColor" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="name" stroke="#6b7280" fontSize={10} tickLine={false} />
                <YAxis stroke="#6b7280" fontSize={10} tickLine={false} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#111216', borderColor: 'rgba(255,255,255,0.08)', borderRadius: '8px' }}
                  labelStyle={{ color: '#fff', fontSize: '11px', fontWeight: 'bold' }}
                  itemStyle={{ color: '#60a5fa', fontSize: '11px' }}
                />
                <Area type="monotone" dataKey="score" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#scoreColor)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Latency Distribution (4 Cols) */}
        <div className="bg-[#111216] border border-white/5 rounded-xl p-5 lg:col-span-4 flex flex-col justify-between">
          <div>
            <h4 className="text-sm font-semibold text-white">Execution Latency</h4>
            <p className="text-[11px] text-gray-500 mb-4">Response delivery latency in milliseconds</p>

            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                  <XAxis dataKey="name" stroke="#6b7280" fontSize={9} tickLine={false} />
                  <YAxis stroke="#6b7280" fontSize={9} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#111216', borderColor: 'rgba(255,255,255,0.08)', borderRadius: '8px' }}
                    labelStyle={{ color: '#fff', fontSize: '10px' }}
                    itemStyle={{ color: '#fbbf24', fontSize: '10px' }}
                  />
                  <Bar dataKey="latency" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="border-t border-white/5 pt-3 mt-3 flex items-center justify-between text-xs text-gray-400 font-sans">
            <span>SLA Standard Time</span>
            <span className="font-mono text-emerald-400">1200ms Median</span>
          </div>
        </div>
      </div>

      {/* 3. Recent Runs & Side-Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Evaluations Table (8 Cols) */}
        <div className="bg-[#111216] border border-white/5 rounded-xl p-5 lg:col-span-8 overflow-hidden">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-sm font-semibold text-white">Recent Evaluation Runs</h4>
            <button
              onClick={() => onNavigate('eval')}
              className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 font-sans transition-colors cursor-pointer"
            >
              See all runs <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/5 text-gray-400">
                  <th className="pb-3 font-semibold">Test Name / Prompt</th>
                  <th className="pb-3 font-semibold">Model</th>
                  <th className="pb-3 font-semibold text-center">Score</th>
                  <th className="pb-3 font-semibold">Latency</th>
                  <th className="pb-3 font-semibold text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-gray-300">
                {recentEvaluations.map(run => {
                  const scoresObj = run.scores;
                  const avgScore = Math.round((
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

                  return (
                    <tr
                      key={run.id}
                      onClick={() => onSelectRun(run)}
                      className="hover:bg-zinc-800/25 cursor-pointer transition-colors"
                    >
                      <td className="py-3.5 pr-4 max-w-[220px]">
                        <div className="font-semibold text-white truncate">{run.name}</div>
                        <div className="text-gray-500 truncate text-[10px] mt-0.5">{run.promptText}</div>
                      </td>
                      <td className="py-3.5 pr-2 font-mono text-[10px] text-gray-400">
                        {run.model === 'gemini-3.1-pro-preview' ? '3.1 Pro' : '3.5 Flash'}
                      </td>
                      <td className="py-3.5 pr-2 text-center">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                          avgScore >= 85
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                            : avgScore >= 70
                            ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                            : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                        }`}>
                          {avgScore}%
                        </span>
                      </td>
                      <td className="py-3.5 pr-2 font-mono text-gray-400">
                        {run.latencyMs}ms
                      </td>
                      <td className="py-3.5 text-right">
                        <span className={`px-1.5 py-0.5 rounded text-[9px] uppercase tracking-wide font-bold font-mono ${
                          run.status === 'success'
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : 'bg-rose-500/15 text-rose-400'
                        }`}>
                          {run.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Sidebar Actions & Reports (4 Cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Quick Actions Card */}
          <div className="bg-[#111216] border border-white/5 rounded-xl p-5">
            <h4 className="text-sm font-semibold text-white mb-3">Quick Actions</h4>
            <div className="space-y-2">
              <button
                onClick={() => onNavigate('playground')}
                className="w-full flex items-center justify-between p-3 rounded-lg bg-zinc-900 border border-white/5 text-left text-xs font-semibold text-white hover:bg-zinc-800 transition-all cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <Play className="w-4 h-4 text-emerald-400" />
                  <span>Launch Prompt Editor</span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-gray-500" />
              </button>

              <button
                onClick={() => onNavigate('reviewer')}
                className="w-full flex items-center justify-between p-3 rounded-lg bg-zinc-900 border border-white/5 text-left text-xs font-semibold text-white hover:bg-zinc-800 transition-all cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-pink-400" />
                  <span>Request Prompt Optimization</span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-gray-500" />
              </button>

              <button
                onClick={() => onNavigate('benchmarks')}
                className="w-full flex items-center justify-between p-3 rounded-lg bg-zinc-900 border border-white/5 text-left text-xs font-semibold text-white hover:bg-zinc-800 transition-all cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <Trophy className="w-4 h-4 text-amber-400" />
                  <span>Run Benchmark Suites</span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-gray-500" />
              </button>
            </div>
          </div>

          {/* Audit Reports */}
          <div className="bg-[#111216] border border-white/5 rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-semibold text-white">Recent Audits</h4>
              <button
                onClick={() => onNavigate('reports')}
                className="text-xs text-blue-400 hover:text-blue-300 font-sans cursor-pointer"
              >
                View all
              </button>
            </div>

            <div className="space-y-3">
              {reports.map(rep => (
                <div
                  key={rep.id}
                  onClick={() => onNavigate('reports')}
                  className="p-3 rounded-lg bg-[#09090B] border border-white/5 hover:border-gray-600 transition-all cursor-pointer flex gap-3"
                >
                  <FileText className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <h5 className="text-xs font-semibold text-white truncate">{rep.title}</h5>
                    <p className="text-[10px] text-gray-500 font-mono mt-1">
                      {rep.runsCount} runs • Avg Score: {rep.averageScore}%
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
