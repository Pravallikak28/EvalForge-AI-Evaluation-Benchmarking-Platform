import React, { useState } from 'react';
import { PromptTemplate } from '../types';
import {
  Search,
  Star,
  Plus,
  Folder,
  Calendar,
  BookOpen,
  ChevronRight,
  Terminal,
  Sparkles,
  Check,
  Trash2,
  Pin,
  FolderOpen,
  GitBranch,
  History,
  CornerDownRight,
  User,
  ArrowRight,
  ChevronDown
} from 'lucide-react';
import PromptDiff from './PromptDiff';

interface PromptLabViewProps {
  templates: PromptTemplate[];
  onSelectTemplate: (template: PromptTemplate) => void; // triggers playground navigation
  onDeleteTemplate?: (id: string) => void;
  onUpdateTemplate?: (template: PromptTemplate) => void;
}

export default function PromptLabView({
  templates,
  onSelectTemplate,
  onDeleteTemplate,
  onUpdateTemplate
}: PromptLabViewProps) {
  const [search, setSearch] = useState('');
  const [selectedFolder, setSelectedFolder] = useState<string>('All');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(templates[0]?.id || '');
  const [activeTab, setActiveTab] = useState<'specs' | 'timeline' | 'compare' | 'commit'>('specs');

  // Interactive Commit Form State
  const [newPromptText, setNewPromptText] = useState('');
  const [commitAuthor, setCommitAuthor] = useState('pravallikak2016@gmail.com');
  const [commitDescription, setCommitDescription] = useState('');
  const [commitVersion, setCommitVersion] = useState('');
  const [commitSuccess, setCommitSuccess] = useState(false);

  // Compare state
  const [compareVerA, setCompareVerA] = useState('');
  const [compareVerB, setCompareVerB] = useState('');

  const activeTemplate = templates.find(t => t.id === selectedTemplateId) || templates[0];

  // Set initial commit form state when template changes
  React.useEffect(() => {
    if (activeTemplate) {
      setNewPromptText(activeTemplate.promptText);
      // Auto-compute next version suggestion (e.g. major minor increment)
      const currentVer = activeTemplate.versions[0]?.version || '1.0.0';
      const parts = currentVer.split('.').map(Number);
      if (parts.length === 3) {
        parts[2] += 1; // patch bump suggestion
        setCommitVersion(parts.join('.'));
      } else {
        setCommitVersion('1.1.0');
      }
      setCommitDescription('');
      setCommitSuccess(false);

      // Reset compare versions
      if (activeTemplate.versions.length >= 2) {
        setCompareVerA(activeTemplate.versions[1].version);
        setCompareVerB(activeTemplate.versions[0].version);
      } else {
        setCompareVerA(activeTemplate.versions[0]?.version || '1.0.0');
        setCompareVerB(activeTemplate.versions[0]?.version || '1.0.0');
      }
    }
  }, [activeTemplate]);

  // Extract foldered collections
  const folders = ['All', 'Production Utilities', 'SQL Engineering', 'Agent Classifiers', 'Math solvers', 'Unfoldered'];

  // Pin / Unpin trigger
  const handleTogglePin = (tpl: PromptTemplate) => {
    if (onUpdateTemplate) {
      onUpdateTemplate({
        ...tpl,
        pinned: !tpl.pinned
      });
    }
  };

  // Favorite / Unfavorite trigger
  const handleToggleFavorite = (tpl: PromptTemplate) => {
    if (onUpdateTemplate) {
      onUpdateTemplate({
        ...tpl,
        favorite: !tpl.favorite
      });
    }
  };

  // Commit dynamic versioning
  const handleCommitVersion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTemplate || !newPromptText || !commitVersion) return;

    const newVersionNode = {
      version: commitVersion,
      promptText: newPromptText,
      timestamp: new Date().toISOString(),
      description: commitDescription || 'Modified prompt constraints and guidelines',
      author: commitAuthor
    };

    const updatedTemplate: PromptTemplate = {
      ...activeTemplate,
      promptText: newPromptText,
      versions: [newVersionNode, ...activeTemplate.versions]
    };

    if (onUpdateTemplate) {
      onUpdateTemplate(updatedTemplate);
      setCommitSuccess(true);
      setTimeout(() => {
        setCommitSuccess(false);
        setActiveTab('timeline');
      }, 1500);
    }
  };

  // Restore old version
  const handleRestoreVersion = (verText: string, verNum: string) => {
    if (!activeTemplate) return;
    
    const newVersionNode = {
      version: `${verNum}-restored`,
      promptText: verText,
      timestamp: new Date().toISOString(),
      description: `Restored back to version v${verNum}`,
      author: 'pravallikak2016@gmail.com'
    };

    const updatedTemplate: PromptTemplate = {
      ...activeTemplate,
      promptText: verText,
      versions: [newVersionNode, ...activeTemplate.versions]
    };

    if (onUpdateTemplate) {
      onUpdateTemplate(updatedTemplate);
      alert(`Restored template to version v${verNum} successfully!`);
    }
  };

  // Filter templates list
  const filtered = templates.filter(t => {
    const matchesSearch =
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.promptText.toLowerCase().includes(search.toLowerCase()) ||
      t.tags.some(tag => tag.toLowerCase().includes(search.toLowerCase()));

    let matchesFolder = true;
    if (selectedFolder !== 'All') {
      if (selectedFolder === 'Unfoldered') {
        matchesFolder = !t.folder;
      } else {
        matchesFolder = t.folder === selectedFolder || t.category === selectedFolder;
      }
    }
    return matchesSearch && matchesFolder;
  });

  // Sort: Pinned items stay strictly at the top!
  const sortedTemplates = [...filtered].sort((a, b) => {
    const aPin = a.pinned ? 1 : 0;
    const bPin = b.pinned ? 1 : 0;
    if (aPin !== bPin) return bPin - aPin;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  // Get prompts text for compare mapping
  const promptTextA = activeTemplate?.versions.find(v => v.version === compareVerA)?.promptText || '';
  const promptTextB = activeTemplate?.versions.find(v => v.version === compareVerB)?.promptText || '';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Templates Directory & Folder Explorer (5 Columns) */}
      <div className="bg-[#111216] border border-[#272832] rounded-xl p-4 lg:col-span-5 flex flex-col space-y-4">
        {/* Header Title */}
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
            <FolderOpen className="w-4 h-4 text-blue-400" />
            <span>Prompt Directory</span>
          </h3>
          <span className="text-[10px] font-mono text-gray-500">{sortedTemplates.length} templates</span>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-gray-500 absolute left-3 top-2.5" />
          <input
            type="text"
            className="w-full bg-[#09090B] border border-[#272832] text-xs text-white rounded-lg pl-9 pr-3 py-2 focus:outline-none focus:border-blue-500 font-sans"
            placeholder="Search prompt templates..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {/* Folder/Collection Navigation */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 text-[10px] font-bold uppercase font-mono">
          {folders.map(fold => (
            <button
              key={fold}
              onClick={() => setSelectedFolder(fold)}
              className={`px-2.5 py-1 rounded transition-all shrink-0 cursor-pointer border ${
                selectedFolder === fold
                  ? 'bg-blue-600/10 border-blue-500 text-blue-400'
                  : 'bg-[#09090B] border-[#272832] text-gray-400 hover:text-white'
              }`}
            >
              {fold}
            </button>
          ))}
        </div>

        {/* Directory list of prompt cards */}
        <div className="flex-1 space-y-2 overflow-y-auto max-h-[480px] pr-1">
          {sortedTemplates.length === 0 ? (
            <div className="text-center text-gray-500 text-xs py-12 font-sans">
              No prompt templates match filters.
            </div>
          ) : (
            sortedTemplates.map(tpl => {
              const isActive = activeTemplate?.id === tpl.id;
              return (
                <div
                  key={tpl.id}
                  onClick={() => setSelectedTemplateId(tpl.id)}
                  className={`p-3 rounded-lg border cursor-pointer transition-all ${
                    isActive
                      ? 'bg-blue-600/10 border-blue-500 text-white'
                      : 'bg-[#09090B] border-[#272832]/80 text-gray-300 hover:border-gray-600'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      {tpl.pinned && <Pin className="w-3.5 h-3.5 text-blue-400 fill-blue-500 rotate-45 shrink-0" />}
                      <span className="text-[10px] bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded font-bold font-mono uppercase">
                        {tpl.folder || tpl.category || 'Utility'}
                      </span>
                    </div>

                    {/* Interactive quick stars & pins */}
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleTogglePin(tpl);
                        }}
                        className="text-gray-500 hover:text-blue-400 transition-colors p-0.5"
                        title={tpl.pinned ? "Unpin Prompt" : "Pin Prompt"}
                      >
                        <Pin className={`w-3.5 h-3.5 ${tpl.pinned ? 'text-blue-400 fill-blue-400 rotate-45' : ''}`} />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleFavorite(tpl);
                        }}
                        className="text-gray-500 hover:text-amber-400 transition-colors p-0.5"
                        title="Favorite"
                      >
                        <Star className={`w-3.5 h-3.5 ${tpl.favorite ? 'text-amber-400 fill-amber-400' : ''}`} />
                      </button>
                    </div>
                  </div>

                  <h4 className="text-xs font-bold text-white mt-2 font-sans">{tpl.name}</h4>
                  <p className="text-[11px] text-gray-500 truncate mt-1 font-mono">{tpl.promptText}</p>

                  <div className="flex items-center justify-between mt-3 text-[10px] text-gray-500 font-mono">
                    <div className="flex gap-1 truncate max-w-[70%]">
                      {tpl.tags.slice(0, 2).map(tag => (
                        <span key={tag} className="text-blue-400">#{tag}</span>
                      ))}
                    </div>
                    <span className="font-bold text-gray-400">v{tpl.versions[0]?.version || '1.0.0'}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Interactive Version Workspace Details (7 Columns) */}
      <div className="bg-[#111216] border border-[#272832] rounded-xl p-5 lg:col-span-7 flex flex-col justify-between">
        {activeTemplate ? (
          <div className="space-y-4 flex-1 flex flex-col justify-between">
            <div>
              {/* Template Title Banner */}
              <div className="flex items-start justify-between pb-3 border-b border-[#272832]/60">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-white font-sans">{activeTemplate.name}</h3>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleTogglePin(activeTemplate)}
                        className={`p-1 rounded ${activeTemplate.pinned ? 'text-blue-400 hover:bg-blue-500/10' : 'text-gray-500 hover:bg-zinc-800'}`}
                      >
                        <Pin className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleToggleFavorite(activeTemplate)}
                        className={`p-1 rounded ${activeTemplate.favorite ? 'text-amber-400 hover:bg-amber-500/10' : 'text-gray-500 hover:bg-zinc-800'}`}
                      >
                        <Star className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mt-1.5 text-[10px] text-gray-500 font-mono">
                    <Folder className="w-3.5 h-3.5" />
                    <span className="uppercase font-bold">{activeTemplate.folder || activeTemplate.category}</span>
                    <span>•</span>
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Created {new Date(activeTemplate.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {onDeleteTemplate && (
                    <button
                      onClick={() => {
                        onDeleteTemplate(activeTemplate.id);
                        setSelectedTemplateId('');
                      }}
                      className="text-gray-500 hover:text-rose-400 p-1.5 rounded hover:bg-rose-500/10 transition-colors cursor-pointer"
                      title="Delete Template"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Advanced Version Control Navigation Tabs */}
              <div className="flex border-b border-white/5 font-mono text-[10px] font-bold mt-3">
                <button
                  onClick={() => setActiveTab('specs')}
                  className={`px-4 py-2 border-b-2 cursor-pointer ${
                    activeTab === 'specs' ? 'border-blue-500 text-white' : 'border-transparent text-gray-500 hover:text-white'
                  }`}
                >
                  Specs
                </button>
                <button
                  onClick={() => setActiveTab('timeline')}
                  className={`px-4 py-2 border-b-2 cursor-pointer flex items-center gap-1.5 ${
                    activeTab === 'timeline' ? 'border-blue-500 text-white' : 'border-transparent text-gray-500 hover:text-white'
                  }`}
                >
                  <History className="w-3.5 h-3.5 text-blue-400" />
                  <span>Version Timeline ({activeTemplate.versions.length})</span>
                </button>
                <button
                  onClick={() => setActiveTab('compare')}
                  className={`px-4 py-2 border-b-2 cursor-pointer flex items-center gap-1.5 ${
                    activeTab === 'compare' ? 'border-blue-500 text-white' : 'border-transparent text-gray-500 hover:text-white'
                  }`}
                >
                  <GitBranch className="w-3.5 h-3.5 text-teal-400" />
                  <span>Visual Diff Comparison</span>
                </button>
                <button
                  onClick={() => setActiveTab('commit')}
                  className={`px-4 py-2 border-b-2 cursor-pointer flex items-center gap-1.5 ${
                    activeTab === 'commit' ? 'border-blue-500 text-white' : 'border-transparent text-gray-500 hover:text-white'
                  }`}
                >
                  <Plus className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Commit New Version</span>
                </button>
              </div>

              {/* Tab Outputs */}
              <div className="pt-4 space-y-4">
                {activeTab === 'specs' && (
                  <div className="space-y-4">
                    {/* Model Details */}
                    <div className="grid grid-cols-4 gap-3 bg-[#09090B] p-3 rounded-lg border border-[#272832]/60 text-center font-mono">
                      <div>
                        <span className="block text-[8px] text-gray-500 uppercase font-sans">Model Class</span>
                        <span className="text-[10px] font-bold text-gray-300">
                          {activeTemplate.model === 'gemini-3.1-pro-preview' ? '3.1 Pro' : '3.5 Flash'}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[8px] text-gray-500 uppercase font-sans">Temperature</span>
                        <span className="text-[10px] font-bold text-gray-300">{activeTemplate.temperature}</span>
                      </div>
                      <div>
                        <span className="block text-[8px] text-gray-500 uppercase font-sans">Max Tokens</span>
                        <span className="text-[10px] font-bold text-gray-300">{activeTemplate.maxTokens}</span>
                      </div>
                      <div>
                        <span className="block text-[8px] text-gray-500 uppercase font-sans">Release Version</span>
                        <span className="text-[10px] font-bold text-gray-300">v{activeTemplate.versions[0]?.version || '1.0.0'}</span>
                      </div>
                    </div>

                    {/* System Instruction */}
                    {activeTemplate.systemInstruction && (
                      <div>
                        <span className="block text-[9px] font-bold text-gray-500 mb-1 font-mono uppercase">System Directive Context</span>
                        <div className="bg-[#09090B] p-2.5 rounded-lg border border-[#272832]/60 text-xs text-gray-300 font-mono leading-relaxed">
                          {activeTemplate.systemInstruction}
                        </div>
                      </div>
                    )}

                    {/* Active Prompt Code */}
                    <div>
                      <span className="block text-[9px] font-bold text-gray-500 mb-1 font-mono uppercase">Prompt Template Code</span>
                      <div className="bg-[#09090B] p-3 rounded-lg border border-[#272832]/60 text-xs text-white font-mono leading-relaxed max-h-[180px] overflow-y-auto">
                        {activeTemplate.promptText}
                      </div>
                    </div>
                  </div>
                )}

                {/* Vertical Git-Style Timeline */}
                {activeTab === 'timeline' && (
                  <div className="space-y-4">
                    <span className="block text-[9px] font-bold text-gray-500 font-mono uppercase">Commits History Timeline</span>
                    <div className="relative border-l border-zinc-800 ml-4 pl-6 space-y-5 max-h-[300px] overflow-y-auto py-1">
                      {activeTemplate.versions.map((ver, idx) => (
                        <div key={idx} className="relative group">
                          {/* Circle indicator node */}
                          <div className={`absolute -left-[31px] top-1.5 w-2.5 h-2.5 rounded-full border-2 ${
                            idx === 0 ? 'bg-blue-500 border-blue-400' : 'bg-zinc-900 border-zinc-700'
                          }`} />

                          <div className="bg-[#09090B] border border-white/5 p-3 rounded-xl hover:border-zinc-700/50 transition-all">
                            <div className="flex items-center justify-between text-[10px] font-mono mb-1">
                              <div className="flex items-center gap-1.5">
                                <span className="text-blue-400 font-black">v{ver.version}</span>
                                <span className="text-zinc-600">|</span>
                                <span className="text-gray-300 flex items-center gap-1 font-sans">
                                  <User className="w-3 h-3 text-gray-500" />
                                  {ver.author || 'pravallikak2016@gmail.com'}
                                </span>
                              </div>
                              <span className="text-gray-500">{new Date(ver.timestamp).toLocaleString()}</span>
                            </div>

                            <p className="text-[11px] text-zinc-400 mt-1 font-sans leading-relaxed">
                              {ver.description || 'Committed prompt improvements'}
                            </p>

                            <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/5">
                              <span className="text-[9px] font-mono text-zinc-500 truncate max-w-[70%]">
                                SHA256: {Math.random().toString(16).substr(2, 8)}
                              </span>
                              
                              <button
                                onClick={() => handleRestoreVersion(ver.promptText, ver.version)}
                                className="text-[9px] text-blue-400 font-bold hover:text-blue-300 font-mono cursor-pointer uppercase flex items-center gap-1"
                              >
                                <span>Restore as Active</span>
                                <ArrowRight className="w-2.5 h-2.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Side-by-Side Visual Diff comparisons */}
                {activeTab === 'compare' && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 bg-zinc-900 p-2 rounded-lg border border-white/5 font-mono text-[10px] font-bold">
                      <div className="flex-1">
                        <label className="block text-gray-500 text-[8px] uppercase mb-1">Compare Version A (Original)</label>
                        <select
                          value={compareVerA}
                          onChange={e => setCompareVerA(e.target.value)}
                          className="w-full bg-[#09090B] text-white border border-[#272832] rounded p-1"
                        >
                          {activeTemplate.versions.map(v => (
                            <option key={v.version} value={v.version}>v{v.version}</option>
                          ))}
                        </select>
                      </div>

                      <span className="text-gray-500 self-end mb-1">vs</span>

                      <div className="flex-1">
                        <label className="block text-gray-500 text-[8px] uppercase mb-1">Compare Version B (Modified)</label>
                        <select
                          value={compareVerB}
                          onChange={e => setCompareVerB(e.target.value)}
                          className="w-full bg-[#09090B] text-white border border-[#272832] rounded p-1"
                        >
                          {activeTemplate.versions.map(v => (
                            <option key={v.version} value={v.version}>v{v.version}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <PromptDiff
                      promptA={promptTextA}
                      promptB={promptTextB}
                      titleA={`Version ${compareVerA}`}
                      titleB={`Version ${compareVerB}`}
                    />
                  </div>
                )}

                {/* Commit New Version Form */}
                {activeTab === 'commit' && (
                  <form onSubmit={handleCommitVersion} className="space-y-4">
                    <div className="grid grid-cols-2 gap-3 font-mono text-[10px]">
                      <div>
                        <label className="block text-gray-400 mb-1 font-bold">COMMIT AUTHOR EMAIL</label>
                        <input
                          type="email"
                          required
                          value={commitAuthor}
                          onChange={e => setCommitAuthor(e.target.value)}
                          className="w-full bg-[#09090B] text-white border border-[#272832] rounded p-2 focus:outline-none focus:border-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-400 mb-1 font-bold">VERSION CODE (e.g. 1.1.0)</label>
                        <input
                          type="text"
                          required
                          value={commitVersion}
                          onChange={e => setCommitVersion(e.target.value)}
                          className="w-full bg-[#09090B] text-white border border-[#272832] rounded p-2 focus:outline-none focus:border-blue-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono font-bold text-gray-400 mb-1">CHANGE DESCRIPTION</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Optimized the context limits and wording constraints"
                        value={commitDescription}
                        onChange={e => setCommitDescription(e.target.value)}
                        className="w-full bg-[#09090B] text-white text-xs border border-[#272832] rounded p-2.5 focus:outline-none focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono font-bold text-gray-400 mb-1">MODIFIED PROMPT TEMPLATE CODE</label>
                      <textarea
                        required
                        rows={5}
                        value={newPromptText}
                        onChange={e => setNewPromptText(e.target.value)}
                        className="w-full bg-[#09090B] text-white text-xs font-mono border border-[#272832] rounded p-3 focus:outline-none focus:border-blue-500"
                      />
                    </div>

                    {commitSuccess && (
                      <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded text-emerald-400 text-xs font-semibold flex items-center gap-1.5 animate-pulse">
                        <Check className="w-4 h-4" />
                        <span>Committed new version successfully! Redirecting...</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      className="w-full flex items-center justify-center gap-1.5 py-2 px-4 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded transition-colors cursor-pointer uppercase"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Commit Version Node</span>
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* Load template into active execution sandbox */}
            <div className="pt-4 border-t border-[#272832]/60 flex gap-3">
              <button
                onClick={() => onSelectTemplate(activeTemplate)}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white transition-all cursor-pointer"
              >
                <Terminal className="w-4 h-4" />
                <span>Load in Playground Sandbox</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center text-gray-500 text-xs py-12 flex-1 flex flex-col items-center justify-center">
            <BookOpen className="w-8 h-8 text-gray-600 mb-2" />
            <span>Select a template to inspect details.</span>
          </div>
        )}
      </div>
    </div>
  );
}
