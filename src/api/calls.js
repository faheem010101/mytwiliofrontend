const BASE = '/api/voice';

export async function fetchCallLogs(filter = '', page = 1, limit = 50) {
  const params = new URLSearchParams({ page, limit });
  if (filter) params.set('filter', filter);
  const res = await fetch(`${BASE}/logs?${params}`);
  if (!res.ok) throw new Error('Failed to fetch call logs');
  return res.json();
}

export async function markCallRead(id) {
  const res = await fetch(`${BASE}/logs/${id}/read`, { method: 'POST' });
  if (!res.ok) throw new Error('Failed to mark call as read');
  return res.json();
}

export async function fetchCallUnreadCount() {
  const res = await fetch(`${BASE}/unread-count`);
  if (!res.ok) throw new Error('Failed to fetch unread count');
  return res.json();
}
