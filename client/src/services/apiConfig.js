/**
 * API Configuration for Road Guard AI
 * Resolves production backend URL (https://server-iota-khaki-69.vercel.app) or local development proxy
 */

const RAW_API_URL = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? 'https://server-iota-khaki-69.vercel.app' : '')
).trim();

// Strip trailing slashes and redundant /api suffix from base URL
const BASE_URL = RAW_API_URL.replace(/\/+$/, '').replace(/\/api$/, '');

/**
 * Returns the absolute or relative API URL for the given endpoint
 * Guarantees no duplicate domains and no double /api prefixes
 * e.g. getApiUrl('/api/auth/login') -> 'https://server-iota-khaki-69.vercel.app/api/auth/login'
 * e.g. getApiUrl('/complaints') -> 'https://server-iota-khaki-69.vercel.app/api/complaints'
 */
export function getApiUrl(endpoint = '') {
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const pathWithApi = cleanEndpoint.startsWith('/api') ? cleanEndpoint : `/api${cleanEndpoint}`;

  if (BASE_URL) {
    return `${BASE_URL}${pathWithApi}`;
  }

  // In local development when VITE_API_URL is empty, use relative path for Vite proxy
  return pathWithApi;
}

export const API_BASE = getApiUrl('');
