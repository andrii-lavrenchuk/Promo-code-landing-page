export interface ClaimedCode {
  id: string;
  code: string;
}

interface ApiError {
  error: string;
  message: string;
}

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, options);
  const data = await res.json();
  if (!res.ok) throw data as ApiError;
  return data as T;
}

export const claimCode = (): Promise<ClaimedCode> =>
  request('/api/codes/claim', { method: 'POST' });

export const markAsUsed = (id: string): Promise<{ success: boolean }> =>
  request(`/api/codes/${id}/use`, { method: 'POST' });
