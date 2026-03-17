import type { AppState } from './types';

interface AdminResetResponse {
  message: string;
  state: AppState;
}

async function request<T>(input: RequestInfo, init?: RequestInit): Promise<T> {
  const response = await fetch(input, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
  });

  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.message || 'La petición ha fallado.');
  }

  return payload as T;
}

export function fetchState() {
  return request<AppState>('/api/state');
}

export function createAttendee(name: string) {
  return request<AppState>('/api/attendees', {
    method: 'POST',
    body: JSON.stringify({ name }),
  });
}

export function deleteAttendee(attendeeId: string) {
  return request<AppState>(`/api/attendees/${attendeeId}`, {
    method: 'DELETE',
  });
}

export function runCoffeeBreak(presentIds: string[]) {
  return request<AppState>('/api/breaks', {
    method: 'POST',
    body: JSON.stringify({ presentIds }),
  });
}

export function adminReset(key: string) {
  return request<AdminResetResponse>('/api/admin/reset', {
    method: 'POST',
    body: JSON.stringify({ key }),
  });
}
