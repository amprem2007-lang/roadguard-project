// API service layer for Road Guard AI
import { getApiUrl } from './apiConfig';

async function parseApiResponse(res, fallbackError) {
  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.message || fallbackError || `Request failed with status ${res.status}`);
    }
    return data;
  }
  const text = await res.text();
  const cleanSnippet = text.replace(/<[^>]*>?/gm, '').trim();
  throw new Error(cleanSnippet && cleanSnippet.length < 150 ? cleanSnippet : fallbackError || `Request failed with status ${res.status}`);
}

export async function fetchComplaints(params = {}) {
  const query = new URLSearchParams(params).toString();
  const url = getApiUrl(`/complaints${query ? `?${query}` : ''}`);
  const res = await fetch(url);
  return parseApiResponse(res, 'Failed to fetch complaints');
}

export async function fetchComplaintById(id) {
  const url = getApiUrl(`/complaints/${id}`);
  const res = await fetch(url);
  return parseApiResponse(res, 'Failed to fetch complaint details');
}

export async function submitComplaint(payload) {
  let body;
  let headers = {};

  if (payload instanceof FormData) {
    body = payload;
  } else {
    body = JSON.stringify(payload);
    headers['Content-Type'] = 'application/json';
  }

  const url = getApiUrl('/complaints');
  const res = await fetch(url, {
    method: 'POST',
    headers,
    body
  });
  return parseApiResponse(res, 'Failed to submit complaint');
}

export async function startWork(id) {
  const url = getApiUrl(`/complaints/${id}/start-work`);
  const res = await fetch(url, {
    method: 'POST'
  });
  return parseApiResponse(res, 'Failed to start work on complaint');
}

export async function submitRepair(id, payload) {
  let body;
  let headers = {};

  if (payload instanceof FormData) {
    body = payload;
  } else {
    body = JSON.stringify(payload);
    headers['Content-Type'] = 'application/json';
  }

  const url = getApiUrl(`/complaints/${id}/repair`);
  const res = await fetch(url, {
    method: 'POST',
    headers,
    body
  });
  return parseApiResponse(res, 'Failed to submit repair proof');
}

export async function verifyRepair(id, options = {}) {
  const url = getApiUrl(`/complaints/${id}/verify`);
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(options)
  });
  return parseApiResponse(res, 'Failed to verify repair');
}

export async function fetchDashboardStats() {
  const url = getApiUrl('/dashboard/stats');
  const res = await fetch(url);
  return parseApiResponse(res, 'Failed to fetch dashboard statistics');
}

export async function seedDemoData() {
  const url = getApiUrl('/demo/seed');
  const res = await fetch(url, {
    method: 'POST'
  });
  return parseApiResponse(res, 'Failed to seed database');
}

export async function simulateOverdue(id) {
  const url = getApiUrl(`/demo/simulate-overdue/${id}`);
  const res = await fetch(url, {
    method: 'POST'
  });
  return parseApiResponse(res, 'Failed to simulate overdue');
}

export async function simulateDuplicate() {
  const url = getApiUrl('/demo/simulate-duplicate');
  const res = await fetch(url, {
    method: 'POST'
  });
  return parseApiResponse(res, 'Failed to simulate duplicate');
}

export async function analyzeImageStandalone(payload) {
  let body;
  let headers = {};
  if (payload instanceof FormData) {
    body = payload;
  } else {
    body = JSON.stringify(payload);
    headers['Content-Type'] = 'application/json';
  }

  const url = getApiUrl('/complaints/analyze-image');
  const res = await fetch(url, {
    method: 'POST',
    headers,
    body
  });
  return parseApiResponse(res, 'Failed to analyze image');
}
