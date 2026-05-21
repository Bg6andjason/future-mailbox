import { Letter, User } from '../types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000/api';
const TOKEN_KEY = 'fm_auth_token';

type ApiEnvelope<T> = {
  success: boolean;
  message?: string;
  data: T;
  errors?: ApiErrorDetail[] | unknown;
};

type ApiErrorDetail = {
  path?: string;
  message?: string;
};

type BackendUser = {
  id: number | string;
  name: string;
  email: string;
  createdAt?: string;
  created_at?: string;
};

type BackendLetter = {
  id: number | string;
  title: string;
  content: string | null;
  deliverAt?: string;
  deliver_at?: string;
  status: 'pending' | 'delivered' | 'cancelled';
  isReadable?: boolean;
  createdAt?: string;
  created_at?: string;
};

type AuthResponse = {
  user: BackendUser;
  token: string;
};

export type AuthMode = 'login' | 'register';

export type AuthPayload = {
  name?: string;
  email: string;
  password: string;
};

export function getStoredToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function storeToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

async function request<T>(path: string, options: RequestInit = {}) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const payload = (await response.json().catch(() => null)) as ApiEnvelope<T> | null;

  if (!response.ok || !payload?.success) {
    const fieldErrors = Array.isArray(payload?.errors)
      ? payload.errors
          .map((error) => {
            if (!error || typeof error !== 'object') return null;
            const detail = error as ApiErrorDetail;
            if (!detail.path || !detail.message) return null;
            return `${detail.path.replace(/^body\./, '')}: ${detail.message}`;
          })
          .filter(Boolean)
      : [];

    throw new Error(
      fieldErrors.length > 0
        ? fieldErrors.join('\n')
        : payload?.message || `Request failed with status ${response.status}`,
    );
  }

  return payload.data;
}

function formatDate(value?: string) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('zh-TW', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function toUser(user: BackendUser, letters: Letter[] = []): User {
  const locked = letters.filter((letter) => letter.isLocked).length;
  const received = letters.filter((letter) => letter.status === 'ready').length;

  return {
    id: String(user.id),
    name: user.name,
    email: user.email,
    avatarUrl: `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(user.name || user.email)}`,
    memberSince: formatDate(user.createdAt || user.created_at),
    stats: {
      sent: letters.length,
      received,
      locked,
    },
  };
}

function toLetter(letter: BackendLetter): Letter {
  const deliverAt = letter.deliverAt || letter.deliver_at;
  const createdAt = letter.createdAt || letter.created_at;
  const isReady = letter.status === 'delivered';
  const content = letter.content || '';

  return {
    id: String(letter.id),
    title: letter.title,
    content,
    preview: isReady ? content.slice(0, 80) : '內容將在解鎖後顯示。',
    dateCreated: formatDate(createdAt),
    unlockDate: formatDate(deliverAt),
    status: isReady ? 'ready' : 'future',
    isLocked: !isReady,
    type: 'time_capsule',
  };
}

export async function authenticate(mode: AuthMode, payload: AuthPayload) {
  const auth = await request<AuthResponse>(`/auth/${mode}`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });

  storeToken(auth.token);

  const letters = await fetchLetters();
  return {
    user: toUser(auth.user, letters),
    letters,
  };
}

export async function fetchCurrentSession() {
  const token = getStoredToken();
  if (!token) return null;

  const backendUser = await request<BackendUser>('/auth/me');
  const letters = await fetchLetters();

  return {
    user: toUser(backendUser, letters),
    letters,
  };
}

export async function fetchLetters() {
  const letters = await request<BackendLetter[]>('/letters');
  return letters.map(toLetter);
}

export async function createLetter(payload: { title: string; content: string; deliverAt: string }) {
  const letter = await request<BackendLetter>('/letters', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

  return toLetter(letter);
}

export function mergeUserStats(user: User, letters: Letter[]): User {
  return toUser(user, letters);
}
