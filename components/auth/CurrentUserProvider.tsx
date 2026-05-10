'use client';

import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { signOut, useSession } from 'next-auth/react';
import { usePathname } from 'next/navigation';
import { getCurrentUser } from '@/core/api/userApi';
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

export function CurrentUserProvider({ children }: { children: ReactNode }) {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const [currentUser, setCurrentUser] = useState<MeResponseDto | null>(null);
  const [isCurrentUserLoading, setIsCurrentUserLoading] =
    useState<boolean>(false);
  const lastFetchedSessionRef = useRef<string | null>(null);

  const sessionKey =
    status === 'authenticated'
      ? `${String(session?.user?.id ?? '')}:${String(session?.accessToken ?? '')}`
      : null;
  const isPublicAuthRoute =
    pathname === '/signin' ||
    pathname === '/signup' ||
    pathname?.startsWith('/signup/');

  const refetchCurrentUser = useCallback(async () => {
    if (status !== 'authenticated') {
      setCurrentUser(null);
      return null;
    }

    setIsCurrentUserLoading(true);

    try {
      const user = await getCurrentUser();

      if (!user) {
        setCurrentUser(null);
        if (!isPublicAuthRoute) {
          await signOut({ callbackUrl: '/signin' });
        }
        return null;
      }

      setCurrentUser(user);
      return user;
    } catch (error) {
      console.error('Failed to fetch current user:', error);
      setCurrentUser(null);
      if (!isPublicAuthRoute) {
        await signOut({ callbackUrl: '/signin' });
      }
      return null;
    } finally {
      lastFetchedSessionRef.current = sessionKey;
      setIsCurrentUserLoading(false);
    }
  }, [status, sessionKey, isPublicAuthRoute]);

  useEffect(() => {
    if (status === 'loading') {
      return;
    }

    if (session?.error === 'RefreshAccessTokenError') {
      void signOut({ callbackUrl: '/signin' });
      return;
    }

    if (status === 'unauthenticated') {
      setCurrentUser(null);
      lastFetchedSessionRef.current = null;
      setIsCurrentUserLoading(false);
      return;
    }

    if (!sessionKey) {
      setCurrentUser(null);
      setIsCurrentUserLoading(false);
      return;
    }

    if (lastFetchedSessionRef.current === sessionKey) {
      return;
    }

    void refetchCurrentUser();
  }, [status, session?.error, sessionKey, refetchCurrentUser]);

  const isSessionLoading = status === 'loading';
  const isAuthReady =
    status === 'authenticated' && !!currentUser && !isCurrentUserLoading;

  return (
    <CurrentUserContext.Provider
      value={{
        currentUser,
        isSessionLoading,
        isCurrentUserLoading,
        isAuthReady,
        refetchCurrentUser,
        setCurrentUser,
      }}
    >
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
