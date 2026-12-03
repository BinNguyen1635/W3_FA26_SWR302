import type { ActorRole } from '../types/tournament';

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  role: ActorRole;
  avatarInitials: string;
}

export type PageKey =
  | 'home'
  | 'tournaments'
  | 'ai-referee'
  | 'disputes'
  | 'prizes';

export const DEMO_ACCOUNTS: Array<{
  email: string;
  password: string;
  fullName: string;
  role: ActorRole;
  label: string;
}> = [
  {
    email: 'organizer@aegisarena.ai',
    password: 'Aegis2026!',
    fullName: 'Ban Tổ chức (Admin)',
    role: 'organizer',
    label: 'Ban Tổ chức',
  },
  {
    email: 'captain@aegisarena.ai',
    password: 'Aegis2026!',
    fullName: 'Hoàng Minh (Kuro)',
    role: 'captain',
    label: 'Đội trưởng',
  },
  {
    email: 'airef@aegisarena.ai',
    password: 'Aegis2026!',
    fullName: 'AI Referee Agent v2.4',
    role: 'ai_referee',
    label: 'Trọng tài AI',
  },
  {
    email: 'viewer@aegisarena.ai',
    password: 'Aegis2026!',
    fullName: 'Nguyễn Minh Khán giả',
    role: 'viewer',
    label: 'Khán giả',
  },
];

const STORAGE_KEY = 'aegis_auth_user_v1';

export function loadStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

export function saveStoredUser(user: AuthUser | null, persist = true): void {
  try {
    if (!user || !persist) {
      localStorage.removeItem(STORAGE_KEY);
      return;
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  } catch {
    // ignore storage errors
  }
}

export function getAllowedPagesForRole(
  role: ActorRole,
  isAuthenticated: boolean
): PageKey[] {
  if (!isAuthenticated || role === 'viewer') {
    return ['home', 'tournaments'];
  }
  switch (role) {
    case 'organizer':
      return ['home', 'tournaments', 'ai-referee', 'disputes', 'prizes'];
    case 'captain':
      return ['home', 'tournaments', 'disputes', 'prizes'];
    case 'ai_referee':
      return ['home', 'tournaments', 'ai-referee', 'disputes'];
  }
}
