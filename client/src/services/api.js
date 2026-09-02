// API service layer for Road Guard AI

const API_BASE = '/api';

export async function fetchComplaints(params = {}) {
  const query = new URLSearchParams(params).toString();
  const res = await fetch(`${API_BASE}/complaints${query ? `?${query}` : ''}`);
  if (!res.ok) throw new Error('Failed to fetch complaints');
  return res.json();
}

export async function fetchComplaintById(id) {
  const res = await fetch(`${API_BASE}/complaints/${id}`);
  if (!res.ok) throw new Error('Failed to fetch complaint');
  return res.json();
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
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Failed to submit complaint');
  }
  return res.json();
}

export async function startWork(id) {
  const res = await fetch(`${API_BASE}/complaints/${id}/start-work`, {
    method: 'POST'
  });
  if (!res.ok) throw new Error('Failed to start work');
  return res.json();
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
  if (!res.ok) throw new Error('Failed to submit repair');
  return res.json();
}

export async function verifyRepair(id, options = {}) {
  const res = await fetch(`${API_BASE}/complaints/${id}/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(options)
  });
  if (!res.ok) throw new Error('Failed to verify repair');
  return res.json();
}

export async function fetchDashboardStats() {
  const res = await fetch(`${API_BASE}/dashboard/stats`);
  if (!res.ok) throw new Error('Failed to fetch dashboard stats');
  return res.json();
}

export async function seedDemoData() {
  const res = await fetch(`${API_BASE}/demo/seed`, {
    method: 'POST'
  });
  if (!res.ok) throw new Error('Failed to seed demo data');
  return res.json();
}

export async function simulateOverdue(id) {
  const res = await fetch(`${API_BASE}/demo/simulate-overdue/${id}`, {
    method: 'POST'
  });
  if (!res.ok) throw new Error('Failed to simulate overdue');
  return res.json();
}

export async function simulateDuplicate() {
  const res = await fetch(`${API_BASE}/demo/simulate-duplicate`, {
    method: 'POST'
  });
  if (!res.ok) throw new Error('Failed to simulate duplicate');
  return res.json();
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
  if (!res.ok) throw new Error('Failed to analyze image');
  return res.json();
}
