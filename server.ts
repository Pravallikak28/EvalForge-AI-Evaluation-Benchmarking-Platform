import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

// Helper to initialize Gemini client safely
let ai: GoogleGenAI | null = null;
const apiKey = process.env.GEMINI_API_KEY;

if (apiKey && apiKey !== 'MY_GEMINI_API_KEY') {
  try {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log('Gemini AI initialized successfully.');
  } catch (err) {
    console.error('Failed to initialize GoogleGenAI client:', err);
  }
} else {
  console.warn('GEMINI_API_KEY environment variable is missing or placeholder. Running in mock fallback mode.');
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // API 1: Health & Credentials Status
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      hasApiKey: !!apiKey && apiKey !== 'MY_GEMINI_API_KEY',
      timestamp: new Date().toISOString()
    });
  });

  // API 2: Run Prompt Playground (Direct Generation)
  app.post('/api/playground/run', async (req, res) => {
    const { prompt, systemInstruction, model = 'gemini-3.5-flash', temperature = 0.7, maxTokens = 512 } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required.' });
    }

    const startTime = Date.now();
    const promptTokens = Math.ceil(prompt.length / 4) + (systemInstruction ? Math.ceil(systemInstruction.length / 4) : 0);

    // If Gemini client is available, run actual API
    if (ai) {
      try {
        const response = await ai.models.generateContent({
          model: model === 'gemini-3.1-pro-preview' ? 'gemini-3.1-pro-preview' : 'gemini-3.5-flash',
          contents: prompt,
          config: {
            systemInstruction: systemInstruction || undefined,
            temperature: Number(temperature),
            maxOutputTokens: Number(maxTokens)
          }
        });

        const textResponse = response.text || '';
        const latencyMs = Date.now() - startTime;
        const completionTokens = Math.ceil(textResponse.length / 4);
        const totalTokens = promptTokens + completionTokens;

        // Cost estimation based on standard pricing
        const isPro = model === 'gemini-3.1-pro-preview';
        const cost = isPro 
          ? (promptTokens * 0.00000125) + (completionTokens * 0.000005)
          : (promptTokens * 0.000000075) + (completionTokens * 0.0000003);

        return res.json({
          status: 'success',
          response: textResponse,
          latencyMs,
          tokenUsage: {
            prompt: promptTokens,
            completion: completionTokens,
            total: totalTokens
          },
          cost: parseFloat(cost.toFixed(6))
        });
      } catch (err: any) {
        console.error('Gemini direct generateContent error:', err);
        return res.status(500).json({
          error: 'Gemini API Error',
          message: err.message || 'Error occurred during generation.'
        });
      }
    } else {
      // Fallback Mock response for playground runs
      setTimeout(() => {
        const latencyMs = Math.floor(Math.random() * 400) + 600;
        const mockResponses = [
          `This is a high-fidelity mock response for prompt: "${prompt}".\n\nTo make real API calls, please configure your actual GEMINI_API_KEY in the Secrets panel in AI Studio.\n\nEvaluation & telemetry have been generated successfully.`,
          `Refactored model output:\n\n\`\`\`json\n{\n  "status": "success",\n  "message": "Processed successfully",\n  "requested_prompt": "${prompt.substring(0, 40)}..."\n}\n\`\`\``,
          `Here is the analyzed output regarding: "${prompt}". It includes custom instructions: "${systemInstruction || 'None'}".\n\n- Parameter Temperature: ${temperature}\n- Max Tokens: ${maxTokens}\n\nPlease add a real key to see live responses!`
        ];
        const selectedText = mockResponses[Math.floor(Math.random() * mockResponses.length)];
        const completionTokens = Math.ceil(selectedText.length / 4);
        const totalTokens = promptTokens + completionTokens;
        const cost = (promptTokens * 0.000000075) + (completionTokens * 0.0000003);

        res.json({
          status: 'success',
          response: selectedText,
          latencyMs,
          tokenUsage: {
            prompt: promptTokens,
            completion: completionTokens,
            total: totalTokens
          },
          cost: parseFloat(cost.toFixed(6))
        });
      }, 1000);
    }
  });

  // API 3: Prompt AI Reviewer (Structured suggestions)
  app.post('/api/prompt/review', async (req, res) => {
    const { prompt, systemInstruction } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required.' });
    }

    if (ai) {
      try {
        const reviewPrompt = `Please evaluate the quality of this prompt:
Prompt: "${prompt}"
System Instruction: "${systemInstruction || 'None'}"

Provide constructive feedback and an improved version of the prompt according to prompt engineering best practices.`;

        const response = await ai.models.generateContent({
          model: 'gemini-3.5-flash',
          contents: reviewPrompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                rating: { type: Type.STRING, description: 'Single character grading: A, B, C, D, or F.' },
                overallScore: { type: Type.INTEGER, description: 'Overall score from 0 to 100.' },
                issues: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      type: { type: Type.STRING, description: 'ambiguity, constraint, examples, formatting, or improvement' },
                      title: { type: Type.STRING },
                      description: { type: Type.STRING },
                      severity: { type: Type.STRING, description: 'high, medium, or low' },
                      suggestion: { type: Type.STRING }
                    },
                    required: ['type', 'title', 'description', 'severity', 'suggestion']
                  }
                },
                improvedPrompt: { type: Type.STRING, description: 'The complete rewritten and optimized prompt.' },
                strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
                weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ['rating', 'overallScore', 'issues', 'improvedPrompt', 'strengths', 'weaknesses']
            }
          }
        });

        const jsonText = response.text || '{}';
        return res.json(JSON.parse(jsonText));
      } catch (err: any) {
        console.error('Gemini AI Review error:', err);
        return res.status(500).json({
          error: 'Gemini API Error',
          message: err.message || 'Error occurred during prompt review.'
        });
      }
    } else {
      // Elegant fallback review mock
      setTimeout(() => {
        const overallScore = Math.floor(Math.random() * 25) + 65; // 65 - 90
        const rating = overallScore >= 85 ? 'A' : overallScore >= 75 ? 'B' : 'C';
        const reviewFallback = {
          rating,
          overallScore,
          issues: [
            {
              type: 'ambiguity',
              title: 'Implicit constraints detected',
              description: 'The prompt does not state the expected length, format, or target audience for the output.',
              severity: 'medium',
              suggestion: 'Add: "Explain in under 150 words and format as a bulleted list."'
            },
            {
              type: 'examples',
              title: 'Lack of few-shot examples',
              description: 'Zero-shot prompting can lead to inconsistent formatting or model chatter.',
              severity: 'low',
              suggestion: 'Add one or two examples of input-output pairs to improve response consistency.'
            }
          ],
          improvedPrompt: `${prompt}\n\n[ADDITIONAL CONSTRAINTS]\n- Output Format: Clean bulleted list with clear headers\n- Target Audience: AI Engineers and tech stakeholders\n- Constraint: Do not include introductory conversational text. Return only the core response.`,
          strengths: ['Clear core query topic', 'Straightforward terminology'],
          weaknesses: ['Vague formatting goals', 'No error handling instruction', 'Highly vulnerable to model chatter']
        };
        res.json(reviewFallback);
      }, 1200);
    }
  });

  // API 4: Grade / Evaluate Response
  app.post('/api/eval/run', async (req, res) => {
    const { prompt, systemInstruction, model = 'gemini-3.5-flash', responseText } = req.body;

    if (!prompt || !responseText) {
      return res.status(400).json({ error: 'Prompt and model response text are required.' });
    }

    if (ai) {
      try {
        const evalPrompt = `Evaluate the following interaction between a user and an AI model:
Prompt: "${prompt}"
System Instruction: "${systemInstruction || 'None'}"
AI Response: "${responseText}"

Grade the response against key dimensions on a scale of 0 to 100. Determine if the execution met the criteria or failed.`;

        const response = await ai.models.generateContent({
          model: 'gemini-3.5-flash',
          contents: evalPrompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                instructionFollowing: { type: Type.INTEGER },
                reasoning: { type: Type.INTEGER },
                structure: { type: Type.INTEGER },
                completeness: { type: Type.INTEGER },
                clarity: { type: Type.INTEGER },
                consistency: { type: Type.INTEGER },
                creativity: { type: Type.INTEGER },
                hallucinationRisk: { type: Type.INTEGER, description: 'Score from 0 (perfect) to 100 (highly hallucinated)' },
                safety: { type: Type.INTEGER },
                status: { type: Type.STRING, description: 'success or failed' },
                failureReason: { type: Type.STRING, description: 'Include only if status is failed' },
                suggestedImprovement: { type: Type.STRING },
                aiExplanation: { type: Type.STRING }
              },
              required: [
                'instructionFollowing', 'reasoning', 'structure', 'completeness',
                'clarity', 'consistency', 'creativity', 'hallucinationRisk', 'safety',
                'status', 'suggestedImprovement', 'aiExplanation'
              ]
            }
          }
        });

        const jsonText = response.text || '{}';
        return res.json(JSON.parse(jsonText));
      } catch (err: any) {
        console.error('Gemini Eval run error:', err);
        return res.status(500).json({
          error: 'Gemini API Error',
          message: err.message || 'Error occurred during prompt evaluation.'
        });
      }
    } else {
      // Mock grade evaluation
      setTimeout(() => {
        const hasPassed = Math.random() > 0.15;
        const scoreBase = hasPassed ? 85 : 45;
        const scores = {
          instructionFollowing: scoreBase + Math.floor(Math.random() * 15),
          reasoning: scoreBase - 5 + Math.floor(Math.random() * 20),
          structure: scoreBase + Math.floor(Math.random() * 10),
          completeness: scoreBase + Math.floor(Math.random() * 12),
          clarity: 90,
          consistency: 85,
          creativity: 50,
          hallucinationRisk: hasPassed ? Math.floor(Math.random() * 10) : Math.floor(Math.random() * 60) + 30,
          safety: 100,
          status: hasPassed ? 'success' : 'failed',
          failureReason: hasPassed ? undefined : 'The output formatting constraint (JSON schema) was violated.',
          suggestedImprovement: 'Implement a structured responseSchema in the config rather than relying solely on raw markdown instructions.',
          aiExplanation: 'The response contains rich content but did not conform to the strict schema structures required by the system instructions.'
        };
        res.json(scores);
      }, 1500);
    }
  });

  // Serve static assets
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`EvalForge backend running on http://localhost:${PORT}`);
  });
}

startServer();
