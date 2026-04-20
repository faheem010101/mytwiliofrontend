const BASE = '/api';

export async function fetchAccessToken(identity) {
  const params = identity ? `?identity=${encodeURIComponent(identity)}` : '';
  const res = await fetch(`${BASE}/token${params}`);
  if (!res.ok) throw new Error('Failed to fetch access token');
  return res.json();
}
