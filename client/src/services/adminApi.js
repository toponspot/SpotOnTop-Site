import { API_CONFIG } from '../config/api.config';

/**
 * Calls for the /admin screens. They talk to the Spot On Top server's admin API with the admin username and
 * password (HTTP Basic). The password is kept only in sessionStorage, so closing the tab signs you out.
 */
const KEY = 'sot:admin-auth';
const LOGOUT_EVENT = 'sot-admin-logout';

export class AdminError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

export const adminSession = {
  get: () => {
    try {
      return window.sessionStorage.getItem(KEY);
    } catch {
      return null;
    }
  },
  set: (token) => {
    try {
      window.sessionStorage.setItem(KEY, token);
    } catch {
      /* storage unavailable */
    }
  },
  clear: () => {
    try {
      window.sessionStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
  },
  onLogout: (handler) => {
    window.addEventListener(LOGOUT_EVENT, handler);
    return () => window.removeEventListener(LOGOUT_EVENT, handler);
  },
};

/** Banner images are served by the server, so a path like /uploads/x.png needs the server address in front. */
export const serverUrl = (path) => (path && path.startsWith('/') ? `${API_CONFIG.baseUrl}${path}` : path || '');

const UNREACHABLE =
  'The website cannot reach the Spot On Top server. Start it (cd server && npm start). On a live site, set VITE_API_BASE_URL to the server address and add the website address to ALLOWED_ORIGINS in server/.env.';

/** The server always answers JSON. An HTML page here means the request reached the website itself, not the server. */
async function toJson(response) {
  const type = response.headers.get('content-type') || '';
  if (!type.includes('application/json')) throw new AdminError(UNREACHABLE, 0);
  try {
    return await response.json();
  } catch {
    throw new AdminError(UNREACHABLE, 0);
  }
}

async function request(path, { method = 'GET', body } = {}) {
  let response;
  try {
    response = await fetch(`${API_CONFIG.baseUrl}${path}`, {
      method,
      headers: {
        Authorization: `Basic ${adminSession.get() ?? ''}`,
        'X-Admin-Client': 'website', // tells the server not to pop up the browser's own login box
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new AdminError(UNREACHABLE, 0);
  }
  if (response.status >= 500) throw new AdminError(UNREACHABLE, response.status); // dev proxy answers 5xx when the server is off
  if (response.status === 401) {
    adminSession.clear();
    window.dispatchEvent(new Event(LOGOUT_EVENT));
    throw new AdminError('Wrong username or password. Use ADMIN_USER and ADMIN_PASS from server/.env.', 401);
  }
  if (!response.ok) throw new AdminError('The server could not do that. Please try again.', response.status);
  return response;
}

export const adminGet = async (path) => toJson(await request(path));
export const adminSend = async (path, method, body) => toJson(await request(path, { method, body }));

/** Signs in by trying one real admin request. */
export async function adminLogin(username, password) {
  adminSession.set(window.btoa(unescape(encodeURIComponent(`${username}:${password}`))));
  try {
    await adminGet('/api/admin/leads?type=quote'); // must be real JSON from the server, not the website's own page
  } catch (error) {
    adminSession.clear();
    throw error;
  }
}

/** Downloads a CSV (leads by default; needs the login header, so it cannot be a plain link). */
export async function adminDownloadCsv(path = '/api/admin/export.csv', filename = 'spotontop-leads.csv') {
  const blob = await (await request(path)).blob();
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}
