// API service layer for Road Guard AI

const API_BASE = '/api';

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
  const res = await fetch(`${API_BASE}/complaints${query ? `?${query}` : ''}`);
  return parseApiResponse(res, 'Failed to fetch complaints');
}

export async function fetchComplaintById(id) {
  const res = await fetch(`${API_BASE}/complaints/${id}`);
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

  const res = await fetch(`${API_BASE}/complaints`, {
    method: 'POST',
    headers,
    body
  });
  return parseApiResponse(res, 'Failed to submit complaint');
}

export async function startWork(id) {
  const res = await fetch(`${API_BASE}/complaints/${id}/start-work`, {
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

  const res = await fetch(`${API_BASE}/complaints/${id}/repair`, {
    method: 'POST',
    headers,
    body
  });
  return parseApiResponse(res, 'Failed to submit repair proof');
}

export async function verifyRepair(id, options = {}) {
  const res = await fetch(`${API_BASE}/complaints/${id}/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(options)
  });
  return parseApiResponse(res, 'Failed to verify repair');
}

export async function fetchDashboardStats() {
  const res = await fetch(`${API_BASE}/dashboard/stats`);
  return parseApiResponse(res, 'Failed to fetch dashboard statistics');
}

export async function seedDemoData() {
  const res = await fetch(`${API_BASE}/demo/seed`, {
    method: 'POST'
  });
  return parseApiResponse(res, 'Failed to seed database');
}

export async function simulateOverdue(id) {
  const res = await fetch(`${API_BASE}/demo/simulate-overdue/${id}`, {
    method: 'POST'
  });
  return parseApiResponse(res, 'Failed to simulate overdue');
}

export async function simulateDuplicate() {
  const res = await fetch(`${API_BASE}/demo/simulate-duplicate`, {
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

  const res = await fetch(`${API_BASE}/complaints/analyze-image`, {
    method: 'POST',
    headers,
    body
  });
  return parseApiResponse(res, 'Failed to analyze image');
}
