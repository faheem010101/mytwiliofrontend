const BASE = '/api/sms';

export async function fetchConversations() {
  const res = await fetch(`${BASE}/conversations`);
  if (!res.ok) throw new Error('Failed to fetch conversations');
  return res.json();
}

export async function fetchThread(number) {
  const res = await fetch(`${BASE}/thread/${encodeURIComponent(number)}`);
  if (!res.ok) throw new Error('Failed to fetch thread');
  return res.json();
}

export async function sendMessage(to, body) {
  const res = await fetch(`${BASE}/send`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ to, body }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to send message');
  }
  return res.json();
}

export async function fetchMessageUnreadCount() {
  const res = await fetch(`${BASE}/unread-count`);
  if (!res.ok) throw new Error('Failed to fetch unread count');
  return res.json();
}
