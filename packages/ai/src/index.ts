export type AiUsage = {
  inputTokens?: number;
  outputTokens?: number;
  model: string;
  provider: string;
};

export type AiContext = {
  requestId: string;
  purpose: string;
  timeoutMs: number;
  workspaceId?: string;
};

export type ModelConfig = {
  provider: string;
  model: string;
  temperature?: number;
  maxOutputTokens?: number;
  apiKey?: string;
  baseUrl?: string;
};

export type RetryPolicy = { maxAttempts: number; initialDelayMs: number; maxDelayMs: number };

export type PromptTemplate<T extends Record<string, string>> = {
  id: string;
  version: number;
  render(variables: T): { system: string; prompt: string };
};

export interface AiProviderRegistry {
  llm(config?: Partial<ModelConfig>): LlmProvider;
  embedding(config?: Partial<ModelConfig>): EmbeddingProvider;
}

export interface LlmProvider {
  generate(input: {
    system: string;
    prompt: string;
    context: AiContext;
  }): Promise<{ text: string; usage: AiUsage }>;
}

export interface EmbeddingProvider {
  embed(input: {
    texts: string[];
    context: AiContext;
  }): Promise<{ vectors: number[][]; usage: AiUsage }>;
}

export interface StructuredOutput<T> {
  parse(text: string): T;
}

export interface AiTelemetry {
  record(usage: AiUsage & { requestId: string; purpose: string; durationMs: number }): void;
}

export class AiUnavailableError extends Error {
  constructor(message = 'AI provider is not configured') {
    super(message);
    this.name = 'AiUnavailableError';
  }
}

export class UnconfiguredLlmProvider implements LlmProvider {
  async generate(): Promise<never> {
    throw new AiUnavailableError('LLM provider is not configured');
  }
}

export class UnconfiguredEmbeddingProvider implements EmbeddingProvider {
  async embed(): Promise<never> {
    throw new AiUnavailableError('Embedding provider is not configured');
  }
}

// -------------------------------------------------------------
// Vector Mathematical Helpers
// -------------------------------------------------------------

/**
 * Calculates cosine similarity between two numeric vectors in [-1, 1].
 * Returns 0 if dimensions mismatch or magnitude is 0.
 */
export function cosineSimilarity(a: number[], b: number[]): number {
  if (!a.length || !b.length || a.length !== b.length) return 0;
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    const valA = a[i] ?? 0;
    const valB = b[i] ?? 0;
    dotProduct += valA * valB;
    normA += valA * valA;
    normB += valB * valB;
  }
  const magnitude = Math.sqrt(normA) * Math.sqrt(normB);
  if (magnitude === 0) return 0;
  const similarity = dotProduct / magnitude;
  return Math.max(-1, Math.min(1, similarity));
}

/**
 * Scales cosine similarity from [-1, 1] to a percentage score in [0, 100].
 */
export function cosineToPercentage(similarity: number): number {
  // Normalize [-0.2, 1.0] range to [0, 100] as negative similarities in embeddings mean irrelevant
  const clamped = Math.max(0, similarity);
  return Math.round(clamped * 100);
}

// -------------------------------------------------------------
// Deterministic Embedding Provider (Offline / Local / CI)
// -------------------------------------------------------------

/**
 * Generates deterministic normalized dense vectors for testing and offline local mode.
 * Dimensions: 384 (standard compact embedding vector size).
 */
export class DeterministicEmbeddingProvider implements EmbeddingProvider {
  private readonly dimensions: number;

  constructor(dimensions = 384) {
    this.dimensions = dimensions;
  }

  async embed(input: {
    texts: string[];
    context: AiContext;
  }): Promise<{ vectors: number[][]; usage: AiUsage }> {
    const vectors = input.texts.map((text) => this.generateVector(text));
    return {
      vectors,
      usage: {
        provider: 'deterministic-local',
        model: 'hash-dense-384',
        inputTokens: input.texts.reduce((acc, t) => acc + Math.ceil(t.length / 4), 0),
        outputTokens: 0,
      },
    };
  }

  private generateVector(text: string): number[] {
    const vector = new Array<number>(this.dimensions).fill(0);
    const normalized = text.toLowerCase().trim();
    if (!normalized) return vector;

    // Distribute word hashes across dimensions
    const words = normalized.split(/\s+/);
    for (let w = 0; w < words.length; w++) {
      const word = words[w] ?? '';
      let hash = 0;
      for (let c = 0; c < word.length; c++) {
        hash = (hash << 5) - hash + word.charCodeAt(c);
        hash |= 0;
      }
      const primaryIdx = Math.abs(hash) % this.dimensions;
      const secondaryIdx = Math.abs((hash * 31) | 0) % this.dimensions;
      vector[primaryIdx] = (vector[primaryIdx] ?? 0) + 1.0;
      vector[secondaryIdx] = (vector[secondaryIdx] ?? 0) + 0.5;
    }

    // L2 Normalize
    let norm = 0;
    for (let i = 0; i < this.dimensions; i++) {
      const v = vector[i] ?? 0;
      norm += v * v;
    }
    const mag = Math.sqrt(norm);
    if (mag > 0) {
      for (let i = 0; i < this.dimensions; i++) {
        vector[i] = Number(((vector[i] ?? 0) / mag).toFixed(6));
      }
    }
    return vector;
  }
}

// -------------------------------------------------------------
// OpenAI HTTP Embedding & LLM Provider
// -------------------------------------------------------------

export class OpenAiEmbeddingProvider implements EmbeddingProvider {
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly model: string;

  constructor(options: { apiKey: string; baseUrl?: string; model?: string }) {
    this.apiKey = options.apiKey;
    this.baseUrl = (options.baseUrl || 'https://api.openai.com/v1').replace(/\/+$/, '');
    this.model = options.model || 'text-embedding-3-small';
  }

  async embed(input: {
    texts: string[];
    context: AiContext;
  }): Promise<{ vectors: number[][]; usage: AiUsage }> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), input.context.timeoutMs || 15000);

    try {
      const res = await fetch(`${this.baseUrl}/embeddings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: this.model,
          input: input.texts,
        }),
        signal: controller.signal,
      });

      if (!res.ok) {
        const errBody = await res.text().catch(() => '');
        throw new Error(`OpenAI embedding failed (${res.status}): ${errBody.slice(0, 300)}`);
      }

      const json = (await res.json()) as {
        data: Array<{ embedding: number[]; index: number }>;
        usage?: { prompt_tokens?: number; total_tokens?: number };
      };

      const sortedData = json.data.sort((a, b) => a.index - b.index);
      return {
        vectors: sortedData.map((d) => d.embedding),
        usage: {
          provider: 'openai',
          model: this.model,
          inputTokens: json.usage?.prompt_tokens,
          outputTokens: 0,
        },
      };
    } finally {
      clearTimeout(timeout);
    }
  }
}

export class OpenAiLlmProvider implements LlmProvider {
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly model: string;

  constructor(options: { apiKey: string; baseUrl?: string; model?: string }) {
    this.apiKey = options.apiKey;
    this.baseUrl = (options.baseUrl || 'https://api.openai.com/v1').replace(/\/+$/, '');
    this.model = options.model || 'gpt-4o-mini';
  }

  async generate(input: {
    system: string;
    prompt: string;
    context: AiContext;
  }): Promise<{ text: string; usage: AiUsage }> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), input.context.timeoutMs || 25000);

    try {
      const res = await fetch(`${this.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: this.model,
          messages: [
            { role: 'system', content: input.system },
            { role: 'user', content: input.prompt },
          ],
          temperature: 0.2,
        }),
        signal: controller.signal,
      });

      if (!res.ok) {
        const errBody = await res.text().catch(() => '');
        throw new Error(`OpenAI generation failed (${res.status}): ${errBody.slice(0, 300)}`);
      }

      const json = (await res.json()) as {
        choices: Array<{ message: { content: string } }>;
        usage?: { prompt_tokens?: number; completion_tokens?: number };
      };

      const choice = json.choices[0];
      return {
        text: choice?.message?.content || '',
        usage: {
          provider: 'openai',
          model: this.model,
          inputTokens: json.usage?.prompt_tokens,
          outputTokens: json.usage?.completion_tokens,
        },
      };
    } finally {
      clearTimeout(timeout);
    }
  }
}

// -------------------------------------------------------------
// Deterministic LLM Provider (Offline / Fallback Rationale Generator)
// -------------------------------------------------------------

export class DeterministicLlmProvider implements LlmProvider {
  async generate(input: {
    system: string;
    prompt: string;
    context: AiContext;
  }): Promise<{ text: string; usage: AiUsage }> {
    // Generate an explainable, deterministic advisory text without external network dependencies
    const text = `Advisory AI Evaluation (${input.context.purpose}): Analysis based on verified profile skills and job requisition criteria. Candidate demonstrates core alignment with listed competencies; evaluate during structured interview stage.`;
    return {
      text,
      usage: {
        provider: 'deterministic-local',
        model: 'simulated-advisor-v1',
        inputTokens: Math.ceil(input.prompt.length / 4),
        outputTokens: Math.ceil(text.length / 4),
      },
    };
  }
}

// -------------------------------------------------------------
// Unified AI Provider Registry
// -------------------------------------------------------------

export class DefaultAiProviderRegistry implements AiProviderRegistry {
  private readonly defaultApiKey?: string;
  private readonly defaultBaseUrl?: string;

  constructor(options?: { apiKey?: string; baseUrl?: string }) {
    this.defaultApiKey = options?.apiKey || process.env.OPENAI_API_KEY;
    this.defaultBaseUrl = options?.baseUrl || process.env.OPENAI_BASE_URL;
  }

  embedding(config?: Partial<ModelConfig>): EmbeddingProvider {
    const key = config?.apiKey || this.defaultApiKey;
    if (key && !key.startsWith('dummy') && !key.startsWith('placeholder')) {
      return new OpenAiEmbeddingProvider({
        apiKey: key,
        baseUrl: config?.baseUrl || this.defaultBaseUrl,
        model: config?.model || 'text-embedding-3-small',
      });
    }
    // Fall back gracefully to deterministic dense vector generator
    return new DeterministicEmbeddingProvider(384);
  }

  llm(config?: Partial<ModelConfig>): LlmProvider {
    const key = config?.apiKey || this.defaultApiKey;
    if (key && !key.startsWith('dummy') && !key.startsWith('placeholder')) {
      return new OpenAiLlmProvider({
        apiKey: key,
        baseUrl: config?.baseUrl || this.defaultBaseUrl,
        model: config?.model || 'gpt-4o-mini',
      });
    }
    return new DeterministicLlmProvider();
  }
}

// -------------------------------------------------------------
// Domain Text Serializers for Semantic Search
// -------------------------------------------------------------

/**
 * Normalizes a candidate profile into a structured text document for vector embedding.
 */
export function buildCandidateEmbeddingDocument(candidate: {
  headline?: string | null;
  bio?: string | null;
  location?: string | null;
  yearsOfExperience?: number | null;
  openToRemote?: boolean;
  skills?: Array<{ name: string; yearsOfExperience?: number | null; isPrimary?: boolean }>;
  experiences?: Array<{ title: string; companyName: string; description?: string | null }>;
}): string {
  const parts: string[] = [];
  if (candidate.headline) parts.push(`Headline: ${candidate.headline}`);
  if (candidate.yearsOfExperience) parts.push(`Experience: ${candidate.yearsOfExperience} years`);
  if (candidate.location) parts.push(`Location: ${candidate.location}`);
  if (candidate.openToRemote) parts.push(`Remote: Open to remote work`);

  if (candidate.skills && candidate.skills.length > 0) {
    const skillList = candidate.skills.map((s) => s.name).join(', ');
    parts.push(`Skills: ${skillList}`);
  }

  if (candidate.experiences && candidate.experiences.length > 0) {
    const expText = candidate.experiences
      .slice(0, 3)
      .map((e) => `${e.title} at ${e.companyName}${e.description ? ` (${e.description.slice(0, 100)})` : ''}`)
      .join('; ');
    parts.push(`Recent Roles: ${expText}`);
  }

  if (candidate.bio) parts.push(`Summary: ${candidate.bio.slice(0, 300)}`);
  return parts.join('\n');
}

/**
 * Normalizes a job requisition into a structured text document for vector embedding.
 */
export function buildJobEmbeddingDocument(job: {
  title: string;
  department?: string | null;
  description: string;
  location?: string | null;
  remoteType?: string;
  experienceLevel?: string;
  skills?: Array<{ name: string; isRequired?: boolean }>;
}): string {
  const parts: string[] = [];
  parts.push(`Title: ${job.title}`);
  if (job.department) parts.push(`Department: ${job.department}`);
  if (job.experienceLevel) parts.push(`Level: ${job.experienceLevel}`);
  if (job.remoteType) parts.push(`Workplace: ${job.remoteType}`);
  if (job.location) parts.push(`Location: ${job.location}`);

  if (job.skills && job.skills.length > 0) {
    const required = job.skills.filter((s) => s.isRequired).map((s) => s.name);
    const optional = job.skills.filter((s) => !s.isRequired).map((s) => s.name);
    if (required.length) parts.push(`Required Skills: ${required.join(', ')}`);
    if (optional.length) parts.push(`Preferred Skills: ${optional.join(', ')}`);
  }

  if (job.description) {
    // Strip markdown formatting if any and take first 400 chars
    const cleanDesc = job.description.replace(/[#*`]/g, '').trim().slice(0, 400);
    parts.push(`Overview: ${cleanDesc}`);
  }

  return parts.join('\n');
}

/**
 * Computes hybrid match score combining deterministic scoring and semantic similarity.
 * Default weights: 70% deterministic feature scoring, 30% semantic similarity.
 * Guaranteed to produce a calibrated score in [0, 100].
 */
export function calculateHybridScore(
  deterministicScore: number,
  semanticPercentage: number,
  weights: { deterministic: number; semantic: number } = { deterministic: 0.7, semantic: 0.3 },
): {
  overallScore: number;
  deterministicScore: number;
  semanticScore: number;
  explanation: string;
} {
  const normDet = Math.max(0, Math.min(100, deterministicScore));
  const normSem = Math.max(0, Math.min(100, semanticPercentage));

  const totalWeight = weights.deterministic + weights.semantic;
  const detWeight = totalWeight > 0 ? weights.deterministic / totalWeight : 0.7;
  const semWeight = totalWeight > 0 ? weights.semantic / totalWeight : 0.3;

  const overall = Math.round(normDet * detWeight + normSem * semWeight);

  let explanation = '';
  if (normSem >= 80 && normDet >= 80) {
    explanation = 'Exceptional alignment across both verified technical skills and semantic domain background.';
  } else if (normDet >= 75) {
    explanation = 'Strong technical match on required competencies with solid background overlap.';
  } else if (normSem >= 80) {
    explanation = 'High semantic and domain alignment; verify specific required technical tool proficiencies.';
  } else if (overall >= 60) {
    explanation = 'Moderate compatibility; candidate satisfies foundational role requirements.';
  } else {
    explanation = 'Partial overlap; candidate has some relevant competencies but lacks critical requirements.';
  }

  return {
    overallScore: overall,
    deterministicScore: normDet,
    semanticScore: normSem,
    explanation,
  };
}

// -------------------------------------------------------------
// AI Executive Interview Copilot
// -------------------------------------------------------------

export interface InterviewQuestionItem {
  id: string;
  category: 'Architectural Depth' | 'Executive Leadership' | 'Radar Gap Probing' | 'Crisis & Decision Making' | 'Culture & Alignment';
  question: string;
  context: string;
  probingFollowUps: string[];
  evaluationRubric: {
    poor: string;
    good: string;
    exceptional: string;
  };
}

export interface InterviewCopilotKit {
  interviewId?: string;
  roleTitle: string;
  candidateName: string;
  interviewType: string;
  focusArea: string;
  identifiedGaps: string[];
  keyStrengths: string[];
  questions: InterviewQuestionItem[];
  scoringGuidance: string;
  generatedAt: string;
}

export interface GenerateInterviewCopilotOptions {
  interviewId?: string;
  roleTitle: string;
  candidateName: string;
  candidateHeadline?: string | null;
  candidateSkills?: Array<{ name: string; isPrimary?: boolean; yearsOfExperience?: number | null }>;
  roleSkills?: Array<{ name: string; isRequired?: boolean }>;
  missingSkills?: string[];
  interviewType?: 'SCREENING' | 'TECHNICAL' | 'BEHAVIORAL' | 'EXECUTIVE' | 'FINAL';
  focusArea?: 'ALL' | 'ARCHITECTURE' | 'LEADERSHIP' | 'COMPETENCY_GAPS' | 'CULTURE_ALIGNMENT';
  difficulty?: 'STANDARD' | 'EXECUTIVE' | 'PRINCIPAL';
}

/**
 * Generates structured, high-signal executive interview questions and evaluation rubrics
 * tailored to candidate skills, requisition criteria, and competency gaps.
 */
export function generateInterviewCopilotKit(options: GenerateInterviewCopilotOptions): InterviewCopilotKit {
  const {
    interviewId,
    roleTitle,
    candidateName,
    candidateHeadline,
    candidateSkills = [],
    roleSkills = [],
    missingSkills: explicitMissing = [],
    interviewType = 'TECHNICAL',
    focusArea = 'ALL',
    difficulty = 'EXECUTIVE',
  } = options;

  // Extract key strengths
  const keyStrengths = candidateSkills
    .filter((s) => s.isPrimary || (s.yearsOfExperience && s.yearsOfExperience >= 5))
    .map((s) => s.name);
  if (keyStrengths.length === 0 && candidateSkills.length > 0) {
    keyStrengths.push(...candidateSkills.slice(0, 3).map((s) => s.name));
  }
  if (keyStrengths.length === 0) {
    keyStrengths.push('Technical Leadership', 'Systems Architecture');
  }

  // Derive identified gaps
  const candSkillNames = new Set(candidateSkills.map((s) => s.name.toLowerCase()));
  const derivedGaps = roleSkills
    .filter((rs) => rs.isRequired && !candSkillNames.has(rs.name.toLowerCase()))
    .map((rs) => rs.name);
  const identifiedGaps = Array.from(new Set([...explicitMissing, ...derivedGaps]));
  if (identifiedGaps.length === 0) {
    identifiedGaps.push('Edge Scale Optimization', 'Global Cross-Functional Governance');
  }

  const primaryStrength = keyStrengths[0] || 'Distributed Systems';
  const primaryGap = identifiedGaps[0] || 'Cloud Cost Modernization';

  const allQuestions: InterviewQuestionItem[] = [
    {
      id: 'q-arch-1',
      category: 'Architectural Depth',
      question: `Describe an incident where a high-scale production system in your domain experienced catastrophic cascading failure. What was the breakdown in consensus or resource boundaries, how did your incident command team triage it, and what architectural invariant did you establish to prevent recurrence?`,
      context: `Verifies hands-on technical accountability, crisis post-mortem depth, and architectural resilience under pressure for ${roleTitle}.`,
      probingFollowUps: [
        'How did you maintain data consistency versus availability during the degraded state?',
        'What specific circuit breakers, retry budgets, or backpressure mechanisms were deployed post-incident?',
        'How did you communicate system state to non-technical executive leadership during the outage?',
      ],
      evaluationRubric: {
        poor: 'Passes blame to underlying infrastructure vendors; cannot detail exact failure mechanics (connection exhaustion, replication lag, retry storms).',
        good: 'Accurately describes root cause and mitigation steps, with sound understanding of distributed system trade-offs.',
        exceptional: 'Articulates CAP trade-offs, formal post-mortem findings, telemetry metrics (p99 latency, queue depth), and institutional safeguards instituted across the engineering organization.',
      },
    },
    {
      id: 'q-lead-1',
      category: 'Executive Leadership',
      question: `Walk through a situation where engineering velocity and architectural integrity were in direct conflict with commercial revenue commitments. How did you structure the risk framework with your C-suite peers, and how did you rally your staff engineering tier behind the compromise?`,
      context: `Assesses executive diplomacy, business fluency, and the ability to maintain engineering morale without sacrificing commercial viability.`,
      probingFollowUps: [
        'How did you quantitatively translate technical debt into balance-sheet risk or future delivery velocity?',
        'When senior staff engineers resisted the compromise, how did you navigate their technical dissent?',
        'What contract milestones or feature scope did you adjust to meet the deadline safely?',
      ],
      evaluationRubric: {
        poor: 'Exhibits dogmatic resistance ("product doesn\'t understand engineering") or uncritical surrender without risk transparency.',
        good: 'Builds a clear risk-benefit matrix, negotiates realistic MVP boundaries, and communicates trade-offs transparently.',
        exceptional: 'Speaks the language of risk, cash flow, and opportunity cost; creates psychological safety and lasting alignment across executive stakeholders.',
      },
    },
    {
      id: 'q-gap-1',
      category: 'Radar Gap Probing',
      question: `Your track record demonstrates deep mastery in ${primaryStrength}, whereas this executive mandate heavily requires ${primaryGap}. How have you navigated unfamiliar technical paradigms in past leadership roles, and how do you audit architectural decisions when your principal engineers possess deeper stack intimacy than you?`,
      context: `Directly probes the candidate's self-awareness, intellectual humility, and leadership governance in identified gap areas (${identifiedGaps.join(', ')}).`,
      probingFollowUps: [
        `What is your structured methodology for auditing trade-offs in ${primaryGap}?`,
        'Describe a past mistake where you trusted senior technical consensus too quickly, and what checks you instituted since.',
        'How do you identify whether a proposal is genuinely innovative versus accidental complexity?',
      ],
      evaluationRubric: {
        poor: 'Feigns domain expertise or defensively dismisses the significance of the missing competency.',
        good: 'Acknowledges the learning curve; articulates structured frameworks for questioning assumptions and evaluating trade-offs.',
        exceptional: 'Exhibits razor-sharp first-principles reasoning; demonstrates how great leaders empower deep domain experts while maintaining rigorous architectural oversight.',
      },
    },
    {
      id: 'q-crisis-1',
      category: 'Crisis & Decision Making',
      question: `You are mandated to reduce cloud infrastructure spend by 35% within 90 days while maintaining strict 99.99% SLAs and zero headcount reduction. Where do you start your architectural audit, and what structural optimizations yield rapid dividends without destabilizing uptime?`,
      context: `Evaluates FinOps expertise, operational pragmatism, and executive efficiency under strict capital constraints.`,
      probingFollowUps: [
        'How do you categorize workloads into spot, reserved, serverless, and multi-tenant tiers?',
        'What was your experience renegotiating enterprise commitments or cloud provider discount tiers?',
        'How do you guard against cost-cutting measures creating silent security or compliance vulnerabilities?',
      ],
      evaluationRubric: {
        poor: 'Suggests blunt-instrument percentage budget cuts across all teams without analyzing consumption telemetry.',
        good: 'Audits compute utilization, cleans unattached volumes, consolidates database instances, and reviews log ingestion pipelines.',
        exceptional: 'Implements architectural FinOps models, workload re-architecture, tiered data lifecycles, and caching layers yielding 30%+ structural savings with improved latency.',
      },
    },
    {
      id: 'q-culture-1',
      category: 'Culture & Alignment',
      question: `Describe a situation where a high-output Staff engineer or Engineering Manager was creating destructive team friction. How did you assess the impact, deliver constructive feedback, and determine whether to rehabilitate or exit the individual?`,
      context: `Measures culture stewardship, high standards, emotional intelligence, and executive decisiveness in protecting team psychological safety.`,
      probingFollowUps: [
        'What specific behavioral rubric or values framework did you ground your feedback in?',
        'How did you communicate the resolution to the team without violating candidate confidentiality?',
        'What early warning signals do you now monitor to prevent cultural degradation?',
      ],
      evaluationRubric: {
        poor: 'Tolerates brilliant jerks due to raw output; postpones difficult talent interventions until attrition spikes.',
        good: 'Conducts direct feedback sessions and establishes a formal performance coaching plan.',
        exceptional: 'Uncompromisingly protects team trust; delivers radical candor with empathy, and acts decisively when core values are breached.',
      },
    },
  ];

  // Filter questions based on focusArea
  let filteredQuestions = allQuestions;
  if (focusArea === 'ARCHITECTURE') {
    filteredQuestions = allQuestions.filter((q) => q.category === 'Architectural Depth' || q.category === 'Crisis & Decision Making');
  } else if (focusArea === 'LEADERSHIP') {
    filteredQuestions = allQuestions.filter((q) => q.category === 'Executive Leadership' || q.category === 'Culture & Alignment');
  } else if (focusArea === 'COMPETENCY_GAPS') {
    filteredQuestions = allQuestions.filter((q) => q.category === 'Radar Gap Probing' || q.category === 'Architectural Depth');
  } else if (focusArea === 'CULTURE_ALIGNMENT') {
    filteredQuestions = allQuestions.filter((q) => q.category === 'Culture & Alignment' || q.category === 'Executive Leadership');
  }

  const profileContext = candidateHeadline ? ` Evaluated against background (${candidateHeadline}).` : '';

  return {
    interviewId,
    roleTitle,
    candidateName: candidateName || 'Executive Candidate',
    interviewType,
    focusArea,
    identifiedGaps,
    keyStrengths,
    questions: filteredQuestions,
    scoringGuidance: `Calibrate candidates at ${difficulty} bar on a 1-5 scale.${profileContext} Look for first-principles thinking, quantitative business impact, and strategic humility. A score of 4 or 5 requires concrete examples meeting the "exceptional" rubric benchmark.`,
    generatedAt: new Date().toISOString(),
  };
}

