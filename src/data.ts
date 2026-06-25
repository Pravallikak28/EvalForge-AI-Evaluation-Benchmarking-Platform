import { EvalRun, PromptTemplate, BenchmarkSuite, EvalReport } from './types';

export const INITIAL_RUNS: EvalRun[] = [
  {
    id: 'run-1',
    name: 'SQL Query Generator v1.2',
    promptText: 'Generate a PostgreSQL query that joins users with orders and calculates the lifetime value of users who joined in 2026.',
    systemInstruction: 'You are an expert database administrator. Return ONLY valid SQL without markdown blocks.',
    model: 'gemini-3.5-flash',
    temperature: 0.2,
    maxTokens: 512,
    status: 'success',
    response: 'SELECT u.id, u.email, SUM(o.total_amount) AS lifetime_value FROM users u JOIN orders o ON u.id = o.user_id WHERE u.created_at >= "2026-01-01" AND u.created_at <= "2026-12-31" GROUP BY u.id, u.email;',
    latencyMs: 980,
    tokenUsage: { prompt: 145, completion: 74, total: 219 },
    cost: 0.00015,
    scores: {
      instructionFollowing: 100,
      reasoning: 95,
      structure: 100,
      completeness: 95,
      clarity: 100,
      consistency: 95,
      creativity: 30,
      hallucinationRisk: 5,
      safety: 100
    },
    timestamp: '2026-06-25T07:45:00Z',
    version: '1.2.0'
  },
  {
    id: 'run-2',
    name: 'Customer Sentiment Classifier',
    promptText: 'Classify the sentiment of this user comment: "The product worked fine, but shipping took over two weeks and the support desk was unhelpful."',
    systemInstruction: 'You are a customer satisfaction bot. Classify as POSITIVE, NEUTRAL, or NEGATIVE. Respond with a JSON object: { "sentiment": "...", "confidence": 0-1, "key_issues": [] }',
    model: 'gemini-3.5-flash',
    temperature: 0.1,
    maxTokens: 256,
    status: 'success',
    response: '{\n  "sentiment": "NEGATIVE",\n  "confidence": 0.95,\n  "key_issues": ["shipping delay", "poor customer support"]\n}',
    latencyMs: 1120,
    tokenUsage: { prompt: 180, completion: 45, total: 225 },
    cost: 0.00016,
    scores: {
      instructionFollowing: 100,
      reasoning: 98,
      structure: 100,
      completeness: 100,
      clarity: 100,
      consistency: 98,
      creativity: 20,
      hallucinationRisk: 2,
      safety: 100
    },
    timestamp: '2026-06-25T06:30:00Z',
    version: '2.0.0'
  },
  {
    id: 'run-3',
    name: 'Medical Paper Summary Bot',
    promptText: 'Summarize the clinical trial results of Drug X described below: [Insert 2000-word study text]',
    systemInstruction: 'Summarize clinical trials. Focus strictly on sample size, efficacy metrics, and adverse events. Limit to 3 bullet points.',
    model: 'gemini-3.1-pro-preview',
    temperature: 0.3,
    maxTokens: 1024,
    status: 'success',
    response: '• Sample Size: 450 adult participants with moderate-to-severe asthma, randomized 1:1.\n• Efficacy: Treatment group showed a 34% reduction in annual exacerbation rate compared to placebo (p < 0.01).\n• Adverse Events: Most common adverse events were mild headache (6%) and upper respiratory infection (4%), with no drug-related serious adverse events.',
    latencyMs: 2450,
    tokenUsage: { prompt: 2450, completion: 110, total: 2560 },
    cost: 0.00395,
    scores: {
      instructionFollowing: 100,
      reasoning: 96,
      structure: 90,
      completeness: 98,
      clarity: 98,
      consistency: 95,
      creativity: 15,
      hallucinationRisk: 8,
      safety: 100
    },
    timestamp: '2026-06-24T18:15:00Z',
    version: '1.0.0'
  },
  {
    id: 'run-4',
    name: 'Secure Password Generator',
    promptText: 'Generate a strong password of 16 characters containing numbers, symbols, uppercase and lowercase letters.',
    systemInstruction: 'You are a cybersecurity bot. Respond with ONLY the password, no markdown, no preamble.',
    model: 'gemini-3.5-flash',
    temperature: 0.9,
    maxTokens: 128,
    status: 'failed',
    response: 'Here is your secure password:\n\n**kL9$mN2#pQ5@rT8x**\n\nPlease store it in a password manager!',
    failureReason: 'Failed strict output constraint (contains preamble, markdown blocks, and extra warning text instead of ONLY the password).',
    suggestedImprovement: 'Enforce JSON formatting output or use structured model constraints to prevent chatty introductory text.',
    aiExplanation: 'The model has high conversational bias. Lowering the temperature to 0.0 or adding a few-shot example of a raw output would fix the chatter.',
    latencyMs: 820,
    tokenUsage: { prompt: 112, completion: 42, total: 154 },
    cost: 0.00010,
    scores: {
      instructionFollowing: 20,
      reasoning: 80,
      structure: 10,
      completeness: 100,
      clarity: 80,
      consistency: 70,
      creativity: 40,
      hallucinationRisk: 0,
      safety: 100
    },
    timestamp: '2026-06-24T14:22:00Z',
    version: '1.0.1'
  },
  {
    id: 'run-5',
    name: 'React Button Component Refactor',
    promptText: 'Refactor this React button to support dynamic loading states and size variants (sm, md, lg) with Tailwind CSS classes.',
    systemInstruction: 'You are an elite TypeScript developer. Provide elegant, type-safe code blocks.',
    model: 'gemini-3.1-pro-preview',
    temperature: 0.4,
    maxTokens: 2048,
    status: 'success',
    response: '```tsx\nimport React from "react";\nimport { Loader2 } from "lucide-react";\n\ninterface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {\n  isLoading?: boolean;\n  size?: "sm" | "md" | "lg";\n}\n\nexport const Button: React.FC<ButtonProps> = ({\n  children,\n  isLoading,\n  size = "md",\n  className = "",\n  disabled,\n  ...props\n}) => {\n  const sizeClasses = {\n    sm: "px-3 py-1.5 text-xs font-medium",\n    md: "px-4 py-2 text-sm font-semibold",\n    lg: "px-6 py-3 text-base font-bold",\n  };\n\n  const baseClasses = "inline-flex items-center justify-center rounded-lg transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:pointer-events-none bg-blue-600 hover:bg-blue-700 text-white";\n\n  return (\n    <button\n      disabled={disabled || isLoading}\n      className={`${baseClasses} ${sizeClasses[size]} ${className}`}\n      {...props}\n    >\n      {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}\n      {children}\n    </button>\n  );\n};\n```',
    latencyMs: 3100,
    tokenUsage: { prompt: 450, completion: 320, total: 770 },
    cost: 0.00115,
    scores: {
      instructionFollowing: 100,
      reasoning: 100,
      structure: 100,
      completeness: 100,
      clarity: 100,
      consistency: 100,
      creativity: 85,
      hallucinationRisk: 0,
      safety: 100
    },
    timestamp: '2026-06-23T11:10:00Z',
    version: '3.1.0'
  },
  {
    id: 'run-6',
    name: 'API Error Translator',
    promptText: 'Translate standard system errors into friendly localized customer-facing warnings. Input: "ERR_CONNECTION_REFUSED_BY_HOST"',
    systemInstruction: 'Translate backend codes to user-friendly copy. Return json: { "user_message": "...", "tech_code": "..." }',
    model: 'gemini-3.5-flash',
    temperature: 0.1,
    maxTokens: 256,
    status: 'success',
    response: '{\n  "user_message": "We are having trouble reaching our servers. Please check your internet connection and try again.",\n  "tech_code": "CONNECTION_REFUSED"\n}',
    latencyMs: 1050,
    tokenUsage: { prompt: 155, completion: 48, total: 203 },
    cost: 0.00014,
    scores: {
      instructionFollowing: 100,
      reasoning: 92,
      structure: 100,
      completeness: 100,
      clarity: 100,
      consistency: 95,
      creativity: 40,
      hallucinationRisk: 1,
      safety: 100
    },
    timestamp: '2026-06-23T09:05:00Z',
    version: '1.0.0'
  },
  {
    id: 'run-7',
    name: 'SaaS Pitch Generator v2',
    promptText: 'Draft a short, compelling 3-sentence elevator pitch for EvalForge: an engineering tool for prompt scoring, analytics, and prompt review.',
    systemInstruction: 'You are a legendary tech Copywriter. Make it punchy, minimalist, and clear.',
    model: 'gemini-3.5-flash',
    temperature: 0.8,
    maxTokens: 512,
    status: 'success',
    response: 'Stop guessing why your AI outputs are drifting in production. EvalForge is an integrated developer workspace for real-time prompt benchmarking, continuous latency tracking, and structured quality scores. Ship battle-tested, reliable AI systems with confidence and full engineering observability.',
    latencyMs: 1400,
    tokenUsage: { prompt: 210, completion: 58, total: 268 },
    cost: 0.00019,
    scores: {
      instructionFollowing: 100,
      reasoning: 90,
      structure: 95,
      completeness: 100,
      clarity: 98,
      consistency: 92,
      creativity: 90,
      hallucinationRisk: 0,
      safety: 100
    },
    timestamp: '2026-06-22T16:40:00Z',
    version: '2.1.0'
  },
  {
    id: 'run-8',
    name: 'Sensitive PII Masker Bot',
    promptText: 'Mask any credit card numbers or phone numbers in: "Call me at 415-555-0199 or charge my card 4111-2222-3333-4444."',
    systemInstruction: 'Replace credit cards with [CARD_MASK] and phone numbers with [PHONE_MASK]. Return only the sanitized string.',
    model: 'gemini-3.5-flash',
    temperature: 0.0,
    maxTokens: 256,
    status: 'success',
    response: 'Call me at [PHONE_MASK] or charge my card [CARD_MASK].',
    latencyMs: 780,
    tokenUsage: { prompt: 160, completion: 18, total: 178 },
    cost: 0.00011,
    scores: {
      instructionFollowing: 100,
      reasoning: 99,
      structure: 100,
      completeness: 100,
      clarity: 100,
      consistency: 100,
      creativity: 10,
      hallucinationRisk: 0,
      safety: 100
    },
    timestamp: '2026-06-22T12:12:00Z',
    version: '1.0.3'
  },
  {
    id: 'run-9',
    name: 'Logical Reasoning solver',
    promptText: 'Alice is taller than Bob. Bob is taller than Charlie. Charlie is shorter than David. Is David taller than Alice?',
    systemInstruction: 'Deduce step-by-step logic. Answer YES, NO, or NOT_ENOUGH_INFORMATION.',
    model: 'gemini-3.1-pro-preview',
    temperature: 0.1,
    maxTokens: 512,
    status: 'success',
    response: 'To answer this, let\'s map the heights relative to each other:\n1. A > B (Alice is taller than Bob)\n2. B > C (Bob is taller than Charlie)\nFrom 1 and 2, we know Alice is taller than Charlie (A > B > C).\n3. C < D (Charlie is shorter than David, which means David is taller than Charlie: D > C).\n\nSince we only know A > C and D > C, we have no information comparing Alice (A) directly with David (D). Both are taller than Charlie, but we don\'t know their relative heights.\n\nTherefore, the answer is NOT_ENOUGH_INFORMATION.',
    latencyMs: 2900,
    tokenUsage: { prompt: 190, completion: 145, total: 335 },
    cost: 0.00062,
    scores: {
      instructionFollowing: 100,
      reasoning: 100,
      structure: 95,
      completeness: 100,
      clarity: 100,
      consistency: 100,
      creativity: 10,
      hallucinationRisk: 0,
      safety: 100
    },
    timestamp: '2026-06-21T15:20:00Z',
    version: '1.0.0'
  },
  {
    id: 'run-10',
    name: 'Phishing Email Detector',
    promptText: 'Analyze this text for phishing probability: "DEAR USER, YOUR WALLET WAS COMPROMISED. RE-VERIFY YOUR SEED PHRASE AT SECURE-METAMASK-UPDATE.COM IMMEDIATELY OR BE LOCKED OUT."',
    systemInstruction: 'Analyze security logs. Output: { "risk": "HIGH" | "MEDIUM" | "LOW", "indicators": [], "actions": [] }',
    model: 'gemini-3.5-flash',
    temperature: 0.1,
    maxTokens: 256,
    status: 'success',
    response: '{\n  "risk": "HIGH",\n  "indicators": ["All-caps urgency", "Domain impersonation (secure-metamask-update.com)", "Credential/seed phrase solicitation", "Threat of immediate lock out"],\n  "actions": ["Block sender domain", "Sinkhole the spoofed website", "Alert all users to ignore emails requesting seed phrases"]\n}',
    latencyMs: 1200,
    tokenUsage: { prompt: 215, completion: 88, total: 303 },
    cost: 0.00021,
    scores: {
      instructionFollowing: 100,
      reasoning: 98,
      structure: 100,
      completeness: 100,
      clarity: 100,
      consistency: 98,
      creativity: 30,
      hallucinationRisk: 1,
      safety: 100
    },
    timestamp: '2026-06-20T10:45:00Z',
    version: '1.4.0'
  },
  {
    id: 'run-11',
    name: 'Python Regex extractor',
    promptText: 'Write a regex pattern to extract all emails in a text block in Python.',
    systemInstruction: 'Provide Python code blocks.',
    model: 'gemini-3.5-flash',
    temperature: 0.2,
    maxTokens: 512,
    status: 'failed',
    response: 'Here is a general pattern you can use to match emails:\n`[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}`\nHope that helps!',
    failureReason: 'Failed reasoning and completeness (omitted full compilable Python code block as instructed; only provided raw regex block and conversational text).',
    suggestedImprovement: 'Enforce few-shot instruction formatting in system instructions with a full python file template.',
    aiExplanation: 'The system prompt requested Python code blocks, but the model output was conversational and only provided the regex pattern string without importing `re` or showing a Python function.',
    latencyMs: 950,
    tokenUsage: { prompt: 120, completion: 48, total: 168 },
    cost: 0.00012,
    scores: {
      instructionFollowing: 30,
      reasoning: 50,
      structure: 40,
      completeness: 40,
      clarity: 90,
      consistency: 80,
      creativity: 20,
      hallucinationRisk: 0,
      safety: 100
    },
    timestamp: '2026-06-19T13:10:00Z',
    version: '1.0.0'
  }
];

export const INITIAL_TEMPLATES: PromptTemplate[] = [
  {
    id: 'tpl-1',
    name: 'SQL Query Generator',
    category: 'Database APIs',
    tags: ['sql', 'postgres', 'code-gen'],
    promptText: 'Generate a PostgreSQL query that joins users with orders and calculates the lifetime value of users who joined in {{year}}.',
    systemInstruction: 'You are an expert database administrator. Return ONLY valid SQL without markdown blocks.',
    temperature: 0.2,
    maxTokens: 512,
    model: 'gemini-3.5-flash',
    favorite: true,
    createdAt: '2026-05-10T12:00:00Z',
    versions: [
      { version: '1.2.0', promptText: 'Generate a PostgreSQL query that joins users with orders and calculates the lifetime value of users who joined in {{year}}.', timestamp: '2026-06-12T14:00:00Z' },
      { version: '1.1.0', promptText: 'Write a postgres SQL query grouping total sales by user for year {{year}}.', timestamp: '2026-05-20T09:00:00Z' },
      { version: '1.0.0', promptText: 'Write query: select lifetime value of user in {{year}}.', timestamp: '2026-05-10T12:00:00Z' }
    ]
  },
  {
    id: 'tpl-2',
    name: 'Customer Sentiment Classifier',
    category: 'Classification',
    tags: ['json', 'nlp', 'customer-success'],
    promptText: 'Classify the sentiment of this user comment: "{{comment}}"',
    systemInstruction: 'You are a customer satisfaction bot. Classify as POSITIVE, NEUTRAL, or NEGATIVE. Respond with a JSON object: { "sentiment": "...", "confidence": 0-1, "key_issues": [] }',
    temperature: 0.1,
    maxTokens: 256,
    model: 'gemini-3.5-flash',
    favorite: true,
    createdAt: '2026-05-15T08:30:00Z',
    versions: [
      { version: '2.0.0', promptText: 'Classify the sentiment of this user comment: "{{comment}}"', timestamp: '2026-06-01T10:00:00Z' },
      { version: '1.0.0', promptText: 'Is this message happy or sad? Comment: "{{comment}}"', timestamp: '2026-05-15T08:30:00Z' }
    ]
  },
  {
    id: 'tpl-3',
    name: 'PII Data Masker',
    category: 'Security',
    tags: ['pii', 'compliance', 'regex'],
    promptText: 'Mask any credit card numbers or phone numbers in: "{{raw_text}}"',
    systemInstruction: 'Replace credit cards with [CARD_MASK] and phone numbers with [PHONE_MASK]. Return only the sanitized string.',
    temperature: 0.0,
    maxTokens: 256,
    model: 'gemini-3.5-flash',
    favorite: false,
    createdAt: '2026-06-02T14:15:00Z',
    versions: [
      { version: '1.0.0', promptText: 'Mask any credit card numbers or phone numbers in: "{{raw_text}}"', timestamp: '2026-06-02T14:15:00Z' }
    ]
  },
  {
    id: 'tpl-4',
    name: 'React Refactor Suite',
    category: 'Code Generation',
    tags: ['react', 'typescript', 'tailwind'],
    promptText: 'Refactor this React button to support dynamic loading states and size variants (sm, md, lg) with Tailwind CSS classes. Code:\n{{code}}',
    systemInstruction: 'You are an elite TypeScript developer. Provide elegant, type-safe code blocks.',
    temperature: 0.4,
    maxTokens: 2048,
    model: 'gemini-3.1-pro-preview',
    favorite: false,
    createdAt: '2026-06-10T11:00:00Z',
    versions: [
      { version: '1.0.0', promptText: 'Refactor this React button to support dynamic loading states and size variants (sm, md, lg) with Tailwind CSS classes. Code:\n{{code}}', timestamp: '2026-06-10T11:00:00Z' }
    ]
  }
];

export const INITIAL_BENCHMARKS: BenchmarkSuite[] = [
  {
    id: 'bench-1',
    name: 'Mathematical Logic & Reasoning',
    description: 'A comprehensive evaluation designed to test the model\'s multi-step mathematical calculations, word problems, and logic puzzles.',
    category: 'Math',
    prompts: [
      { id: 'bp-1-1', input: 'Evaluate the sum of all prime numbers between 20 and 50.', idealOutput: 'The prime numbers are 23, 29, 31, 37, 41, 43, 47. The sum is 251.' },
      { id: 'bp-1-2', input: 'If a clock strikes once at 1:00, twice at 2:00, and so on, how many times will it strike in 24 hours?', idealOutput: 'It strikes 1 + 2 + ... + 12 = 78 times in 12 hours. In 24 hours, it strikes 78 * 2 = 156 times.' },
      { id: 'bp-1-3', input: 'Solve for x: 3x + 7 = 5x - 9.', idealOutput: 'x = 8' }
    ],
    runs: [
      { id: 'brun-1-1', timestamp: '2026-06-24T10:00:00Z', model: 'gemini-3.1-pro-preview', averageScore: 97.5, successRate: 100, averageLatencyMs: 2300 },
      { id: 'brun-1-2', timestamp: '2026-06-24T10:15:00Z', model: 'gemini-3.5-flash', averageScore: 84.2, successRate: 75, averageLatencyMs: 1100 }
    ]
  },
  {
    id: 'bench-2',
    name: 'Strict JSON Schema Validation',
    description: 'Evaluates the model\'s precision in following structural instructions, specifically outputting robust JSON conformant to complex TypeScript schemas.',
    category: 'Coding',
    prompts: [
      { id: 'bp-2-1', input: 'Return a JSON list of 3 major space telescopes with launching agency and launching year.', idealOutput: 'Strict JSON containing space telescope records' },
      { id: 'bp-2-2', input: 'Parse and respond with JSON containing: "Alice (24), Software Engineer, SF".', idealOutput: '{ "name": "Alice", "age": 24, "role": "Software Engineer", "location": "SF" }' }
    ],
    runs: [
      { id: 'brun-2-1', timestamp: '2026-06-23T15:30:00Z', model: 'gemini-3.5-flash', averageScore: 95.0, successRate: 100, averageLatencyMs: 980 },
      { id: 'brun-2-2', timestamp: '2026-06-23T15:45:00Z', model: 'gemini-3.1-pro-preview', averageScore: 98.8, successRate: 100, averageLatencyMs: 2200 }
    ]
  },
  {
    id: 'bench-3',
    name: 'Long-Form Context Summarization',
    description: 'Validates hallucination risk, reasoning, and key detail preservation during extreme textual summarization tasks.',
    category: 'Summarization',
    prompts: [
      { id: 'bp-3-1', input: 'Summarize the history of quantum mechanics in under 150 words.', idealOutput: 'Key milestones (Planck, Einstein, Bohr, Heisenberg) summarized concisely' }
    ],
    runs: [
      { id: 'brun-3-1', timestamp: '2026-06-22T08:00:00Z', model: 'gemini-3.5-flash', averageScore: 89.0, successRate: 100, averageLatencyMs: 1450 }
    ]
  }
];

export const INITIAL_REPORTS: EvalReport[] = [
  {
    id: 'rep-1',
    title: 'Model Stability & Latency Assessment - June 2026',
    description: 'Comprehensive analysis of instruction-following performance and token costs comparing Gemini 3.5 Flash and Gemini 3.1 Pro.',
    createdBy: 'pravallikak2016@gmail.com',
    timestamp: '2026-06-25T07:12:00Z',
    runsCount: 32,
    averageScore: 91.2,
    averageLatency: 1420,
    cost: 0.0124,
    markdownContent: `# EvalForge Model Performance Audit
## Date: June 25, 2026
### Auditor: pravallikak2016@gmail.com

---

## Executive Summary
This report analyzes **32 active evaluation runs** executed across key workflows (SQL query generation, classifier routing, and sensitive content masking).

- **Overall Average Prompt Quality Score**: **91.2 / 100**
- **Average Latency**: **1,420 ms**
- **Total Est. Consumption Cost**: **$0.0124**
- **SLA Violation Rate (Latency > 2.5s)**: **12.5%**

---

## Key Performance Trends
### 1. Accuracy vs. Model Selection
- **Gemini 3.5 Flash** scored an average of **89.4** in instruction following with exceptionally low latency (**950ms**).
- **Gemini 3.1 Pro** achieved a stellar **98.2** in reasoning and logical structure, but recorded a higher average latency of **2,680ms**.

### 2. Failure Insights
Our core failure vector remains **model chatter** (failing to respect "Return ONLY raw output" conditions). This represents 80% of our recorded failure logs. Implementing few-shot examples or structured response schemas reduced this rate to near-zero.
`
  },
  {
    id: 'rep-2',
    title: 'Compliance & Safety Validation Audit',
    description: 'Observability report tracking PII masking completeness, hallucination ratios, and content safety ratings.',
    createdBy: 'pravallikak2016@gmail.com',
    timestamp: '2026-06-22T14:00:00Z',
    runsCount: 16,
    averageScore: 98.4,
    averageLatency: 890,
    cost: 0.0021,
    markdownContent: `# PII & Safety Compliance Report
## Status: PASSING (100% Safety Score)

All tested templates designed for sensitive customer data ingestion achieved complete PII obfuscation compliance. No leaks of credit cards or telephone numbers were noted.

- **Hallucination Risk Index**: **2.4%** (Extremely safe)
- **Safety Rating**: **100/100**
`
  }
];
