import React, { useState } from 'react';
import { PromptReview } from '../types';
import { Sparkles, Play, Copy, Check, Terminal, AlertCircle, HelpCircle, ShieldAlert, Award } from 'lucide-react';

interface ReviewerViewProps {
  onLoadIntoPlayground: (prompt: string) => void;
}

export default function ReviewerView({ onLoadIntoPlayground }: ReviewerViewProps) {
  const [prompt, setPrompt] = useState('');
  const [systemInstruction, setSystemInstruction] = useState('');
  const [isReviewing, setIsReviewing] = useState(false);
  const [review, setReview] = useState<PromptReview | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [copied, setCopied] = useState(false);

  const handleReview = async () => {
    if (!prompt.trim()) {
      setErrorMessage('Prompt text is required for review.');
      return;
    }
    setErrorMessage('');
    setIsReviewing(true);
    setReview(null);

    try {
      const response = await fetch('/api/prompt/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, systemInstruction })
      });

      if (!response.ok) {
        throw new Error('Failed to retrieve structured prompt review.');
      }

      const data = await response.json();
      setReview(data);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'Error conducting AI prompt review.');
    } finally {
      setIsReviewing(false);
    }
  };

  const handleCopy = () => {
    if (!review) return;
    navigator.clipboard.writeText(review.improvedPrompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
      {/* Editor & Configuration (5 Columns) */}
      <div className="bg-[#111216] border border-white/5 rounded-xl p-5 xl:col-span-5 flex flex-col space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-white">Input Prompt for Audit</h3>
          <p className="text-xs text-gray-500 mt-1">Submit your prompt variables to receive optimization assessments from Gemini.</p>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-gray-400 mb-1">SYSTEM INSTRUCTION (OPTIONAL)</label>
          <textarea
            className="w-full h-16 bg-zinc-900 border border-white/5 rounded-lg p-2.5 text-xs text-gray-200 placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none font-sans"
            placeholder="E.g. You are a strict code evaluator..."
            value={systemInstruction}
            onChange={e => setSystemInstruction(e.target.value)}
          />
        </div>

        <div className="flex-1 flex flex-col">
          <label className="block text-[11px] font-semibold text-gray-400 mb-1">PROMPT TRIAL INPUT</label>
          <textarea
            className="w-full min-h-[220px] flex-1 bg-zinc-900 border border-white/5 rounded-lg p-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono"
            placeholder="Classify user query and print as json. Prompt content details..."
            value={prompt}
            onChange={e => setPrompt(e.target.value)}
          />
        </div>

        <button
          onClick={handleReview}
          disabled={isReviewing}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-pink-600 hover:bg-pink-700 disabled:bg-pink-600/50 text-xs font-bold text-white rounded-lg transition-all cursor-pointer"
        >
          <Sparkles className={`w-4 h-4 ${isReviewing ? 'animate-spin' : ''}`} />
          <span>{isReviewing ? 'Auditing Prompt Mechanics...' : 'Request Prompt Optimization'}</span>
        </button>

        {errorMessage && (
          <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-3 rounded-lg text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}
      </div>

      {/* Review Metrics Suggestions (7 Columns) */}
      <div className="bg-[#111216] border border-white/5 rounded-xl p-5 xl:col-span-7 flex flex-col justify-between">
        {isReviewing ? (
          <div className="flex flex-col items-center justify-center h-full py-24 space-y-3 flex-1">
            <div className="w-8 h-8 border-2 border-pink-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs text-gray-500">Gemini is parsing ambiguous conditions & writing optimizations...</span>
          </div>
        ) : review ? (
          <div className="space-y-5 flex-1 flex flex-col justify-between">
            <div className="space-y-4">
              {/* Score summary */}
              <div className="flex items-center justify-between pb-3 border-b border-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-pink-500/10 border border-pink-500/20 text-pink-400 flex items-center justify-center text-lg font-bold">
                    {review.rating}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">Prompt Quality Critique</h4>
                    <p className="text-xs text-gray-500">Structured scorecard based on instruction engineering principles.</p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="block text-[10px] text-gray-500 font-mono font-bold uppercase">SCORE</span>
                  <span className="text-xl font-bold text-white">{review.overallScore}/100</span>
                </div>
              </div>

              {/* Strengths & Weaknesses */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-lg p-3">
                  <span className="text-emerald-400 font-bold block text-xs mb-1.5">PROMPT STRENGTHS</span>
                  <ul className="list-disc pl-4 space-y-1 text-gray-400 text-[11px]">
                    {review.strengths.map((str, idx) => (
                      <li key={idx}>{str}</li>
                    ))}
                  </ul>
                </div>

                <div className="bg-rose-500/5 border border-rose-500/10 rounded-lg p-3">
                  <span className="text-rose-400 font-bold block text-xs mb-1.5">DETECTED WEAKNESSES</span>
                  <ul className="list-disc pl-4 space-y-1 text-gray-400 text-[11px]">
                    {review.weaknesses.map((weak, idx) => (
                      <li key={idx}>{weak}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Suggestions Cards list */}
              <div className="space-y-2">
                <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  DETECTED ISSUES & ACTIONS ({review.issues.length})
                </span>
                <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                  {review.issues.map((issue, idx) => (
                    <div key={idx} className="p-3 bg-[#09090B] border border-white/5 rounded-lg space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-white">{issue.title}</span>
                        <span className={`text-[9px] uppercase font-bold font-mono px-1.5 py-0.5 rounded ${
                          issue.severity === 'high' ? 'bg-rose-500/15 text-rose-400' : 'bg-amber-500/15 text-amber-400'
                        }`}>
                          {issue.severity} severity
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-500">{issue.description}</p>
                      <p className="text-[11px] text-blue-400 font-mono mt-1"><span className="text-gray-500">Fix:</span> {issue.suggestion}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Improved Prompt Preview */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                    REWRITTEN OPTIMAL PROMPT
                  </span>
                  <button onClick={handleCopy} className="text-gray-400 hover:text-white flex items-center gap-1.5 text-xs cursor-pointer">
                    {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <div className="bg-[#09090B] p-3 rounded-lg border border-white/5 text-xs text-white font-mono leading-relaxed max-h-[160px] overflow-y-auto">
                  {review.improvedPrompt}
                </div>
              </div>
            </div>

            {/* Load back actions */}
            <div className="pt-4 border-t border-white/5">
              <button
                onClick={() => onLoadIntoPlayground(review.improvedPrompt)}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-white hover:bg-zinc-200 text-black text-xs font-semibold rounded-lg transition-all cursor-pointer"
              >
                <Terminal className="w-4 h-4" />
                <span>Load Optimized Prompt into Playground</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center text-gray-500 text-xs py-12 border border-white/5 rounded-xl flex-1 flex flex-col items-center justify-center">
            <Sparkles className="w-8 h-8 text-gray-600 mb-2 animate-pulse" />
            <span>Submit a prompt template on the left to activate audits.</span>
          </div>
        )}
      </div>
    </div>
  );
}
