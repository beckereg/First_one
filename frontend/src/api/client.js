const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5002/api';
const getToken = () => localStorage.getItem('sb_token');

export async function apiFetch(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };
  
  if (headers['Content-Type'] === undefined || headers['Content-Type'] === null) {
    delete headers['Content-Type'];
  }

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });
  if (res.status === 401 && !path.includes('auth/')) {
    localStorage.removeItem('sb_token');
    localStorage.removeItem('sb_user');
    window.location.href = '/login';
    throw new Error('Session expired');
  }
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

export const api = {
  get: (path, options) => apiFetch(path, options),
  post: (path, body, options = {}) => {
    const isFD = body instanceof FormData;
    const customHeaders = options.headers || {};
    if (isFD) {
      // Browser must set the boundary for multipart/form-data automatically
      customHeaders['Content-Type'] = undefined;
    }
    return apiFetch(path, {
      method: 'POST',
      body: isFD ? body : JSON.stringify(body),
      ...options,
      headers: customHeaders
    });
  },
  put: (path, body, options = {}) => {
    const isFD = body instanceof FormData;
    const customHeaders = options.headers || {};
    if (isFD) {
      customHeaders['Content-Type'] = undefined;
    }
    return apiFetch(path, {
      method: 'PUT',
      body: isFD ? body : JSON.stringify(body),
      ...options,
      headers: customHeaders
    });
  },
  delete: (path, options) => apiFetch(path, { method: 'DELETE', ...options }),
};

export default api;
