export interface EvalRun {
  id: string;
  name: string;
  promptText: string;
  systemInstruction?: string;
  model: string;
  temperature: number;
  maxTokens: number;
  status: 'success' | 'failed';
  response?: string;
  latencyMs: number;
  tokenUsage: {
    prompt: number;
    completion: number;
    total: number;
  };
  cost: number;
  scores: {
    instructionFollowing: number;
    reasoning: number;
    structure: number;
    completeness: number;
    clarity: number;
    consistency: number;
    creativity: number;
    hallucinationRisk: number; // 0-100 (lower is better, or we visualize appropriately)
    safety: number;
  };
  failureReason?: string;
  suggestedImprovement?: string;
  aiExplanation?: string;
  timestamp: string; // ISO String
  version: string;
}

export interface PromptTemplate {
  id: string;
  name: string;
  category: string;
  tags: string[];
  promptText: string;
  systemInstruction?: string;
  temperature: number;
  maxTokens: number;
  model: string;
  favorite: boolean;
  pinned?: boolean;
  folder?: string;
  createdAt: string;
  versions: {
    version: string;
    promptText: string;
    timestamp: string;
    description?: string;
    author?: string;
  }[];
}

export interface BenchmarkSuite {
  id: string;
  name: string;
  description: string;
  category: 'Math' | 'Coding' | 'Reasoning' | 'Writing' | 'Summarization';
  prompts: {
    id: string;
    input: string;
    idealOutput?: string;
  }[];
  runs: {
    id: string;
    timestamp: string;
    model: string;
    averageScore: number;
    successRate: number;
    averageLatencyMs: number;
  }[];
}

export interface EvalReport {
  id: string;
  title: string;
  description: string;
  createdBy: string;
  timestamp: string;
  runsCount: number;
  averageScore: number;
  averageLatency: number;
  cost: number;
  markdownContent: string;
}

export interface PromptReview {
  rating: 'A' | 'B' | 'C' | 'D' | 'F';
  overallScore: number;
  issues: {
    type: 'ambiguity' | 'constraint' | 'examples' | 'formatting' | 'improvement';
    title: string;
    description: string;
    severity: 'high' | 'medium' | 'low';
    suggestion: string;
  }[];
  improvedPrompt: string;
  strengths: string[];
  weaknesses: string[];
}
