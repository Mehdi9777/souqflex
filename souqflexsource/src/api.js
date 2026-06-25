// Thin fetch wrapper around the SouqFlex /api/* serverless endpoints.

async function request(path, { method = 'GET', body, query } = {}) {
  let url = path;
  if (query) {
    const entries = Object.entries(query).filter(([, v]) => v != null && v !== '');
    const qs = new URLSearchParams(entries).toString();
    if (qs) url += `?${qs}`;
  }
  const opts = { method, headers: {}, credentials: 'same-origin' };
  if (body !== undefined) {
    opts.headers['Content-Type'] = 'application/json';
    opts.body = JSON.stringify(body);
  }
  const res = await fetch(url, opts);
  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  if (!res.ok) {
    const err = new Error((data && data.error) || `http_${res.status}`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const api = {
  health: () => request('/api/health'),
  register: (body) => request('/api/auth/register', { method: 'POST', body }),
  login: (body) => request('/api/auth/login', { method: 'POST', body }),
  logout: () => request('/api/auth/logout', { method: 'POST' }),
  me: () => request('/api/auth/me'),
  listings: (query) => request('/api/listings', { query }),
  submitListing: (body) => request('/api/submissions/listing', { method: 'POST', body }),
  submitMessage: (body) => request('/api/submissions/message', { method: 'POST', body }),
  accountListings: () => request('/api/account/listings'),
  admin: {
    summary: () => request('/api/admin/summary'),
    users: () => request('/api/admin/users'),
    listings: () => request('/api/admin/listings'),
    setListingStatus: (id, status) =>
      request('/api/admin/listings', { method: 'PATCH', body: { id, status } }),
    messages: () => request('/api/admin/messages'),
    audit: () => request('/api/admin/audit'),
  },
};
