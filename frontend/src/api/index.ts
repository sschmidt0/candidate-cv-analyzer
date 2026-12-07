import type { AnalysisResult, ChatMessage } from '../types';
import { accessHeaders } from './access-code';

export { getAccessCode, setAccessCode } from './access-code';

const API_BASE = '/api';

export interface AnalyzeResponse {
  cv_text: string;
  result: AnalysisResult;
  warnings: string[];
}

export async function analyzeCV(cvFile: File, jobText: string): Promise<AnalyzeResponse> {
  const form = new FormData();
  form.append('cv_file', cvFile);
  form.append('job_text', jobText);

  const res = await fetch(`${API_BASE}/candidate/analyze`, { method: 'POST', headers: accessHeaders(), body: form });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail ?? `Error ${res.status}`);
  }

  return res.json();
}

export async function sendChatMessage(params: {
  message: string;
  cvText: string;
  jobText: string;
  analysis: AnalysisResult | null;
  history: ChatMessage[];
}): Promise<string> {
  const res = await fetch(`${API_BASE}/candidate/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...accessHeaders() },
    body: JSON.stringify({
      message: params.message,
      cv_text: params.cvText,
      job_text: params.jobText,
      analysis: params.analysis,
      history: params.history.map((m) => ({ role: m.role, content: m.content })),
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail ?? `Error ${res.status}`);
  }

  const data = await res.json();
  return data.content;
}

export async function streamChatMessage(
  params: {
    message: string;
    cvText: string;
    jobText: string;
    analysis: AnalysisResult | null;
    history: ChatMessage[];
  },
  onToken: (token: string) => void,
): Promise<void> {
  const res = await fetch(`${API_BASE}/candidate/chat/stream`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...accessHeaders() },
    body: JSON.stringify({
      message: params.message,
      cv_text: params.cvText,
      job_text: params.jobText,
      analysis: params.analysis,
      history: params.history.map((m) => ({ role: m.role, content: m.content })),
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail ?? `Error ${res.status}`);
  }

  const reader = res.body!.getReader();
  const decoder = new TextDecoder();

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    const text = decoder.decode(value, { stream: true });
    for (const line of text.split('\n')) {
      if (!line.startsWith('data: ')) continue;
      const data = line.slice(6).trim();
      if (data === '[DONE]') return;
      try {
        const parsed = JSON.parse(data);
        if (parsed.error) throw new Error(parsed.error);
        if (parsed.token) onToken(parsed.token);
      } catch (e) {
        if (e instanceof SyntaxError) continue;
        throw e;
      }
    }
  }
}
