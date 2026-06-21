import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { BedrockRuntimeClient, InvokeModelCommand } from '@aws-sdk/client-bedrock-runtime';

dotenv.config();

const PORT = process.env.PORT || 3001;
const app = express();

app.use(cors());
app.use(express.json());

// Initialize Clients
const hasBedrock = !!(process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY);

if (!hasBedrock) {
  console.error('FATAL: AWS Bedrock credentials are not set in .env. Server cannot start.');
  process.exit(1);
}

let bedrockClient;
try {
  bedrockClient = new BedrockRuntimeClient({
    region: process.env.AWS_REGION || 'us-east-1',
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
    }
  });
  console.log('AWS Bedrock client initialized.');
} catch (err) {
  console.error('FATAL: Failed to initialize AWS Bedrock client:', err);
  process.exit(1);
}



// Helper: strip markdown fences and parse JSON
function parseAIJSON(text) {
  let cleaned = text.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(json)?/i, '').replace(/```$/, '').trim();
  }
  return JSON.parse(cleaned);
}

const NOVA_CANDIDATES = [
  'amazon.nova-micro-v1:0',
  'amazon.nova-lite-v1:0',
  'amazon.nova-pro-v1:0'
];

async function callBedrockNova(modelId, systemPrompt, prompt, generationConfig) {
  if (!bedrockClient) {
    throw new Error('Bedrock client not initialized');
  }

  const payload = {
    system: [
      {
        text: systemPrompt
      }
    ],
    messages: [
      {
        role: "user",
        content: [
          {
            text: prompt
          }
        ]
      }
    ],
    inferenceConfig: {
      maxTokens: generationConfig.maxOutputTokens || 1500,
      temperature: generationConfig.temperature || 0.2
    }
  };

  const command = new InvokeModelCommand({
    modelId: modelId,
    contentType: "application/json",
    accept: "application/json",
    body: JSON.stringify(payload)
  });

  const response = await bedrockClient.send(command);
  const responseBody = JSON.parse(new TextDecoder().decode(response.body));
  if (!responseBody.output || !responseBody.output.message || !responseBody.output.message.content) {
    throw new Error('Malformed or empty response from Bedrock Nova model');
  }
  const text = responseBody.output.message.content[0].text;
  return text;
}

async function generateAIContentWithFallback(systemPrompt, prompt, generationConfig) {
  let lastError = null;

  for (const modelId of NOVA_CANDIDATES) {
    try {
      console.log(`[AI] Attempting generation with Amazon Nova model: ${modelId}`);
      const text = await callBedrockNova(modelId, systemPrompt, prompt, generationConfig);
      if (generationConfig.responseMimeType === 'application/json') {
        parseAIJSON(text); // validate JSON structure
      }
      console.log(`[AI] Success with Amazon Nova model: ${modelId}`);
      return text;
    } catch (err) {
      console.warn(`[AI] Failed with Amazon Nova model ${modelId}:`, err.message || err);
      lastError = err;
    }
  }

  throw lastError || new Error('All Amazon Nova model candidates failed');
}


// Helper: uniform 503 error response
function serviceDown(res, context = '') {
  const message = context
    ? `AI service is currently unavailable (${context}). Please try again shortly.`
    : 'AI service is currently unavailable. Please try again shortly.';
  console.error(`[503] ${message}`);
  return res.status(503).json({ error: message, code: 'SERVICE_UNAVAILABLE' });
}

// ----------------------------------------------------
// API ROUTES
// ----------------------------------------------------

// 1. Generate Quiz (coding + non-coding)
app.post('/api/generate-quiz', async (req, res) => {
  const { language, topic, coreTool } = req.body;
  const isNonCoding = !!coreTool;

  if (!isNonCoding && (!language || !topic)) {
    return res.status(400).json({ error: 'Language and topic are required for coding mode.' });
  }
  if (isNonCoding && !coreTool) {
    return res.status(400).json({ error: 'coreTool is required for professional mode.' });
  }

  console.log(isNonCoding
    ? `[Quiz] Non-coding: Tools=${coreTool}`
    : `[Quiz] Coding: Language=${language}, Topic=${topic}`
  );

  // --- NON-CODING PATH ---
  if (isNonCoding) {
    try {
      const systemPrompt = "You are a tools and process assessment expert interviewer evaluating a professional's practical skills. Return ONLY valid JSON, no markdown, no preamble.";
      const prompt = `You are an expert interviewer assessing a professional's practical skills using specific tools.

Core Tools: ${coreTool}

Generate a focused professional assessment. Return ONLY valid JSON matching this exact schema:

{
  "mode": "noncoding",
  "mcqs": [
    { "id": 1, "question": "...", "options": ["A. ...", "B. ...", "C. ...", "D. ..."], "answer": "B" },
    { "id": 2, "question": "...", "options": ["A. ...", "B. ...", "C. ...", "D. ..."], "answer": "D" },
    { "id": 3, "question": "...", "options": ["A. ...", "B. ...", "C. ...", "D. ..."], "answer": "A" },
    { "id": 4, "question": "...", "options": ["A. ...", "B. ...", "C. ...", "D. ..."], "answer": "C" }
  ],
  "challenges": [
    {
      "id": 1,
      "type": "scenario",
      "title": "...",
      "context": "Situation: ...",
      "ask": "How would you handle this scenario using ${coreTool}? Outline your approach step by step. (150-250 words)",
      "hint": "Consider how best practices for ${coreTool} apply here when..."
    }
  ]
}

Rules for MCQs:
- 4 scenario-based questions relevant to using ${coreTool}
- Test practical judgment, process knowledge, and tool usage — NOT theory-heavy
- Each question has exactly 4 options prefixed A. B. C. D.
- 'answer' must be one of: A, B, C, or D

Rules for Scenario Challenge:
- Generate exactly 1 written scenario challenge
- It must directly relate to a realistic scenario involving the use of ${coreTool}
- Difficulty: MEDIUM — respondable in 8-12 minutes (150-250 words expected)
- Realistic workplace scenario: a stakeholder escalation, a tool setup decision, a process breakdown, or a deliverable review
- Include context (the setup) and the ask (the specific question) separately
- Include one concise hint`;

      const text = await generateAIContentWithFallback(
        systemPrompt,
        prompt,
        { temperature: 0.1, maxOutputTokens: 1800, responseMimeType: 'application/json' }
      );
      return res.json(parseAIJSON(text));
    } catch (err) {
      console.error('[Quiz/NonCoding] Gemini error:', err.message);
      return serviceDown(res, 'quiz generation');
    }
  }

  // --- CODING PATH ---
  try {
    const systemPrompt = "You are a senior technical interviewer assessing a developer's practical skills. Return ONLY valid JSON, no markdown, no preamble.";
    const prompt = `You are a technical interviewer assessing a developer's practical skills.

Language: ${language}
Topic: ${topic}

Generate a focused assessment. Return ONLY valid JSON matching this exact schema:

{
  "mode": "coding",
  "mcqs": [
    { "id": 1, "question": "...", "options": ["A. ...", "B. ...", "C. ...", "D. ..."], "answer": "B" },
    { "id": 2, "question": "...", "options": ["A. ...", "B. ...", "C. ...", "D. ..."], "answer": "D" },
    { "id": 3, "question": "...", "options": ["A. ...", "B. ...", "C. ...", "D. ..."], "answer": "A" },
    { "id": 4, "question": "...", "options": ["A. ...", "B. ...", "C. ...", "D. ..."], "answer": "C" }
  ],
  "challenges": [
    {
      "id": 1,
      "type": "coding",
      "title": "...",
      "description": "Write a function that... (clear, specific, one task only)",
      "examples": [
        { "input": "...", "output": "..." },
        { "input": "...", "output": "..." }
      ],
      "hint": "Think about how ${topic} works when..."
    }
  ]
}

Rules for MCQs:
- 4 questions testing conceptual understanding of ${topic} in ${language}
- Not trivial, not trick questions — test real applied knowledge
- Each question has exactly 4 options prefixed A. B. C. D.
- 'answer' must be one of: A, B, C, or D

Rules for Coding Challenges:
- Generate exactly 1 challenge, directly related to "${topic}"
- Difficulty: MEDIUM — solvable in 10-15 minutes
- NO heavy algorithmic problems (no graph traversals, no dynamic programming)
- Focus on: writing clean functions, fixing bugs, completing partial code
- The challenge must have exactly 2 examples with input/output
- Include a short hint (one sentence) for the challenge`;

    const text = await generateAIContentWithFallback(
      systemPrompt,
      prompt,
      { temperature: 0.1, maxOutputTokens: 1500, responseMimeType: 'application/json' }
    );
    return res.json(parseAIJSON(text));
  } catch (err) {
    console.error('[Quiz/Coding] Gemini error:', err.message);
    return serviceDown(res, 'quiz generation');
  }
});

// 2. Analyze Submission (Prompt 2A — Coding | Prompt 2B — Non-Coding)
app.post('/api/analyze', async (req, res) => {
  const { mode, language, topic, mcqScore, submissions, domain, coreTool, expertise, metrics } = req.body;
  const isNonCoding = mode === 'noncoding';

  if (!submissions || !metrics) {
    return res.status(400).json({ error: 'submissions[] and metrics are required.' });
  }

  console.log(`[Analyze] mode=${mode}, role context: ${isNonCoding ? `${domain}/${coreTool}` : `${language}/${topic}`}`);

  // --- NON-CODING PATH (Prompt 2B) ---
  if (isNonCoding) {
    try {
      const systemPrompt = 'You are an expert career advisor and professional evaluator. Return ONLY valid JSON, no markdown, no preamble.';
      const s1 = submissions[0] || {};
      const prompt = `You are an expert career advisor and professional evaluator.

Mode: Non-Coding
Core Tools: ${coreTool}
MCQ Score: ${mcqScore}/4

Scenario Response — "${s1.title || 'Scenario 1'}":
${s1.code || ''}

Behavior Metrics:
- Total time: ${metrics.totalTimeTaken}s
- Typing speed: ${metrics.typingSpeed} WPM
- Pauses > 3s: ${metrics.pauseDurations ? metrics.pauseDurations.length : 0} times
- Backspaces/edits: ${metrics.backspaceCount}
- Copy-paste attempts: ${metrics.copyPasteAttempts}
- Time before first response: ${metrics.timeBeforeFirstEntry}s
- Active writing time: ${metrics.codeCompletionTime}s

Instructions:
1. Evaluate the scenario response for: clarity and structure of thinking, practical tool usage, ${coreTool}-specific awareness, professional communication quality, and completeness.
2. Use behavior metrics to assess deliberateness, confidence, and communication fluency.
3. Recommend the single best-fitting role from: Product Manager, Associate Product Manager, Business Analyst, IT Project Manager, UI/UX Designer, QA Analyst, ITSM Analyst, Scrum Master, Data Analyst, Technical Writer, Customer Success Manager.
4. Identify 3-5 specific skill gaps with priority.

Return ONLY valid JSON:
{
  "jobRole": "...",
  "confidence": 80,
  "answerQualitySummary": "2-3 sentences on response quality",
  "behaviorInsights": "2-3 sentences on behavioral patterns",
  "skillGaps": [
    { "skill": "...", "priority": "High|Medium|Low", "reason": "one sentence" }
  ]
}`;

      const text = await generateAIContentWithFallback(
        systemPrompt,
        prompt,
        { temperature: 0.2, maxOutputTokens: 1500, responseMimeType: 'application/json' }
      );
      return res.json(parseAIJSON(text));
    } catch (err) {
      console.error('[Analyze/NonCoding] Gemini error:', err.message);
      return serviceDown(res, 'submission analysis');
    }
  }

  // --- CODING PATH (Prompt 2A) ---
  try {
    const systemPrompt = 'You are an expert code reviewer and career advisor. Return ONLY valid JSON, no markdown, no preamble.';
    const s1 = submissions[0] || {};
    const prompt = `You are an expert code reviewer and career advisor.

Mode: Coding
Language: ${language}
Topic: ${topic}
MCQ Score: ${mcqScore}/4

Submission — "${s1.title || 'Challenge 1'}":
\`\`\`${language}
${s1.code || ''}
\`\`\`

Behavior Metrics:
- Total time: ${metrics.totalTimeTaken}s
- Typing speed: ${metrics.typingSpeed} WPM
- Pauses > 3s: ${metrics.pauseDurations ? metrics.pauseDurations.length : 0} times
- Backspaces: ${metrics.backspaceCount}
- Deletes: ${metrics.deleteCount}
- Copy-paste attempts: ${metrics.copyPasteAttempts}
- Time before first keystroke: ${metrics.timeBeforeFirstEntry}s
- Active coding time: ${metrics.codeCompletionTime}s

Instructions:
1. Perform STATIC analysis only — do NOT execute code.
2. Evaluate the submission: code structure and readability, logical correctness, use of ${language} features relevant to ${topic}, naming conventions.
3. Use behavior metrics to assess confidence, problem-solving approach, and fluency.
4. Recommend the single best-fitting job role from: Junior Developer, Mid-level Developer, Frontend Developer, Backend Developer, Full-Stack Developer, DevOps Engineer, Data Engineer, ML Engineer, QA Automation Engineer, Technical Support Engineer.
5. Identify 3-5 specific skill gaps with priority.

Return ONLY valid JSON:
{
  "jobRole": "...",
  "confidence": 75,
  "answerQualitySummary": "2-3 sentences on code quality of the submission",
  "behaviorInsights": "2-3 sentences on what the behavioral patterns reveal",
  "skillGaps": [
    { "skill": "...", "priority": "High|Medium|Low", "reason": "one sentence" }
  ]
}`;

    const text = await generateAIContentWithFallback(
      systemPrompt,
      prompt,
      { temperature: 0.2, maxOutputTokens: 1500, responseMimeType: 'application/json' }
    );
    return res.json(parseAIJSON(text));
  } catch (err) {
    console.error('[Analyze/Coding] Gemini error:', err.message);
    return serviceDown(res, 'submission analysis');
  }
});

// 3. Generate Roadmap (mode-aware: coding + noncoding)
app.post('/api/roadmap', async (req, res) => {
  const { jobRole, skillGaps, language, mode, coreTool } = req.body;
  if (!jobRole || !skillGaps) {
    return res.status(400).json({ error: 'jobRole and skillGaps are required.' });
  }

  const isNonCoding = mode === 'noncoding';
  const contextLabel = isNonCoding
    ? `Core Tools: ${coreTool || 'relevant tool'}`
    : `Language: ${language || 'the target language'}`;
  const gaps = skillGaps.map(g => typeof g === 'object' ? g.skill : g);

  console.log(`[Roadmap] ${isNonCoding ? 'Professional' : 'Developer'} roadmap for: ${jobRole}`);

  try {
    const systemPrompt = 'You are a career development expert. Return ONLY valid JSON, no markdown, no preamble.';
    const prompt = `You are a career development expert. Create a practical, week-by-week learning roadmap specifically tailored to help the candidate qualify for and successfully transition into the recommended target job role: **${jobRole}**, addressing their identified skill gaps: ${gaps.join(', ')} in the context of ${contextLabel}.

Mode: ${isNonCoding ? 'noncoding' : 'coding'}
Target Role: ${jobRole}
${contextLabel}
Skill Gaps to Address: ${gaps.join(', ')}

Rules:
- The entire curriculum must be explicitly structured around achieving the target role: **${jobRole}**. Rather than just listing general learning topics, frame every week's focus, daily tasks, and milestones around building the specific competencies required to work as a **${jobRole}**.
- 4-6 weeks total (scale based on the requirements of the job role and the number of skill gaps).
- Each week targets ONE skill gap from the list above, but explains in the 'focus' field how mastering this skill gap relates directly to the day-to-day responsibilities of a **${jobRole}**.
- dailyTasks must use this exact format: ["Day 1-2: specific action", "Day 3-4: specific action", "Day 5-7: specific action"]
- Daily tasks must be highly practical and role-focused (e.g., instead of just "learn React", use "As a Junior Developer, build a task management component using React props and state") — not vague goals.
- Resources must be real, well-known sources: MDN, freeCodeCamp, Coursera, Atlassian, HBR, YouTube channels, official docs, LinkedIn Learning, etc.
- The milestone for each week must be a concrete, role-based outcome starting exactly with "By end of this week, you can operate as a ${jobRole} when handling [concrete task related to that week's skill gap]..."
- Roadmap must feel achievable for a working professional (not full-time bootcamp pace)

Return ONLY valid JSON:
{
  "totalWeeks": 5,
  "targetRole": "${jobRole}",
  "roadmap": [
    {
      "week": 1,
      "skill": "...",
      "focus": "one-line theme showing how it relates to being a ${jobRole}",
      "dailyTasks": [
        "Day 1-2: ...",
        "Day 3-4: ...",
        "Day 5-7: ..."
      ],
      "resources": [
        { "title": "...", "url": "https://...", "type": "article|video|course|project" }
      ],
      "milestone": "By end of this week, you can operate as a ${jobRole} when handling..."
    }
  ]
}`;

    const text = await generateAIContentWithFallback(
      systemPrompt,
      prompt,
      { temperature: 0.2, maxOutputTokens: 2500, responseMimeType: 'application/json' }
    );
    return res.json(parseAIJSON(text));
  } catch (err) {
    console.error('[Roadmap] Gemini error:', err.message);
    return serviceDown(res, 'roadmap generation');
  }
});

// Start Express Server
app.listen(PORT, () => {
  console.log(`SkillMap Engine server running on port ${PORT}`);
});

// AWS Bedrock fallbacks enabled

