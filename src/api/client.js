/**
 * SkillMap Engine Backend API Client Wrapper
 * All errors from the server (including 503 SERVICE_UNAVAILABLE) are thrown
 * as Error objects so callers can catch and display appropriate UI.
 */

async function apiFetch(url, body) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const err = new Error(data.error || `Server error (${response.status})`);
    err.status = response.status;
    err.code = data.code || null;
    throw err;
  }

  return data;
}

export async function generateQuiz(params) {
  // params: { language, topic } for coding  OR  { coreTool, domain, expertise } for non-coding
  return apiFetch('/api/generate-quiz', params);
}

export async function analyzeSubmission({ mode, language, topic, mcqScore, submissions, domain, coreTool, expertise, metrics }) {
  // submissions = [{ title, code }] — works for both modes
  return apiFetch('/api/analyze', { mode, language, topic, mcqScore, submissions, domain, coreTool, expertise, metrics });
}

export async function generateRoadmap(jobRole, skillGaps, { language, mode, domain, coreTool } = {}) {
  return apiFetch('/api/roadmap', { jobRole, skillGaps, language, mode, domain, coreTool });
}
