'use client';

import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { User } from 'next-auth';
import { useSession } from 'next-auth/react';
import { MeResponseDto } from '@/core/api-types';

interface CurrentUserContextType {
  currentUser: MeResponseDto | null;
  isSessionLoading: boolean;
  isCurrentUserLoading: boolean;
  isAuthReady: boolean;
  refetchCurrentUser: () => Promise<MeResponseDto | null>;
  setCurrentUser: (user: MeResponseDto | null) => void;
}

const CurrentUserContext = createContext<CurrentUserContextType | undefined>(
  undefined
);

const FALLBACK_ROLE = {
  id: 'local-role',
  name: 'SUPER_ADMIN',
  permissions: ['PERM_ALL'],
};

const FALLBACK_ACTOR = {
  id: 'local-actor',
  name: 'Nolemont',
};

const buildCurrentUser = (sessionUser: User | undefined): MeResponseDto | null => {
  if (!sessionUser) {
    return null;
  }

  const now = new Date().toISOString();
  const role = sessionUser.role as MeResponseDto['role'] | undefined;
  const actor = sessionUser.actor as MeResponseDto['actor'] | undefined;

  return {
    id: String(sessionUser.id ?? 'local-admin'),
    name: String(sessionUser.name ?? sessionUser.email ?? 'Admin'),
    email: String(sessionUser.email ?? ''),
    firstName:
      typeof sessionUser.firstName === 'string' ? sessionUser.firstName : null,
    lastName:
      typeof sessionUser.lastName === 'string' ? sessionUser.lastName : null,
    status: 'ACTIVE',
    role: role ?? FALLBACK_ROLE,
    actor: actor ?? FALLBACK_ACTOR,
    createdAt: now,
    updatedAt: now,
    lastLoginAt: now,
  };
};

export function CurrentUserProvider({ children }: { children: ReactNode }) {
  const { data: session, status } = useSession();
  const [currentUser, setCurrentUser] = useState<MeResponseDto | null>(null);

  useEffect(() => {
    if (status === 'authenticated') {
      setCurrentUser(buildCurrentUser(session?.user));
      return;
    }

    if (status === 'unauthenticated') {
      setCurrentUser(null);
    }
  }, [session?.user, status]);

  const value = useMemo<CurrentUserContextType>(
    () => ({
      currentUser,
      isSessionLoading: status === 'loading',
      isCurrentUserLoading: false,
      isAuthReady: status === 'authenticated' && !!currentUser,
      refetchCurrentUser: async () => buildCurrentUser(session?.user),
      setCurrentUser,
    }),
    [currentUser, session?.user, status]
  );

  return (
    <CurrentUserContext.Provider value={value}>
      {children}
    </CurrentUserContext.Provider>
  );
}

export function useCurrentUser() {
  const context = useContext(CurrentUserContext);

  if (!context) {
    throw new Error('useCurrentUser must be used within CurrentUserProvider');
  }

  return context;
}
