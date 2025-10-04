const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_BASE || '/api';

export async function createSession(victimId: string, ttlMinutes: number) {
  const res = await fetch(`${API_BASE_URL}/session`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ victimId, ttlMinutes }),
  });
  if (!res.ok) throw new Error('Failed to create session');
  return res.json();
}

export async function validateSession(token: string) {
  const res = await fetch(`${API_BASE_URL}/session/validate?token=${token}`);
  if (!res.ok) {
    if (res.status === 401) return null;
    throw new Error('Failed to validate session');
  }
  return res.json();
}

export async function getAgoraToken(sessionId: string) {
  const res = await fetch(`${API_BASE_URL}/agora/token?sessionId=${sessionId}`);
  if (!res.ok) throw new Error('Failed to get Agora token');
  return res.json();
}

export async function postPoints(sessionId: string, token: string, points: any[]) {
  await fetch(`${API_BASE_URL}/session/${sessionId}/points`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ points }),
  });
}
