const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      ...options,
    });
  } catch {
    throw new Error('Could not reach the API. Start the backend with run_app.bat and try again.');
  }

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = typeof payload.detail === 'string' ? payload.detail : 'The request could not be completed.';
    throw new Error(detail);
  }
  return payload;
}

export const api = {
  health: () => request('/api/health'),
  summary: () => request('/api/summary'),
  metrics: () => request('/api/metrics'),
  predict: (text) => request('/api/predict', {
    method: 'POST',
    body: JSON.stringify({ text }),
  }),
};
