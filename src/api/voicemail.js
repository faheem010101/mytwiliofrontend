const BASE = '/api/voicemail';

export async function fetchVoicemails() {
  const res = await fetch(BASE);
  if (!res.ok) throw new Error('Failed to fetch voicemails');
  return res.json();
}

export async function markVoicemailRead(id) {
  const res = await fetch(`${BASE}/${id}/read`, { method: 'POST' });
  if (!res.ok) throw new Error('Failed to mark voicemail as read');
  return res.json();
}

export async function deleteVoicemail(id) {
  const res = await fetch(`${BASE}/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete voicemail');
  return res.json();
}

export async function fetchVoicemailUnreadCount() {
  const res = await fetch(`${BASE}/unread-count`);
  if (!res.ok) throw new Error('Failed to fetch voicemail unread count');
  return res.json();
}
