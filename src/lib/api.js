const API_BASE = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:4000/api/v1' : 'https://rashidgolo.onrender.com/api/v1')).replace(/\/$/, '');

export async function api(path, options = {}) {
  let response;
  try { response = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers: { ...(options.body && !(options.body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}), ...options.headers },
    ...options
  }); } catch (cause) { const error = new Error('Unable to connect to the store. Please check your internet connection and try again.'); error.cause = cause; throw error; }
  const payload = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) { const error = new Error(payload?.message || `Request failed (${response.status})`); error.status = response.status; throw error; }
  if (path.startsWith('/customer/') && ['POST','PATCH','DELETE'].includes(options.method)) window.dispatchEvent(new Event('customer-session-change'));
  return payload;
}

export const track = (type, path = location.pathname, resourceId = '') => {
  const body = JSON.stringify({ type, path, resourceId });
  if (navigator.sendBeacon) navigator.sendBeacon(`${API_BASE}/analytics/events`, new Blob([body], { type: 'application/json' }));
  else fetch(`${API_BASE}/analytics/events`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => {});
};
