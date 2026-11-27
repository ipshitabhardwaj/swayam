const API_BASE = '/api';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      ...(options?.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...options?.headers,
    },
  });
  if (!res.ok) {
    const error = await res.text().catch(() => res.statusText);
    throw new Error(`API error ${res.status}: ${error}`);
  }
  return res.json();
}

export const api = {
  health: () => request<{ status: string; asr_model_loaded: boolean; vad_model_loaded: boolean }>('/health'),
  capabilities: () => request<{ features: string[]; asr_model: string; requires_api_key: boolean }>('/capabilities'),

  getProfile: () => request<Record<string, unknown>>('/profile'),
  updateProfile: (data: Record<string, unknown>) => request('/profile', { method: 'PUT', body: JSON.stringify(data) }),
  deleteProfile: () => request('/profile', { method: 'DELETE' }),

  transcribe: async (audioBlob: Blob, sampleRate = 16000) => {
    const form = new FormData();
    form.append('audio', audioBlob, 'audio.wav');
    form.append('sample_rate', String(sampleRate));
    return request<{ text: string; language: string; processing_ms: number }>('/speech/transcribe', {
      method: 'POST',
      body: form,
    });
  },

  calibrate: async (audioBlob: Blob, sampleRate = 16000) => {
    const form = new FormData();
    form.append('audio', audioBlob, 'calibration.wav');
    form.append('sample_rate', String(sampleRate));
    return request<{ profile: Record<string, unknown>; detected_pauses: number[]; computed_threshold_ms: number }>(
      '/speech/calibrate',
      { method: 'POST', body: form }
    );
  },

  createSession: (language = 'hi-en') =>
    request<{ session_id: string; state: string; greeting: string }>('/conversation/session', {
      method: 'POST',
      body: JSON.stringify({ language }),
    }),

  sendTurn: (sessionId: string, transcript: string) =>
    request<Record<string, unknown>>('/conversation/turn', {
      method: 'POST',
      body: JSON.stringify({ session_id: sessionId, transcript }),
    }),

  getSession: (sessionId: string) =>
    request<Record<string, unknown>>(`/conversation/session/${sessionId}`),

  confirmAction: (actionId: string, sessionId: string) =>
    request<Record<string, unknown>>(`/actions/${actionId}/confirm`, {
      method: 'POST',
      body: JSON.stringify({ session_id: sessionId }),
    }),

  cancelAction: (actionId: string, sessionId: string) =>
    request<Record<string, unknown>>(`/actions/${actionId}/cancel`, {
      method: 'POST',
      body: JSON.stringify({ session_id: sessionId }),
    }),

  getContacts: () => request<Record<string, unknown>[]>('/contacts'),
  getMessages: () => request<Record<string, unknown>[]>('/messages'),

  getFormTemplates: () => request<Record<string, unknown>[]>('/forms/templates'),
  getFormTemplate: (id: string) => request<Record<string, unknown>>(`/forms/${id}`),

  getSampleBill: () => request<Record<string, unknown>>('/documents/sample-bill'),
  queryDocument: (docId: string, query: string) =>
    request<{ answer: string }>(`/documents/${docId}/query`, {
      method: 'POST',
      body: JSON.stringify({ query }),
    }),

  compare: async (audioBlob: Blob, baselineSilenceMs = 2000, sampleRate = 16000) => {
    const form = new FormData();
    form.append('audio', audioBlob, 'comparison.wav');
    form.append('baseline_silence_ms', String(baselineSilenceMs));
    form.append('sample_rate', String(sampleRate));
    return request<Record<string, unknown>>('/evaluation/compare', {
      method: 'POST',
      body: form,
    });
  },
};
