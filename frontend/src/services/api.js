/**
 * BOLSETU API Client Service
 */

const API_BASE = '/api';

export async function analyzeTranscript(text, language = 'te') {
  try {
    const res = await fetch(`${API_BASE}/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, language })
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to analyze transcript');
    }
    return data;
  } catch (err) {
    console.error('API analyze error:', err);
    throw err;
  }
}

export async function submitComplaint(payload) {
  try {
    const res = await fetch(`${API_BASE}/complaints`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to submit complaint');
    }
    return data;
  } catch (err) {
    console.error('API submit error:', err);
    throw err;
  }
}

export async function fetchComplaints(filters = {}) {
  try {
    const params = new URLSearchParams();
    if (filters.category && filters.category !== 'all') params.append('category', filters.category);
    if (filters.status && filters.status !== 'all') params.append('status', filters.status);
    if (filters.department && filters.department !== 'all') params.append('department', filters.department);
    if (filters.priority && filters.priority !== 'all') params.append('priority', filters.priority);
    if (filters.language && filters.language !== 'all') params.append('language', filters.language);
    if (filters.search) params.append('search', filters.search);
    if (filters.limit) params.append('limit', filters.limit);
    if (filters.offset) params.append('offset', filters.offset);

    const res = await fetch(`${API_BASE}/complaints?${params.toString()}`);
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to fetch complaints');
    }
    return data;
  } catch (err) {
    console.error('API fetch complaints error:', err);
    throw err;
  }
}

export async function fetchComplaintById(id) {
  try {
    const res = await fetch(`${API_BASE}/complaints/${encodeURIComponent(id)}`);
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Complaint not found');
    }
    return data;
  } catch (err) {
    console.error('API fetch complaint by id error:', err);
    throw err;
  }
}

export async function updateComplaintStatus(id, status, note, officialName, assignedEngineer) {
  try {
    const res = await fetch(`${API_BASE}/complaints/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, note, officialName, assignedEngineer })
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to update complaint status');
    }
    return data;
  } catch (err) {
    console.error('API update status error:', err);
    throw err;
  }
}

export async function dispatchComplaintEmail(id) {
  try {
    const res = await fetch(`${API_BASE}/complaints/${encodeURIComponent(id)}/dispatch-email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to dispatch email');
    }
    return data;
  } catch (err) {
    console.error('API dispatch email error:', err);
    throw err;
  }
}

export async function fetchAnalytics() {
  try {
    const res = await fetch(`${API_BASE}/complaints/stats/analytics`);
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to fetch analytics');
    }
    return data;
  } catch (err) {
    console.error('API fetch analytics error:', err);
    throw err;
  }
}

export async function checkBackendHealth() {
  try {
    const res = await fetch(`${API_BASE}/health`);
    const data = await res.json();
    return { ok: res.ok, data };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}
