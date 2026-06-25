import React from 'react';

export interface DiffPart {
  type: 'added' | 'removed' | 'unchanged';
  value: string;
}

export function computeDiff(textA: string, textB: string): DiffPart[] {
  if (!textA) return [{ type: 'added', value: textB }];
  if (!textB) return [{ type: 'removed', value: textA }];

  // Split by words, spaces and punctuation while keeping delimiters to rebuild spacing
  const wordsA = textA.split(/(\s+)/).filter(Boolean);
  const wordsB = textB.split(/(\s+)/).filter(Boolean);

  const dp: number[][] = Array(wordsA.length + 1)
    .fill(null)
    .map(() => Array(wordsB.length + 1).fill(0));

  for (let i = 1; i <= wordsA.length; i++) {
    for (let j = 1; j <= wordsB.length; j++) {
      if (wordsA[i - 1] === wordsB[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  const diff: DiffPart[] = [];
  let i = wordsA.length;
  let j = wordsB.length;

  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && wordsA[i - 1] === wordsB[j - 1]) {
      diff.unshift({ type: 'unchanged', value: wordsA[i - 1] });
      i--;
      j--;
    } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
      diff.unshift({ type: 'added', value: wordsB[j - 1] });
      j--;
    } else {
      diff.unshift({ type: 'removed', value: wordsA[i - 1] });
      i--;
    }
  }

  return diff;
}

interface PromptDiffProps {
  promptA: string;
  promptB: string;
  titleA?: string;
  titleB?: string;
}

export default function PromptDiff({ promptA, promptB, titleA = 'Prompt A', titleB = 'Prompt B' }: PromptDiffProps) {
  const diffParts = computeDiff(promptA, promptB);

  return (
    <div className="space-y-4">
      {/* Visual Workflow arrow mapping */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-3 bg-zinc-900/45 p-3 rounded-xl border border-white/5 text-xs font-semibold">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 bg-rose-500 rounded-full" />
          <span className="text-gray-400">{titleA}</span>
        </div>
        <div className="text-gray-500 text-base font-bold animate-pulse">↓</div>
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full" />
          <span className="text-gray-400">{titleB}</span>
        </div>
        <div className="text-gray-500 text-base font-bold animate-pulse">↓</div>
        <div className="flex items-center gap-2 text-blue-400">
          <span className="w-2.5 h-2.5 bg-blue-500 rounded-full" />
          <span>Visual Comparison</span>
        </div>
      </div>

      {/* Side-by-Side and Unified Diff Display */}
      <div className="bg-[#09090B] border border-white/5 rounded-xl overflow-hidden">
        {/* Diff content header */}
        <div className="bg-zinc-900 px-4 py-2 text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center justify-between border-b border-white/5">
          <span>Git-Style Diff Output</span>
          <div className="flex gap-3">
            <span className="text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded border border-rose-500/10">- deletions</span>
            <span className="text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/10">+ additions</span>
          </div>
        </div>

        {/* Diff content canvas */}
        <div className="p-4 overflow-x-auto font-mono text-xs leading-relaxed max-h-[350px] overflow-y-auto">
          <div className="whitespace-pre-wrap select-text">
            {diffParts.map((part, index) => {
              if (part.type === 'added') {
                return (
                  <span
                    key={index}
                    className="bg-emerald-500/20 text-emerald-300 px-0.5 py-0.25 rounded border border-emerald-500/15 inline-block font-semibold"
                    title="Added"
                  >
                    {part.value}
                  </span>
                );
              }
              if (part.type === 'removed') {
                return (
                  <span
                    key={index}
                    className="bg-rose-500/25 text-rose-300 line-through px-0.5 py-0.25 rounded border border-rose-500/15 inline-block"
                    title="Deleted"
                  >
                    {part.value}
                  </span>
                );
              }
              return <span key={index} className="text-gray-400">{part.value}</span>;
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
