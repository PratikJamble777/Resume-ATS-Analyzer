const base = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

export function getToken() { return localStorage.getItem('resume_token'); }
export function setSession(data) { localStorage.setItem('resume_token', data.token); localStorage.setItem('resume_user', JSON.stringify(data.user)); }
export function clearSession() { localStorage.removeItem('resume_token'); localStorage.removeItem('resume_user'); }
export function getUser() { try { return JSON.parse(localStorage.getItem('resume_user')); } catch { return null; } }

export async function api(path, options = {}) {
  const headers = { ...options.headers };
  if (!(options.body instanceof FormData)) headers['Content-Type'] = 'application/json';
  if (getToken()) headers.Authorization = `Bearer ${getToken()}`;
  let response;
  try { response = await fetch(`${base}${path}`, { ...options, headers }); }
  catch { throw new Error('Cannot reach the analyzer API. Start the full app with “npm run dev” and try again.'); }
  if (response.status === 401) clearSession();
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.message || 'Request failed');
  }
  return response.status === 204 ? null : response.json();
}

export async function downloadReport(id, fileName) {
  const response = await fetch(`${base}/analyses/${id}/report`, { headers: { Authorization: `Bearer ${getToken()}` } });
  if (!response.ok) throw new Error('Could not generate report');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(await response.blob()); link.download = `ATS-report-${fileName.replace(/\.[^.]+$/, '')}.pdf`; link.click();
  URL.revokeObjectURL(link.href);
}

export async function downloadGuestReport(analysis, fileName) {
  const response = await fetch(`${base}/analyses/guest/report`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ analysis, fileName }) });
  if (!response.ok) throw new Error('Could not generate report');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(await response.blob()); link.download = `ATS-report-${fileName.replace(/\.[^.]+$/, '')}.pdf`; link.click();
  URL.revokeObjectURL(link.href);
}
