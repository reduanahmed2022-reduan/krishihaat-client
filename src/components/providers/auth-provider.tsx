'use client';

import { createContext, useContext, useMemo } from 'react';

import { authClient } from '@/lib/auth-client';
import type { Role } from '@/lib/constants';

export type AuthSession = typeof authClient.$Infer.Session;

export interface AppUser {
  id: string;
  email: string;
  name: string;
  image?: string | null;
  role: Role;
  phone: string;
  district: string;
  address: string;
  farmName: string;
  isVerified: boolean;
}

interface AuthContextValue {
  session: AuthSession | null;
  user: AppUser | null;
  isPending: boolean;
  error: unknown;
  refetch: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function toAppUser(value: unknown): AppUser | null {
  if (!value || typeof value !== 'object') {
    return null;
  }

  const record = value as Record<string, unknown>;
  if (typeof record.id !== 'string' || typeof record.email !== 'string' || typeof record.name !== 'string') {
    return null;
  }

  const role = record.role === 'operator' || record.role === 'admin' ? record.role : 'user';

  return {
    id: record.id,
    email: record.email,
    name: record.name,
    image: typeof record.image === 'string' ? record.image : null,
    role,
    phone: typeof record.phone === 'string' ? record.phone : '',
    district: typeof record.district === 'string' ? record.district : '',
    address: typeof record.address === 'string' ? record.address : '',
    farmName: typeof record.farmName === 'string' ? record.farmName : '',
    isVerified: record.isVerified === true,
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { data: session, isPending, error, refetch } = authClient.useSession();

  const value = useMemo<AuthContextValue>(
    () => ({
      session: session ?? null,
      user: toAppUser(session?.user),
      isPending,
      error,
      refetch: async () => {
        await refetch();
      },
    }),
    [session, isPending, error, refetch],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider.');
  }
  return context;
}
