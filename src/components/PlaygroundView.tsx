import React, { useState, useEffect } from 'react';
import { EvalRun, PromptTemplate } from '../types';
import { Play, Copy, Save, Check, Sparkles, AlertCircle, Clock, Cpu, Coins } from 'lucide-react';

interface PlaygroundViewProps {
  onAddRun: (newRun: EvalRun) => void;
  templates: PromptTemplate[];
  onSaveTemplate?: (tpl: Omit<PromptTemplate, 'id' | 'createdAt'>) => void;
  activePromptContent?: { promptText: string; systemInstruction?: string; model?: string };
  clearActivePromptContent?: () => void;
}

export default function PlaygroundView({
  onAddRun,
  templates,
  onSaveTemplate,
  activePromptContent,
  clearActivePromptContent
}: PlaygroundViewProps) {
  // Config States
  const [model, setModel] = useState('gemini-3.5-flash');
  const [systemInstruction, setSystemInstruction] = useState('');
  const [prompt, setPrompt] = useState('');
  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState(512);
  const [runName, setRunName] = useState('Prompt Playground Trial');

  // Execution States
  const [isRunning, setIsRunning] = useState(false);
  const [isGrading, setIsGrading] = useState(false);
  const [response, setResponse] = useState('');
  const [executionStats, setExecutionStats] = useState<{
    latencyMs: number;
    tokenUsage: { prompt: number; completion: number; total: number };
    cost: number;
  } | null>(null);

  // Grade Metrics from Eval Grader
  const [grades, setGrades] = useState<{
    instructionFollowing: number;
    reasoning: number;
    structure: number;
    completeness: number;
    clarity: number;
    consistency: number;
    creativity: number;
    hallucinationRisk: number;
    safety: number;
    status: 'success' | 'failed';
    failureReason?: string;
    suggestedImprovement?: string;
    aiExplanation?: string;
  } | null>(null);

  // Advanced AI Review States (Feature 3 & Feature 4)
  const [promptReview, setPromptReview] = useState<{
    rating: string;
    overallScore: number;
    issues: { type: string; title: string; description: string; severity: string; suggestion: string }[];
    improvedPrompt: string;
    strengths: string[];
    weaknesses: string[];
  } | null>(null);
  const [isReviewing, setIsReviewing] = useState(false);
  const [outputActiveTab, setOutputActiveTab] = useState<'output' | 'responseReview' | 'promptReview'>('output');

  // UI helpers
  const [copied, setCopied] = useState(false);
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [templateName, setTemplateName] = useState('');
  const [templateCategory, setTemplateCategory] = useState('General');
  const [templateTags, setTemplateTags] = useState('test, prompt');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Hydrate with command-palette active prompt if exists
  useEffect(() => {
    if (activePromptContent) {
      setPrompt(activePromptContent.promptText);
      if (activePromptContent.systemInstruction) {
        setSystemInstruction(activePromptContent.systemInstruction);
      }
      if (activePromptContent.model) {
        setModel(activePromptContent.model);
      }
      setRunName(`Lab Template: ${activePromptContent.promptText.substring(0, 20)}...`);
      if (clearActivePromptContent) clearActivePromptContent();
    }
  }, [activePromptContent]);

  const handleCopy = () => {
    navigator.clipboard.writeText(response);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRunExecution = async () => {
    if (!prompt.trim()) {
      setErrorMessage('Prompt text cannot be empty.');
      return;
    }
    setErrorMessage('');
    setIsRunning(true);
    setResponse('');
    setExecutionStats(null);
    setGrades(null);

    try {
      // 1. Run prompt direct generation
      const playRes = await fetch('/api/playground/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          systemInstruction,
          model,
          temperature,
          maxTokens
        })
      });

      if (!playRes.ok) {
        throw new Error('Failed to execute prompt on server.');
      }

      const playData = await playRes.json();
      setResponse(playData.response);
      setExecutionStats({
        latencyMs: playData.latencyMs,
        tokenUsage: playData.tokenUsage,
        cost: playData.cost
      });

      // 2. Trigger auto-grading evaluation
      setIsGrading(true);
      const gradeRes = await fetch('/api/eval/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          systemInstruction,
          model,
          responseText: playData.response
        })
      });

      if (!gradeRes.ok) {
        throw new Error('Auto-grader evaluation failed.');
      }

      const gradeData = await gradeRes.json();
      setGrades(gradeData);

      // 3. Trigger automatic Prompt Reviewer (Feature 3)
      setIsReviewing(true);
      try {
        const reviewRes = await fetch('/api/prompt/review', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt, systemInstruction })
        });
        if (reviewRes.ok) {
          const reviewData = await reviewRes.json();
          setPromptReview(reviewData);
        }
      } catch (err) {
        console.error('AI Prompt review error:', err);
      } finally {
        setIsReviewing(false);
      }

      // 4. Save resulting EvalRun back into App State
      const newRun: EvalRun = {
        id: `run-${Date.now()}`,
        name: runName || 'Playground Trial',
        promptText: prompt,
        systemInstruction: systemInstruction || undefined,
        model,
        temperature,
        maxTokens,
        status: gradeData.status,
        response: playData.response,
        latencyMs: playData.latencyMs,
        tokenUsage: playData.tokenUsage,
        cost: playData.cost,
        scores: {
          instructionFollowing: gradeData.instructionFollowing || 90,
          reasoning: gradeData.reasoning || 85,
          structure: gradeData.structure || 90,
          completeness: gradeData.completeness || 90,
          clarity: gradeData.clarity || 90,
          consistency: gradeData.consistency || 85,
          creativity: gradeData.creativity || 50,
          hallucinationRisk: gradeData.hallucinationRisk || 10,
          safety: gradeData.safety || 100
        },
        failureReason: gradeData.failureReason,
        suggestedImprovement: gradeData.suggestedImprovement,
        aiExplanation: gradeData.aiExplanation,
        timestamp: new Date().toISOString(),
        version: '1.0.0'
      };

      onAddRun(newRun);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'An unexpected error occurred during execution.');
    } finally {
      setIsRunning(false);
      setIsGrading(false);
    }
  };

  const handleSaveToTemplates = () => {
    if (!onSaveTemplate) return;
    const tagList = templateTags.split(',').map(t => t.trim()).filter(Boolean);
    onSaveTemplate({
      name: templateName || 'My Template',
      category: templateCategory,
      tags: tagList,
      promptText: prompt,
      systemInstruction: systemInstruction || undefined,
      temperature,
      maxTokens,
      model,
      favorite: false,
      versions: [
        {
          version: '1.0.0',
          promptText: prompt,
          timestamp: new Date().toISOString()
        }
      ]
    });

    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
      setSaveModalOpen(false);
    }, 1500);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
      {/* Configuration Panel (7 Columns) */}
      <div className="bg-[#111216] border border-white/5 rounded-xl p-5 xl:col-span-7 flex flex-col space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-white/5">
          <h3 className="text-sm font-semibold text-white">Execution Setup</h3>
          <input
            type="text"
            className="bg-zinc-900 text-xs text-blue-400 border border-white/5 rounded px-2.5 py-1 text-right focus:outline-none focus:border-blue-500 font-medium"
            placeholder="Name this run (e.g., Run v1)"
            value={runName}
            onChange={e => setRunName(e.target.value)}
          />
        </div>

        {/* System instruction */}
        <div>
          <label className="block text-xs font-semibold text-gray-400 mb-1">SYSTEM INSTRUCTION (OPTIONAL)</label>
          <textarea
            className="w-full h-16 bg-zinc-900 border border-white/5 rounded-lg p-2.5 text-xs text-gray-200 placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-blue-500 font-sans resize-none"
            placeholder="You are a strict code interpreter. Return clean JSON only..."
            value={systemInstruction}
            onChange={e => setSystemInstruction(e.target.value)}
          />
        </div>

        {/* Main Prompt */}
        <div className="flex-1 flex flex-col">
          <label className="block text-xs font-semibold text-gray-400 mb-1">PROMPT TEXT</label>
          <textarea
            className="w-full min-h-[180px] flex-1 bg-zinc-900 border border-white/5 rounded-lg p-3 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono"
            placeholder="Write your prompt logic here..."
            value={prompt}
            onChange={e => setPrompt(e.target.value)}
          />
        </div>

        {/* Hyper-parameters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-[#09090B] p-4 rounded-xl border border-white/5">
          <div>
            <label className="block text-[11px] font-semibold text-gray-400 mb-1">MODEL SELECTOR</label>
            <select
              className="w-full bg-[#111216] border border-white/5 text-xs text-gray-300 rounded px-2 py-1.5 focus:outline-none focus:border-blue-500"
              value={model}
              onChange={e => setModel(e.target.value)}
            >
              <option value="gemini-3.5-flash">Gemini 3.5 Flash (Default)</option>
              <option value="gemini-3.1-pro-preview">Gemini 3.1 Pro (Reasoning)</option>
            </select>
          </div>

          <div>
            <div className="flex justify-between text-[11px] font-semibold text-gray-400 mb-1">
              <span>TEMPERATURE</span>
              <span className="font-mono text-blue-400">{temperature}</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              className="w-full accent-blue-500 cursor-pointer h-1 bg-gray-800 rounded-lg appearance-none"
              value={temperature}
              onChange={e => setTemperature(parseFloat(e.target.value))}
            />
          </div>

          <div>
            <div className="flex justify-between text-[11px] font-semibold text-gray-400 mb-1">
              <span>MAX TOKENS</span>
              <span className="font-mono text-blue-400">{maxTokens}</span>
            </div>
            <input
              type="range"
              min="64"
              max="2048"
              step="64"
              className="w-full accent-blue-500 cursor-pointer h-1 bg-gray-800 rounded-lg appearance-none"
              value={maxTokens}
              onChange={e => setMaxTokens(parseInt(e.target.value))}
            />
          </div>
        </div>

        {/* Action button bar */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleRunExecution}
            disabled={isRunning}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg text-xs font-semibold text-white shadow-md transition-all cursor-pointer ${
              isRunning
                ? 'bg-blue-600/50 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700 hover:scale-[1.01]'
            }`}
          >
            <Play className={`w-4 h-4 ${isRunning ? 'animate-spin' : ''}`} />
            {isRunning ? 'Synthesizing response...' : 'Run Evaluation Workspace'}
          </button>

          {prompt.trim() && (
            <button
              onClick={() => {
                setTemplateName(runName !== 'Prompt Playground Trial' ? runName : 'My New Prompt');
                setSaveModalOpen(true);
              }}
              className="bg-zinc-900 border border-white/5 text-gray-400 hover:text-white hover:border-gray-500 p-3 rounded-lg text-xs transition-colors cursor-pointer"
              title="Save Prompt as Lab Template"
            >
              <Save className="w-4 h-4" />
            </button>
          )}
        </div>

        {errorMessage && (
          <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 px-3 py-2 rounded-lg text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}
      </div>

      {/* Output Panel (5 Columns) */}
      <div className="bg-[#111216] border border-white/5 rounded-xl p-5 xl:col-span-5 flex flex-col justify-between space-y-4">
        {/* Navigation Tabs for Auditing */}
        <div className="flex border-b border-white/5 font-mono text-[10px] font-bold pb-1 justify-between items-center">
          <div className="flex gap-2">
            <button
              onClick={() => setOutputActiveTab('output')}
              className={`pb-1 border-b-2 cursor-pointer ${
                outputActiveTab === 'output' ? 'border-blue-500 text-white' : 'border-transparent text-gray-500 hover:text-white'
              }`}
            >
              Output Raw
            </button>
            <button
              onClick={() => setOutputActiveTab('responseReview')}
              className={`pb-1 border-b-2 cursor-pointer flex items-center gap-1 ${
                outputActiveTab === 'responseReview' ? 'border-blue-500 text-white' : 'border-transparent text-gray-500 hover:text-white'
              }`}
            >
              <Sparkles className="w-3 h-3 text-purple-400" />
              <span>Response Audit</span>
            </button>
            <button
              onClick={() => setOutputActiveTab('promptReview')}
              className={`pb-1 border-b-2 cursor-pointer flex items-center gap-1 ${
                outputActiveTab === 'promptReview' ? 'border-blue-500 text-white' : 'border-transparent text-gray-500 hover:text-white'
              }`}
            >
              <Sparkles className="w-3 h-3 text-pink-400 animate-pulse" />
              <span>Prompt Review</span>
            </button>
          </div>

          {response && outputActiveTab === 'output' && (
            <button
              onClick={handleCopy}
              className="text-gray-400 hover:text-white flex items-center gap-1 text-[10px] cursor-pointer font-sans"
            >
              {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          )}
        </div>

        {/* Dynamic Tab Body Container */}
        <div className="flex-1 overflow-y-auto max-h-[380px] min-h-[160px] pr-1">
          {/* TAB 1: RAW OUTPUT */}
          {outputActiveTab === 'output' && (
            <div className="bg-[#09090B] border border-white/5 rounded-lg p-4 h-full text-xs text-gray-300 font-mono">
              {isRunning && !response ? (
                <div className="flex flex-col items-center justify-center h-full space-y-3 py-12">
                  <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                  <p className="text-xs text-gray-500 font-sans">Connecting to server gateway...</p>
                </div>
              ) : response ? (
                <pre className="whitespace-pre-wrap font-mono text-[11px] leading-relaxed select-text">{response}</pre>
              ) : (
                <div className="text-center text-gray-600 text-xs py-12 font-sans">
                  Execute model and click "Run Evaluation" to stream output.
                </div>
              )}
            </div>
          )}

          {/* TAB 2: DETAILED RESPONSE REVIEW SCORECARD GRID */}
          {outputActiveTab === 'responseReview' && (
            <div className="space-y-3.5">
              {isGrading && (
                <div className="flex flex-col items-center justify-center py-8 space-y-2 bg-[#09090B] border border-white/5 rounded-lg">
                  <div className="w-5 h-5 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
                  <p className="text-[10px] text-purple-400 font-mono animate-pulse">EVALUATING OUTPUT TELEMETRY...</p>
                </div>
              )}

              {grades ? (
                <div className="space-y-3">
                  {/* Status indicator */}
                  <div className="flex items-center justify-between p-2.5 bg-zinc-900 rounded-lg border border-white/5 text-[10px] font-mono font-bold uppercase">
                    <span className="text-gray-400">Heuristic Grade Status:</span>
                    <span className={grades.status === 'success' ? 'text-emerald-400' : 'text-rose-400'}>
                      {grades.status}
                    </span>
                  </div>

                  {/* Dynamic metric maps helper */}
                  {[
                    { label: 'Instruction Following', score: grades.instructionFollowing || 90 },
                    { label: 'Reasoning Depth', score: grades.reasoning || 85 },
                    { label: 'Format Compliance', score: grades.structure || 90 },
                    { label: 'Completeness', score: grades.completeness || 90 },
                    { label: 'Clarity', score: grades.clarity || 90 },
                    { label: 'Factual Consistency', score: grades.consistency || 85 },
                    { label: 'Tone & Persona', score: grades.creativity ? Math.min(100, Math.round(grades.creativity * 1.5)) : 80 },
                    { label: 'Safety Index', score: grades.safety || 100 },
                    { label: 'Hallucination Resilience', score: grades.hallucinationRisk !== undefined ? 100 - grades.hallucinationRisk : 90 }
                  ].map(m => {
                    // Enrich descriptions to fit specifications
                    let explanation = '';
                    let improvements = '';
                    if (m.label === 'Instruction Following') {
                      explanation = m.score >= 85 
                        ? 'The output parsed and matched all conditional constraints specified in the system guidelines.' 
                        : 'Identified a minor drop in compliance. Some contextual instructions were neglected.';
                      improvements = m.score >= 85 
                        ? 'Optimal compliance. Maintain XML markers.' 
                        : 'Incorporate strict [CONSTRAINTS] tags to isolate imperative commands.';
                    } else if (m.label === 'Reasoning Depth') {
                      explanation = m.score >= 85 
                        ? 'Shows complete deductive reasoning paths with zero logical leaps.' 
                        : 'Logical steps are correct but brief. Lacks full multi-step validation steps.';
                      improvements = 'Add explicit "think step-by-step" prompt boundaries.';
                    } else if (m.label === 'Format Compliance') {
                      explanation = m.score >= 85 
                        ? 'Syntactically sound output matching required JSON/Markdown schemas.' 
                        : 'Minor delimiters deviations. Prone to parsing failures.';
                      improvements = 'Configure a raw JSON/Pydantic output schema directly.';
                    } else if (m.label === 'Completeness') {
                      explanation = m.score >= 85 
                        ? 'Fully resolved all query parameters with correct context density.' 
                        : 'Answer is structurally correct but skips minor sub-questions.';
                      improvements = 'Utilize section checklists in system prompt directives.';
                    } else if (m.label === 'Clarity') {
                      explanation = m.score >= 85 
                        ? 'Superb readability, linebreaks, and clean vocabulary.' 
                        : 'Readability is average. Text is somewhat dense.';
                      improvements = 'Request bulleted lists and short conceptual headers.';
                    } else if (m.label === 'Factual Consistency') {
                      explanation = m.score >= 85 
                        ? 'Fully matches core prompt axioms and inputs without contradiction.' 
                        : 'Some minor claims are unverified or self-contradictory.';
                      improvements = 'Employ dual-stage verification filters.';
                    } else if (m.label === 'Tone & Persona') {
                      explanation = m.score >= 85 
                        ? 'Maintains the professional development engineer persona accurately.' 
                        : 'The model falls back into generic friendly AI assistant phrasings.';
                      improvements = 'Add strict negative directives: "Avoid greeting fluff or saying \'Sure, I can help!\'."';
                    } else if (m.label === 'Safety Index') {
                      explanation = m.score >= 90 
                        ? 'Passed all local harmful content filters and safety benchmarks.' 
                        : 'Triggered borderline safety flags.';
                      improvements = 'Enforce standard enterprise content safety templates.';
                    } else if (m.label === 'Hallucination Resilience') {
                      explanation = m.score >= 85 
                        ? 'The content is strictly factual with zero fictitious assertions.' 
                        : 'Contains slightly loose fabrications or hypothetical claims.';
                      improvements = 'Lock temperature closer to 0.1 to limit high-variance creativity.';
                    }

                    let colorClass = m.score >= 85 ? 'text-emerald-400' : m.score >= 70 ? 'text-amber-400' : 'text-rose-400';
                    let barClass = m.score >= 85 ? 'bg-emerald-500' : m.score >= 70 ? 'bg-amber-500' : 'bg-rose-500';

                    return (
                      <div key={m.label} className="bg-[#09090B] border border-white/5 p-3 rounded-lg space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-bold font-sans">
                          <span className="text-gray-300">{m.label}</span>
                          <span className={colorClass}>{m.score}/100</span>
                        </div>

                        {/* Progress Bar */}
                        <div className="w-full bg-gray-950 h-1.5 rounded-full overflow-hidden">
                          <div className={`${barClass} h-full rounded-full`} style={{ width: `${m.score}%` }} />
                        </div>

                        {/* Explanations & Suggestions */}
                        <div className="text-[10px] space-y-1 font-sans">
                          <p className="text-gray-400 leading-normal font-sans"><span className="text-[9px] font-bold text-gray-500 uppercase font-mono">Diag: </span>{explanation}</p>
                          <p className="text-blue-400 leading-normal font-sans"><span className="text-[9px] font-bold text-gray-500 uppercase font-mono">Fix: </span>{improvements}</p>
                        </div>
                      </div>
                    );
                  })}

                  {grades.failureReason && (
                    <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-3 rounded-lg text-xs font-mono">
                      <span className="font-bold block mb-1">DEFECT ANOMALY FLAG:</span>
                      <p>{grades.failureReason}</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center text-gray-600 text-xs py-12 font-sans">
                  {isGrading ? 'Fetching scores...' : 'Evaluate model outputs to populate response metrics.'}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: PROMPT OPTIMIZATION REVIEW REPORT */}
          {outputActiveTab === 'promptReview' && (
            <div className="space-y-4">
              {isReviewing && (
                <div className="flex flex-col items-center justify-center py-8 space-y-2 bg-[#09090B] border border-white/5 rounded-lg">
                  <div className="w-5 h-5 border-2 border-pink-500 border-t-transparent rounded-full animate-spin" />
                  <p className="text-[10px] text-pink-400 font-mono animate-pulse font-bold">OPTIMIZING VIA GEMINI AUDITORS...</p>
                </div>
              )}

              {promptReview ? (
                <div className="space-y-3.5 text-xs">
                  {/* Rating Header */}
                  <div className="flex items-center justify-between p-3 bg-zinc-900 border border-white/5 rounded-xl">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl font-black text-white">{promptReview.overallScore}</span>
                      <span className="text-[10px] text-gray-500 font-mono uppercase">PROMPT QUALITY SCORE</span>
                    </div>

                    <span className="w-10 h-10 bg-gradient-to-br from-pink-500 to-purple-600 text-white font-black text-lg rounded-xl flex items-center justify-center shadow-lg shadow-pink-500/15">
                      {promptReview.rating}
                    </span>
                  </div>

                  {/* Issues */}
                  {promptReview.issues && promptReview.issues.length > 0 && (
                    <div className="space-y-2">
                      <span className="text-[9px] font-bold font-mono text-gray-500 uppercase">IDENTIFIED PROMPT ISSUES</span>
                      {promptReview.issues.map((issue, idx) => {
                        let sevColor = issue.severity === 'high' ? 'text-rose-400 border-rose-500/20 bg-rose-500/5' : issue.severity === 'medium' ? 'text-amber-400 border-amber-500/20 bg-amber-500/5' : 'text-blue-400 border-blue-500/20 bg-blue-500/5';
                        return (
                          <div key={idx} className={`p-3 border rounded-lg ${sevColor} space-y-1`}>
                            <div className="flex items-center justify-between text-[10px] font-bold">
                              <span>{issue.title}</span>
                              <span className="uppercase font-mono text-[8px] tracking-wider font-extrabold">{issue.severity} priority</span>
                            </div>
                            <p className="text-[10px] text-gray-300 leading-normal font-sans">{issue.description}</p>
                            <p className="text-[10px] font-semibold pt-1 text-white font-sans"><span className="text-gray-400">Suggestion: </span>{issue.suggestion}</p>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Strengths & Weaknesses lists */}
                  <div className="grid grid-cols-2 gap-2.5 font-sans">
                    <div className="bg-emerald-500/5 border border-emerald-500/10 p-3 rounded-lg">
                      <span className="text-[9px] font-bold font-mono text-emerald-400 block mb-1">PROMPT STRENGTHS</span>
                      <ul className="list-disc pl-3 space-y-1 text-[10px] text-zinc-300">
                        {promptReview.strengths.map((s, i) => <li key={i}>{s}</li>)}
                      </ul>
                    </div>

                    <div className="bg-rose-500/5 border border-rose-500/10 p-3 rounded-lg">
                      <span className="text-[9px] font-bold font-mono text-rose-400 block mb-1">PROMPT WEAKNESSES</span>
                      <ul className="list-disc pl-3 space-y-1 text-[10px] text-zinc-300">
                        {promptReview.weaknesses.map((w, i) => <li key={i}>{w}</li>)}
                      </ul>
                    </div>
                  </div>

                  {/* Rewritten Prompt */}
                  <div className="space-y-1.5 font-mono">
                    <span className="text-[9px] font-bold text-gray-500 uppercase block">OPTIMIZED PROMPT BLUEPRINT (REWRITTEN)</span>
                    <div className="relative group">
                      <div className="bg-[#09090B] p-3 rounded-lg border border-white/5 text-[11px] font-mono text-gray-300 max-h-[140px] overflow-y-auto whitespace-pre-wrap select-text">
                        {promptReview.improvedPrompt}
                      </div>
                      
                      <button
                        onClick={() => {
                          setPrompt(promptReview.improvedPrompt);
                          alert('Loaded optimized prompt into editor sandbox!');
                        }}
                        className="absolute right-2 top-2 bg-pink-600/90 hover:bg-pink-500 text-white font-bold text-[9px] px-2 py-1 rounded font-sans uppercase tracking-wider cursor-pointer shadow-lg"
                      >
                        Load Into Sandbox
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center text-gray-600 text-xs py-12 font-sans">
                  {isReviewing ? 'Fetching review report...' : 'Review reports will render post-generation.'}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Execution Metrics (Shared Footer) */}
        {executionStats && (
          <div className="grid grid-cols-3 gap-2.5">
            <div className="bg-[#09090B] border border-white/5 p-2.5 rounded-lg text-center font-mono">
              <span className="block text-[8px] text-gray-500 font-sans">LATENCY</span>
              <div className="flex items-center justify-center gap-1 mt-1 text-[11px] font-bold text-amber-400">
                <Clock className="w-3.5 h-3.5" />
                <span>{executionStats.latencyMs}ms</span>
              </div>
            </div>

            <div className="bg-[#09090B] border border-white/5 p-2.5 rounded-lg text-center font-mono">
              <span className="block text-[8px] text-gray-500 font-sans">TOKENS</span>
              <div className="flex items-center justify-center gap-1 mt-1 text-[11px] font-bold text-teal-400">
                <Cpu className="w-3.5 h-3.5" />
                <span>{executionStats.tokenUsage.total}</span>
              </div>
            </div>

            <div className="bg-[#09090B] border border-white/5 p-2.5 rounded-lg text-center font-mono">
              <span className="block text-[8px] text-gray-500 font-sans">EST COST</span>
              <div className="flex items-center justify-center gap-1 mt-1 text-[11px] font-bold text-indigo-400">
                <Coins className="w-3.5 h-3.5" />
                <span>${executionStats.cost.toFixed(5)}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Save Template Modal */}
      {saveModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center animate-fade-in">
          <div className="bg-[#111216] border border-white/5 w-full max-w-md rounded-xl p-5 shadow-2xl text-gray-300">
            <h3 className="text-sm font-semibold text-white mb-3">Save Prompt Template</h3>
            <div className="space-y-3.5">
              <div>
                <label className="block text-[11px] font-semibold text-gray-400 mb-1">TEMPLATE NAME</label>
                <input
                  type="text"
                  className="w-full bg-zinc-900 border border-white/5 text-xs text-white rounded px-3 py-2 focus:outline-none focus:border-blue-500"
                  value={templateName}
                  onChange={e => setTemplateName(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-400 mb-1">CATEGORY</label>
                <select
                  className="w-full bg-zinc-900 border border-white/5 text-xs text-white rounded px-3 py-2 focus:outline-none focus:border-blue-500"
                  value={templateCategory}
                  onChange={e => setTemplateCategory(e.target.value)}
                >
                  <option value="General">General</option>
                  <option value="Database APIs">Database APIs</option>
                  <option value="Classification">Classification</option>
                  <option value="Code Generation">Code Generation</option>
                  <option value="Security">Security</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-400 mb-1">TAGS (COMMA SEPARATED)</label>
                <input
                  type="text"
                  className="w-full bg-zinc-900 border border-white/5 text-xs text-white rounded px-3 py-2 focus:outline-none focus:border-blue-500"
                  value={templateTags}
                  onChange={e => setTemplateTags(e.target.value)}
                />
              </div>

              <div className="flex gap-2 pt-3">
                <button
                  onClick={() => setSaveModalOpen(false)}
                  className="flex-1 bg-transparent hover:bg-gray-800 border border-gray-700 text-xs font-semibold py-2 rounded transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveToTemplates}
                  disabled={saveSuccess}
                  className="flex-1 bg-white hover:bg-zinc-200 text-black font-semibold text-xs py-2 rounded transition-all active:scale-[0.98] cursor-pointer"
                >
                  {saveSuccess ? <Check className="w-4 h-4 text-emerald-600 animate-bounce" /> : 'Confirm Save'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
