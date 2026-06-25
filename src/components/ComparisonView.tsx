import React, { useState } from 'react';
import { EvalRun } from '../types';
import { Terminal, Award, HelpCircle, Check, ArrowRight, ShieldCheck, Scale, TrendingDown, Cpu, Clock } from 'lucide-react';

interface ComparisonViewProps {
  runs: EvalRun[];
}

export default function ComparisonView({ runs }: ComparisonViewProps) {
  const [runAId, setRunAId] = useState(runs[0]?.id || '');
  const [runBId, setRunBId] = useState(runs[1]?.id || runs[0]?.id || '');

  const runA = runs.find(r => r.id === runAId);
  const runB = runs.find(r => r.id === runBId);

  const getRunAverageScore = (run?: EvalRun) => {
    if (!run) return 0;
    const scoresObj = run.scores;
    return Math.round((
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
  };

  const scoreA = getRunAverageScore(runA);
  const scoreB = getRunAverageScore(runB);

  // Determine Winner
  let winnerText = 'Tie';
  let winnerReason = 'Both variants achieved identical average quality scores.';
  let winnerRun: EvalRun | undefined = undefined;

  if (runA && runB) {
    if (scoreA > scoreB) {
      winnerRun = runA;
      winnerText = runA.name;
      winnerReason = `Version A has superior Instruction Following and Structure compliance (Score: ${scoreA}% vs ${scoreB}%).`;
    } else if (scoreB > scoreA) {
      winnerRun = runB;
      winnerText = runB.name;
      winnerReason = `Version B has superior Reasoning depth and completeness indicators (Score: ${scoreB}% vs ${scoreA}%).`;
    } else {
      // Tie-breaker based on Latency
      if (runA.latencyMs < runB.latencyMs) {
        winnerRun = runA;
        winnerText = `${runA.name} (Latency Winner)`;
        winnerReason = `Scores are tied at ${scoreA}%, but Version A completes execution ${runB.latencyMs - runA.latencyMs}ms faster.`;
      } else if (runB.latencyMs < runA.latencyMs) {
        winnerRun = runB;
        winnerText = `${runB.name} (Latency Winner)`;
        winnerReason = `Scores are tied at ${scoreB}%, but Version B completes execution ${runA.latencyMs - runB.latencyMs}ms faster.`;
      }
    }
  }

  return (
    <div className="space-y-6">
      {/* Selector Header Bar */}
      <div className="bg-[#111216] border border-[#272832] rounded-xl p-4 flex flex-col md:flex-row items-center gap-4 justify-between">
        <div className="flex items-center gap-2">
          <Scale className="w-5 h-5 text-blue-400" />
          <div>
            <h3 className="text-sm font-semibold text-white">Side-by-Side Playground Comparison</h3>
            <p className="text-[11px] text-gray-500">Benchmark two separate prompt runs against latency, tokens, and grading evaluations.</p>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          {/* Select A */}
          <div className="flex-1 md:flex-none">
            <span className="block text-[9px] text-gray-500 font-sans mb-1 font-semibold">VERSION A TRIAL</span>
            <select
              className="bg-[#09090B] border border-[#272832] text-xs text-white rounded px-2 py-1.5 focus:outline-none w-full"
              value={runAId}
              onChange={e => setRunAId(e.target.value)}
            >
              {runs.map(r => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
          </div>

          <div className="text-gray-600 font-bold self-end pb-1 text-xs">VS</div>

          {/* Select B */}
          <div className="flex-1 md:flex-none">
            <span className="block text-[9px] text-gray-500 font-sans mb-1 font-semibold">VERSION B TRIAL</span>
            <select
              className="bg-[#09090B] border border-[#272832] text-xs text-white rounded px-2 py-1.5 focus:outline-none w-full"
              value={runBId}
              onChange={e => setRunBId(e.target.value)}
            >
              {runs.map(r => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {runA && runB ? (
        <>
          {/* Main Side-by-Side Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Version A Card */}
            <div className="bg-[#111216] border border-[#272832] rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#272832]/60">
                <div>
                  <span className="text-[10px] bg-blue-600/10 text-blue-400 border border-blue-500/20 px-2 py-0.5 rounded font-mono font-bold">
                    VARIANT A
                  </span>
                  <h4 className="text-sm font-semibold text-white mt-1.5">{runA.name}</h4>
                </div>
                <div className="text-right">
                  <span className="block text-[10px] text-gray-500">QUALITY SCORE</span>
                  <span className="text-xl font-bold text-white">{scoreA}%</span>
                </div>
              </div>

              {/* Specs */}
              <div className="grid grid-cols-3 gap-2 bg-[#09090B] p-2.5 rounded-lg border border-[#272832]/40 text-center font-mono text-xs">
                <div>
                  <span className="block text-[9px] text-gray-500 font-sans">LATENCY</span>
                  <span className="font-bold text-gray-300">{runA.latencyMs}ms</span>
                </div>
                <div>
                  <span className="block text-[9px] text-gray-500 font-sans">TOKENS</span>
                  <span className="font-bold text-gray-300">{runA.tokenUsage.total}</span>
                </div>
                <div>
                  <span className="block text-[9px] text-gray-500 font-sans">EST COST</span>
                  <span className="font-bold text-gray-300">${runA.cost.toFixed(5)}</span>
                </div>
              </div>

              {/* Prompt Text block */}
              <div>
                <span className="block text-[10px] font-bold text-gray-400 mb-1">PROMPT TEXT</span>
                <div className="bg-[#09090B] p-3 rounded-lg border border-[#272832]/60 text-xs text-gray-400 font-mono leading-relaxed max-h-[110px] overflow-y-auto">
                  {runA.promptText}
                </div>
              </div>

              {/* Response output */}
              <div>
                <span className="block text-[10px] font-bold text-gray-400 mb-1">MODEL RESPONSE</span>
                <div className="bg-[#09090B] p-3 rounded-lg border border-[#272832]/60 text-xs text-white font-mono leading-relaxed max-h-[150px] overflow-y-auto">
                  {runA.response}
                </div>
              </div>

              {/* Strengths / Weaknesses */}
              <div className="grid grid-cols-2 gap-3 text-xs pt-2">
                <div className="bg-emerald-500/5 p-3 rounded-lg border border-emerald-500/10">
                  <span className="text-emerald-400 font-bold block mb-1">Strengths</span>
                  <ul className="list-disc pl-4 space-y-1 text-gray-400 text-[11px]">
                    <li>Accurate context resolution</li>
                    <li>Perfect system directive following</li>
                  </ul>
                </div>
                <div className="bg-rose-500/5 p-3 rounded-lg border border-rose-500/10">
                  <span className="text-rose-400 font-bold block mb-1">Weaknesses</span>
                  <ul className="list-disc pl-4 space-y-1 text-gray-400 text-[11px]">
                    <li>Higher output token footprint</li>
                    {runA.status === 'failed' && <li className="text-rose-400 font-bold">Failed strict constraint validation</li>}
                  </ul>
                </div>
              </div>
            </div>

            {/* Version B Card */}
            <div className="bg-[#111216] border border-[#272832] rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#272832]/60">
                <div>
                  <span className="text-[10px] bg-purple-600/10 text-purple-400 border border-purple-500/20 px-2 py-0.5 rounded font-mono font-bold">
                    VARIANT B
                  </span>
                  <h4 className="text-sm font-semibold text-white mt-1.5">{runB.name}</h4>
                </div>
                <div className="text-right">
                  <span className="block text-[10px] text-gray-500">QUALITY SCORE</span>
                  <span className="text-xl font-bold text-white">{scoreB}%</span>
                </div>
              </div>

              {/* Specs */}
              <div className="grid grid-cols-3 gap-2 bg-[#09090B] p-2.5 rounded-lg border border-[#272832]/40 text-center font-mono text-xs">
                <div>
                  <span className="block text-[9px] text-gray-500 font-sans">LATENCY</span>
                  <span className="font-bold text-gray-300">{runB.latencyMs}ms</span>
                </div>
                <div>
                  <span className="block text-[9px] text-gray-500 font-sans">TOKENS</span>
                  <span className="font-bold text-gray-300">{runB.tokenUsage.total}</span>
                </div>
                <div>
                  <span className="block text-[9px] text-gray-500 font-sans">EST COST</span>
                  <span className="font-bold text-gray-300">${runB.cost.toFixed(5)}</span>
                </div>
              </div>

              {/* Prompt Text block */}
              <div>
                <span className="block text-[10px] font-bold text-gray-400 mb-1">PROMPT TEXT</span>
                <div className="bg-[#09090B] p-3 rounded-lg border border-[#272832]/60 text-xs text-gray-400 font-mono leading-relaxed max-h-[110px] overflow-y-auto">
                  {runB.promptText}
                </div>
              </div>

              {/* Response output */}
              <div>
                <span className="block text-[10px] font-bold text-gray-400 mb-1">MODEL RESPONSE</span>
                <div className="bg-[#09090B] p-3 rounded-lg border border-[#272832]/60 text-xs text-white font-mono leading-relaxed max-h-[150px] overflow-y-auto">
                  {runB.response}
                </div>
              </div>

              {/* Strengths / Weaknesses */}
              <div className="grid grid-cols-2 gap-3 text-xs pt-2">
                <div className="bg-emerald-500/5 p-3 rounded-lg border border-emerald-500/10">
                  <span className="text-emerald-400 font-bold block mb-1">Strengths</span>
                  <ul className="list-disc pl-4 space-y-1 text-gray-400 text-[11px]">
                    <li>Concise, high-density syntax</li>
                    <li>Highly efficient parsing execution</li>
                  </ul>
                </div>
                <div className="bg-rose-500/5 p-3 rounded-lg border border-rose-500/10">
                  <span className="text-rose-400 font-bold block mb-1">Weaknesses</span>
                  <ul className="list-disc pl-4 space-y-1 text-gray-400 text-[11px]">
                    <li>Vulnerable to descriptive fluff</li>
                    {runB.status === 'failed' && <li className="text-rose-400 font-bold">Failed strict constraint validation</li>}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Definitive Decision Winner block */}
          <div className="bg-gradient-to-r from-blue-600/15 via-purple-600/15 to-[#111216] border border-[#272832] rounded-xl p-5 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="bg-gradient-to-tr from-yellow-500 to-amber-500 p-3 rounded-xl text-black shadow-lg">
                <Award className="w-6 h-6 shrink-0" />
              </div>
              <div>
                <span className="text-[10px] text-amber-400 font-mono font-bold tracking-widest uppercase">
                  WINNER RECOMMENDED BY EVALUATOR
                </span>
                <h4 className="text-base font-bold text-white mt-0.5">{winnerText}</h4>
                <p className="text-xs text-gray-400 mt-1 leading-relaxed max-w-2xl">{winnerReason}</p>
              </div>
            </div>

            {winnerRun && (
              <div className="flex gap-2">
                <span className="text-xs font-mono font-bold bg-[#09090B] border border-[#272832] px-3.5 py-2 rounded-lg text-white">
                  Score Margin: +{Math.abs(scoreA - scoreB)}%
                </span>
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="text-center text-gray-500 text-xs py-12 bg-[#111216] border border-[#272832] rounded-xl">
          Create at least two distinct evaluation runs to perform comparison audits.
        </div>
      )}
    </div>
  );
}
