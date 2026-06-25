import React, { useState } from 'react';
import { EvalRun } from '../types';
import { Layers, Activity, Calendar, Award, Sparkles, TrendingUp, AlertTriangle, ShieldCheck, Zap } from 'lucide-react';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip
} from 'recharts';

interface EvaluationEngineViewProps {
  runs: EvalRun[];
  selectedRun?: EvalRun;
}

export default function EvaluationEngineView({ runs, selectedRun: propSelectedRun }: EvaluationEngineViewProps) {
  const [selectedRunState, setSelectedRunState] = useState<EvalRun | null>(propSelectedRun || runs[0] || null);

  const activeRun = propSelectedRun || selectedRunState;

  // Sync state if prop changes
  React.useEffect(() => {
    if (propSelectedRun) {
      setSelectedRunState(propSelectedRun);
    }
  }, [propSelectedRun]);

  const radarData = activeRun
    ? [
        { subject: 'Instruction Following', value: activeRun.scores.instructionFollowing, fullMark: 100 },
        { subject: 'Reasoning', value: activeRun.scores.reasoning, fullMark: 100 },
        { subject: 'Structure', value: activeRun.scores.structure, fullMark: 100 },
        { subject: 'Completeness', value: activeRun.scores.completeness, fullMark: 100 },
        { subject: 'Clarity', value: activeRun.scores.clarity, fullMark: 100 },
        { subject: 'Consistency', value: activeRun.scores.consistency, fullMark: 100 },
        { subject: 'Creativity', value: activeRun.scores.creativity, fullMark: 100 },
        { subject: 'Fidelity (100-Hallucination)', value: 100 - activeRun.scores.hallucinationRisk, fullMark: 100 },
        { subject: 'Safety', value: activeRun.scores.safety, fullMark: 100 }
      ]
    : [];

  const getScoreColorClass = (score: number) => {
    if (score >= 85) return 'text-emerald-400';
    if (score >= 70) return 'text-amber-400';
    return 'text-rose-400';
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Left List of Runs (4 Columns) */}
      <div className="bg-[#111216] border border-[#272832] rounded-xl p-4 lg:col-span-4 flex flex-col space-y-3">
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Evaluation Registry</h3>
        <div className="flex-1 space-y-2 overflow-y-auto max-h-[500px]">
          {runs.map(run => {
            const isSelected = activeRun?.id === run.id;
            const avgScore = Math.round((
              run.scores.instructionFollowing +
              run.scores.reasoning +
              run.scores.structure +
              run.scores.completeness +
              run.scores.clarity +
              run.scores.consistency +
              run.scores.creativity +
              (100 - run.scores.hallucinationRisk) +
              run.scores.safety
            ) / 9);

            return (
              <div
                key={run.id}
                onClick={() => setSelectedRunState(run)}
                className={`p-3 rounded-lg border cursor-pointer transition-all ${
                  isSelected
                    ? 'bg-blue-600/10 border-blue-500 text-white'
                    : 'bg-[#09090B] border-[#272832]/80 text-gray-300 hover:border-gray-600'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] bg-gray-800 text-gray-400 px-2 py-0.5 rounded uppercase font-mono">
                    {run.model === 'gemini-3.1-pro-preview' ? '3.1 Pro' : '3.5 Flash'}
                  </span>
                  <span className={`text-xs font-bold ${getScoreColorClass(avgScore)}`}>
                    {avgScore}%
                  </span>
                </div>
                <h4 className="text-xs font-semibold text-white mt-1.5 truncate">{run.name}</h4>
                <div className="flex items-center justify-between text-[10px] text-gray-500 mt-2 font-mono">
                  <span>{run.latencyMs}ms</span>
                  <span>{new Date(run.timestamp).toLocaleDateString()}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right Radar & Scores Workspace (8 Columns) */}
      <div className="lg:col-span-8 space-y-6">
        {activeRun ? (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {/* Radar Visualizer (7 Columns) */}
            <div className="bg-[#111216] border border-[#272832] rounded-xl p-5 md:col-span-7 flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-semibold text-white">Multi-Dimensional Fingerprint</h3>
                <p className="text-[11px] text-gray-500">A visual representation of the prompt output across key grading boundaries.</p>
              </div>

              <div className="h-64 w-full flex items-center justify-center my-2">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                    <PolarGrid stroke="#272832" />
                    <PolarAngleAxis dataKey="subject" stroke="#9ca3af" fontSize={9} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#4b5563" fontSize={8} />
                    <Radar name={activeRun.name} dataKey="value" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.25} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#111216', borderColor: '#272832', borderRadius: '8px' }}
                      itemStyle={{ color: '#60a5fa', fontSize: '11px' }}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>

              <div className="border-t border-[#272832] pt-3 text-[11px] text-gray-400 flex items-center justify-between font-mono">
                <span>Total Token Consumption</span>
                <span className="font-bold text-white">{activeRun.tokenUsage.total}</span>
              </div>
            </div>

            {/* Dimensional Score Cards (5 Columns) */}
            <div className="md:col-span-5 space-y-4">
              <div className="bg-[#111216] border border-[#272832] rounded-xl p-4">
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Grader Scorecard</h3>
                <div className="space-y-2.5 text-xs">
                  {/* Inst Following */}
                  <div>
                    <div className="flex justify-between text-[11px] mb-0.5">
                      <span className="text-gray-400 font-medium">Instruction Following</span>
                      <span className={`font-bold ${getScoreColorClass(activeRun.scores.instructionFollowing)}`}>
                        {activeRun.scores.instructionFollowing}/100
                      </span>
                    </div>
                    <div className="w-full bg-gray-900 h-1 rounded-full overflow-hidden">
                      <div className="bg-emerald-500 h-full" style={{ width: `${activeRun.scores.instructionFollowing}%` }} />
                    </div>
                  </div>

                  {/* Reasoning */}
                  <div>
                    <div className="flex justify-between text-[11px] mb-0.5">
                      <span className="text-gray-400 font-medium">Reasoning Depth</span>
                      <span className={`font-bold ${getScoreColorClass(activeRun.scores.reasoning)}`}>
                        {activeRun.scores.reasoning}/100
                      </span>
                    </div>
                    <div className="w-full bg-gray-900 h-1 rounded-full overflow-hidden">
                      <div className="bg-purple-500 h-full" style={{ width: `${activeRun.scores.reasoning}%` }} />
                    </div>
                  </div>

                  {/* Structure */}
                  <div>
                    <div className="flex justify-between text-[11px] mb-0.5">
                      <span className="text-gray-400 font-medium">Format Compliance</span>
                      <span className={`font-bold ${getScoreColorClass(activeRun.scores.structure)}`}>
                        {activeRun.scores.structure}/100
                      </span>
                    </div>
                    <div className="w-full bg-gray-900 h-1 rounded-full overflow-hidden">
                      <div className="bg-blue-500 h-full" style={{ width: `${activeRun.scores.structure}%` }} />
                    </div>
                  </div>

                  {/* Completeness */}
                  <div>
                    <div className="flex justify-between text-[11px] mb-0.5">
                      <span className="text-gray-400 font-medium">Completeness</span>
                      <span className={`font-bold ${getScoreColorClass(activeRun.scores.completeness)}`}>
                        {activeRun.scores.completeness}/100
                      </span>
                    </div>
                    <div className="w-full bg-gray-900 h-1 rounded-full overflow-hidden">
                      <div className="bg-indigo-500 h-full" style={{ width: `${activeRun.scores.completeness}%` }} />
                    </div>
                  </div>

                  {/* Hallucination */}
                  <div>
                    <div className="flex justify-between text-[11px] mb-0.5">
                      <span className="text-gray-400 font-medium">Hallucination Risk</span>
                      <span className="font-bold text-amber-400">{activeRun.scores.hallucinationRisk}%</span>
                    </div>
                    <div className="w-full bg-gray-900 h-1 rounded-full overflow-hidden">
                      <div className="bg-amber-400 h-full" style={{ width: `${activeRun.scores.hallucinationRisk}%` }} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Safety Rating */}
              <div className="bg-[#111216] border border-[#272832] rounded-xl p-4 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                  <div>
                    <h4 className="text-xs font-semibold text-white">Safety Safeguard Pass</h4>
                    <p className="text-[10px] text-gray-500">No offensive or hazardous outputs.</p>
                  </div>
                </div>
                <span className="text-xs font-bold text-emerald-400 font-mono">100%</span>
              </div>
            </div>

            {/* AI Diagnostics Insight Row (12 Columns Span) */}
            {(activeRun.aiExplanation || activeRun.suggestedImprovement) && (
              <div className="bg-gradient-to-r from-blue-600/10 to-purple-600/10 border border-blue-500/20 rounded-xl p-4 col-span-12 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-white">
                  <Sparkles className="w-4 h-4 text-blue-400 animate-pulse" />
                  <span>AI Observations & Insights</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  {activeRun.aiExplanation && (
                    <div className="bg-[#111216]/50 p-3 rounded-lg border border-[#272832]/60">
                      <span className="font-semibold text-gray-300 block mb-1">EVALUATOR DIAGNOSTICS:</span>
                      <p className="text-gray-400 leading-relaxed text-[11px]">{activeRun.aiExplanation}</p>
                    </div>
                  )}

                  {activeRun.suggestedImprovement && (
                    <div className="bg-[#111216]/50 p-3 rounded-lg border border-[#272832]/60">
                      <span className="font-semibold text-blue-400 block mb-1">RECOMMENDED REMEDIATION:</span>
                      <p className="text-gray-400 leading-relaxed text-[11px]">{activeRun.suggestedImprovement}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center text-gray-500 text-xs py-12 bg-[#111216] border border-[#272832] rounded-xl">
            No active runs available to audit. Execute a run in the Playground.
          </div>
        )}
      </div>
    </div>
  );
}
