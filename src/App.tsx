import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import CommandPalette from './components/CommandPalette';

// Sub Views
import DashboardView from './components/DashboardView';
import PlaygroundView from './components/PlaygroundView';
import PromptLabView from './components/PromptLabView';
import EvaluationEngineView from './components/EvaluationEngineView';
import ComparisonView from './components/ComparisonView';
import BenchmarksView from './components/BenchmarksView';
import AnalyticsView from './components/AnalyticsView';
import FailureExplorerView from './components/FailureExplorerView';
import ReviewerView from './components/ReviewerView';
import ReportsView from './components/ReportsView';
import CostDashboardView from './components/CostDashboardView';
import LeaderboardsView from './components/LeaderboardsView';

// Models & Seed Data
import { EvalRun, PromptTemplate, BenchmarkSuite, EvalReport } from './types';
import { INITIAL_RUNS, INITIAL_TEMPLATES, INITIAL_BENCHMARKS, INITIAL_REPORTS } from './data';

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);

  // Core Data Lists
  const [runs, setRuns] = useState<EvalRun[]>(INITIAL_RUNS);
  const [templates, setTemplates] = useState<PromptTemplate[]>(INITIAL_TEMPLATES);
  const [benchmarks, setBenchmarks] = useState<BenchmarkSuite[]>(INITIAL_BENCHMARKS);
  const [reports, setReports] = useState<EvalReport[]>(INITIAL_REPORTS);

  // Selected state for active evaluated runs
  const [selectedRun, setSelectedRun] = useState<EvalRun | undefined>(INITIAL_RUNS[0]);

  // Active loaded prompt logic for playground injecting
  const [activePromptContent, setActivePromptContent] = useState<{
    promptText: string;
    systemInstruction?: string;
    model?: string;
  } | undefined>(undefined);

  // Keyboard shortcut listener (Cmd+K / Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Action Handlers
  const handleAddRun = (newRun: EvalRun) => {
    setRuns(prev => [newRun, ...prev]);
    setSelectedRun(newRun);
  };

  const handleSaveTemplate = (tpl: Omit<PromptTemplate, 'id' | 'createdAt'>) => {
    const newTpl: PromptTemplate = {
      ...tpl,
      id: `tpl-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    setTemplates(prev => [newTpl, ...prev]);
  };

  const handleDeleteTemplate = (id: string) => {
    setTemplates(prev => prev.filter(t => t.id !== id));
  };

  const handleUpdateTemplate = (updated: PromptTemplate) => {
    setTemplates(prev => prev.map(t => t.id === updated.id ? updated : t));
  };

  const handleTriggerSuiteRun = (id: string, model: string) => {
    // Simulated background record adding
    setBenchmarks(prev => prev.map(suite => {
      if (suite.id === id) {
        return {
          ...suite,
          runs: [
            {
              id: `brun-sim-${Date.now()}`,
              timestamp: new Date().toISOString(),
              model,
              averageScore: Math.floor(Math.random() * 15) + 82,
              successRate: 100,
              averageLatencyMs: Math.floor(Math.random() * 800) + 900
            },
            ...(suite.runs || [])
          ]
        };
      }
      return suite;
    }));
  };

  const handleGenerateReport = (newReport: EvalReport) => {
    setReports(prev => [newReport, ...prev]);
  };

  // Navigations & Injections
  const handleLoadPromptToPlayground = (promptText: string) => {
    setActivePromptContent({ promptText });
    setActivePage('playground');
  };

  const handleSelectTemplate = (template: PromptTemplate) => {
    setActivePromptContent({
      promptText: template.promptText,
      systemInstruction: template.systemInstruction,
      model: template.model
    });
    setActivePage('playground');
  };

  const handleRetryFailure = (run: EvalRun) => {
    setActivePromptContent({
      promptText: run.promptText,
      systemInstruction: run.systemInstruction,
      model: run.model
    });
    setActivePage('playground');
  };

  const handleSelectRunFromDashboard = (run: EvalRun) => {
    setSelectedRun(run);
    setActivePage('eval');
  };

  const renderActiveView = () => {
    switch (activePage) {
      case 'dashboard':
        return (
          <DashboardView
            runs={runs}
            reports={reports}
            onNavigate={setActivePage}
            onSelectRun={handleSelectRunFromDashboard}
            onAddRun={handleAddRun}
          />
        );
      case 'playground':
        return (
          <PlaygroundView
            onAddRun={handleAddRun}
            templates={templates}
            onSaveTemplate={handleSaveTemplate}
            activePromptContent={activePromptContent}
            clearActivePromptContent={() => setActivePromptContent(undefined)}
          />
        );
      case 'lab':
        return (
          <PromptLabView
            templates={templates}
            onSelectTemplate={handleSelectTemplate}
            onDeleteTemplate={handleDeleteTemplate}
            onUpdateTemplate={handleUpdateTemplate}
          />
        );
      case 'eval':
        return <EvaluationEngineView runs={runs} selectedRun={selectedRun} />;
      case 'comparison':
        return <ComparisonView runs={runs} />;
      case 'benchmarks':
        return <BenchmarksView benchmarks={benchmarks} onTriggerSuiteRun={handleTriggerSuiteRun} />;
      case 'analytics':
        return <AnalyticsView runs={runs} />;
      case 'failures':
        return <FailureExplorerView runs={runs} onRetry={handleRetryFailure} />;
      case 'reviewer':
        return <ReviewerView onLoadIntoPlayground={handleLoadPromptToPlayground} />;
      case 'cost':
        return <CostDashboardView runs={runs} />;
      case 'leaderboards':
        return <LeaderboardsView runs={runs} />;
      case 'reports':
        return <ReportsView reports={reports} runs={runs} onGenerateReport={handleGenerateReport} />;
      default:
        return (
          <DashboardView
            runs={runs}
            reports={reports}
            onNavigate={setActivePage}
            onSelectRun={handleSelectRunFromDashboard}
            onAddRun={handleAddRun}
          />
        );
    }
  };

  const failureCount = runs.filter(r => r.status === 'failed').length;

  return (
    <div className="min-h-screen bg-[#09090B] flex text-gray-300 font-sans">
      {/* Sidebar Layout */}
      <Sidebar activePage={activePage} onPageChange={setActivePage} failureCount={failureCount} />

      {/* Main Workspace Frame */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <Header activePage={activePage} onSearchClick={() => setCommandPaletteOpen(true)} />

        {/* Dynamic View Canvas */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto">
          <div className="max-w-[1400px] mx-auto animate-fade-in">
            {renderActiveView()}
          </div>
        </main>
      </div>

      {/* Spot-light Search Dialog */}
      {commandPaletteOpen && (
        <CommandPalette
          isOpen={commandPaletteOpen}
          onClose={() => setCommandPaletteOpen(false)}
          onNavigate={setActivePage}
        />
      )}
    </div>
  );
}
