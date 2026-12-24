const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '');

export const TOKEN_STORAGE_KEY = 'authvault_token';

let unauthorizedHandler = null;

export const setUnauthorizedHandler = (handler) => {
  unauthorizedHandler = handler;
};

export const getStoredToken = () => {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
};

export const setStoredToken = (token) => {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors (e.g., private browsing restrictions)
  }
};

export const clearStoredToken = () => {
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
};

export class ApiError extends Error {
  constructor(message, status, data = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
    this.errors = data?.errors || null;
    this.code = data?.code || null;
  }
}

async function apiRequest(endpoint, { method = 'GET', body, auth = false, skipAuthHandler = false } = {}) {
  const headers = {
    Accept: 'application/json',
  };

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (auth) {
    const token = getStoredToken();
    if (!token) {
      const error = new ApiError('Authentication required. Please log in.', 401, {
        code: 'TOKEN_MISSING',
      });
      if (!skipAuthHandler && unauthorizedHandler) {
        unauthorizedHandler('Your session is unavailable. Please log in again.');
      }
      throw error;
    }
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      'Unable to reach the server. Please make sure the backend is running.',
      0
    );
  }

  let payload = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    const message = payload?.message || `Request failed with status ${response.status}.`;
    if (response.status === 401 && auth && !skipAuthHandler && unauthorizedHandler) {
      unauthorizedHandler(
        payload?.message || 'Your session has expired. Please log in again.'
      );
    }
    throw new ApiError(message, response.status, payload);
  }

  return payload;
}

export const authService = {
  register(credentials) {
    return apiRequest('/auth/register', {
      method: 'POST',
      body: credentials,
    });
  },

  login(credentials) {
    return apiRequest('/auth/login', {
      method: 'POST',
      body: credentials,
    });
  },

  getProfile(options = {}) {
    return apiRequest('/auth/profile', {
      method: 'GET',
      auth: true,
      skipAuthHandler: options.skipAuthHandler,
    });
  },

  getDashboard() {
    return apiRequest('/dashboard', {
      method: 'GET',
      auth: true,
    });
  },
};
