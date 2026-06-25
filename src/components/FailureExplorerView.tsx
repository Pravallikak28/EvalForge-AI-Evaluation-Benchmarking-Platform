import React, { useState } from 'react';
import { EvalRun } from '../types';
import { AlertOctagon, HelpCircle, Terminal, Play, FileCode, CheckCircle2, RefreshCw, Compass } from 'lucide-react';

interface FailureExplorerViewProps {
  runs: EvalRun[];
  onRetry: (run: EvalRun) => void;
}

export default function FailureExplorerView({ runs, onRetry }: FailureExplorerViewProps) {
  const failures = runs.filter(r => r.status === 'failed');
  const [selectedFailId, setSelectedFailId] = useState(failures[0]?.id || '');

  const activeFail = failures.find(f => f.id === selectedFailId) || failures[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Failure List (4 Columns) */}
      <div className="bg-[#111216] border border-white/5 rounded-xl p-4 lg:col-span-4 flex flex-col space-y-3">
        <h3 className="text-xs font-semibold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
          <AlertOctagon className="w-4 h-4 shrink-0" />
          <span>Defect Registry ({failures.length})</span>
        </h3>

        <div className="flex-1 space-y-2 overflow-y-auto max-h-[500px]">
          {failures.length === 0 ? (
            <div className="text-center text-gray-500 text-xs py-12">
              No failed evaluations detected in active workspace. Good work!
            </div>
          ) : (
            failures.map(fail => {
              const isSelected = activeFail?.id === fail.id;
              return (
                <div
                  key={fail.id}
                  onClick={() => setSelectedFailId(fail.id)}
                  className={`p-3 rounded-lg border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-rose-500/10 border-rose-500 text-white'
                      : 'bg-[#09090B] border-white/5 text-gray-300 hover:border-gray-600'
                  }`}
                >
                  <h4 className="text-xs font-semibold text-white truncate">{fail.name}</h4>
                  <p className="text-[10px] text-rose-400/95 truncate mt-1">{fail.failureReason || 'Failed constraint audit'}</p>
                  <div className="flex items-center justify-between text-[9px] text-gray-500 mt-2.5 font-mono">
                    <span>{fail.latencyMs}ms</span>
                    <span>{new Date(fail.timestamp).toLocaleDateString()}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Root-cause Analysis Workspace (8 Columns) */}
      <div className="lg:col-span-8 flex flex-col">
        {activeFail ? (
          <div className="bg-[#111216] border border-white/5 rounded-xl p-5 space-y-5 flex-1 flex flex-col justify-between">
            <div className="space-y-4">
              {/* Header */}
              <div className="flex items-start justify-between pb-3 border-b border-white/5">
                <div>
                  <div className="flex items-center gap-2 text-rose-400 font-bold text-xs">
                    <AlertOctagon className="w-4 h-4" />
                    <span>DEFECT CRITICAL • SLA AUDIT FAIL</span>
                  </div>
                  <h3 className="text-base font-bold text-white mt-1 font-sans">{activeFail.name}</h3>
                </div>

                <button
                  onClick={() => onRetry(activeFail)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-zinc-200 text-black text-xs rounded font-semibold transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Reload Sandbox</span>
                </button>
              </div>

              {/* Defect description alert */}
              <div className="bg-rose-500/10 border border-rose-500/30 rounded-lg p-3.5 space-y-1">
                <span className="text-[10px] font-bold text-rose-400 uppercase tracking-wider block">
                  FAIL VECTOR IDENTIFIED
                </span>
                <p className="text-xs text-gray-300 font-mono leading-relaxed">{activeFail.failureReason}</p>
              </div>

              {/* Input details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <span className="block text-[10px] font-bold text-gray-400 mb-1">PROMPT TRIAL INPUT</span>
                  <div className="bg-[#09090B] p-2.5 rounded-lg border border-white/5 text-xs text-gray-400 font-mono leading-relaxed max-h-[120px] overflow-y-auto">
                    {activeFail.promptText}
                  </div>
                </div>

                <div>
                  <span className="block text-[10px] font-bold text-gray-400 mb-1">FAULTY MODEL OUTPUT</span>
                  <div className="bg-[#09090B] p-2.5 rounded-lg border border-white/5 text-xs text-white font-mono leading-relaxed max-h-[120px] overflow-y-auto">
                    {activeFail.response}
                  </div>
                </div>
              </div>

              {/* Actionable recommendations */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="bg-gradient-to-r from-blue-600/10 to-transparent p-3.5 rounded-lg border border-blue-500/15">
                  <span className="text-blue-400 font-bold block text-xs mb-1">REMEDIATION STEPS</span>
                  <p className="text-xs text-gray-300 leading-relaxed text-[11px]">
                    {activeFail.suggestedImprovement || 'Evaluate output schemas or increase formatting strictness parameters.'}
                  </p>
                </div>

                <div className="bg-[#09090B] p-3.5 rounded-lg border border-white/5">
                  <span className="text-gray-300 font-bold block text-xs mb-1">AI BEHAVIORAL INTERPRETATION</span>
                  <p className="text-xs text-gray-400 leading-relaxed text-[11px]">
                    {activeFail.aiExplanation || 'The model was overwhelmed by formatting tasks without structured few-shot training. Highly prone to direct chatter issues.'}
                  </p>
                </div>
              </div>
            </div>

            <div className="border-t border-white/5 pt-3 text-[10px] text-gray-500 font-mono flex items-center justify-between">
              <span>Failed Execution Trial: #{activeFail.id}</span>
              <span>Model Class: {activeFail.model}</span>
            </div>
          </div>
        ) : (
          <div className="text-center text-gray-500 text-xs py-12 bg-[#111216] border border-white/5 rounded-xl flex-1 flex flex-col items-center justify-center">
            <Compass className="w-8 h-8 text-gray-600 mb-2" />
            <span>Select a failed run to review root-cause logs.</span>
          </div>
        )}
      </div>
    </div>
  );
}
