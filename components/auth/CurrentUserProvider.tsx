'use client';

import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { usePathname } from 'next/navigation';
import { MeResponseDto } from '@/core/api-types';
import { axiosInstance, SIGNIN_PATH } from '@/app/backend.instance';

/**
 * `user` returned by the backend auth endpoints (`AuthUserResponseDto` in the
 * backend Swagger schema).
 * TODO: replace with the generated type once the stale OpenAPI types are
 * regenerated from the backend.
 */
interface BackendAuthUser {
  id: string;
  name: string;
  email: string;
  roleId: string;
  createdAt: string;
  updatedAt: string;
  Role: {
    id: string;
    name: string;
    Permissions: { id: string; permission: string }[];
  };
}

interface AuthSessionResponse {
  user: BackendAuthUser;
}

interface CurrentUserContextType {
  currentUser: MeResponseDto | null;
  isSessionLoading: boolean;
  isCurrentUserLoading: boolean;
  isAuthReady: boolean;
  refetchCurrentUser: () => Promise<MeResponseDto | null>;
  setCurrentUser: (user: MeResponseDto | null) => void;
  signIn: (email: string, password: string) => Promise<MeResponseDto>;
  signOut: () => Promise<void>;
}

const CurrentUserContext = createContext<CurrentUserContextType | undefined>(
  undefined
);

const NOLEMONT_ACTOR: MeResponseDto['actor'] = {
  id: 'nolemont',
  name: 'Nolemont',
};

const toCurrentUser = (user: BackendAuthUser): MeResponseDto => ({
  id: user.id,
  name: user.name,
  email: user.email,
  firstName: null,
  lastName: null,
  status: 'ACTIVE',
  role: {
    id: user.Role.id,
    name: user.Role.name,
    permissions: user.Role.Permissions.map(item => item.permission),
  },
  actor: NOLEMONT_ACTOR,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

export function CurrentUserProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isSignInPage = pathname === SIGNIN_PATH;
  const [currentUser, setCurrentUser] = useState<MeResponseDto | null>(null);
  const [isLoading, setIsLoading] = useState(!isSignInPage);

  const refetchCurrentUser = useCallback(async () => {
    setIsLoading(true);

    try {
      const { data } = await axiosInstance.get<AuthSessionResponse>(
        '/auth/me',
        { skipErrorToast: true }
      );
      const user = toCurrentUser(data.user);

      setCurrentUser(user);
      return user;
    } catch {
      setCurrentUser(null);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const { data } = await axiosInstance.post<AuthSessionResponse>(
      '/auth/signin',
      { email, password },
      { skipAuthRefresh: true, skipErrorToast: true }
    );
    const user = toCurrentUser(data.user);

    setCurrentUser(user);
    setIsLoading(false);
    return user;
  }, []);

  const signOut = useCallback(async () => {
    try {
      await axiosInstance.get('/auth/logout', {
        skipAuthRefresh: true,
        skipErrorToast: true,
      });
    } finally {
      setCurrentUser(null);
      window.location.href = SIGNIN_PATH;
    }
  }, []);

  const hasCurrentUser = currentUser !== null;

  useEffect(() => {
    if (isSignInPage) {
      setIsLoading(false);
      return;
    }

    if (!hasCurrentUser) {
      void refetchCurrentUser();
    }
  }, [isSignInPage, hasCurrentUser, refetchCurrentUser]);

  const value = useMemo<CurrentUserContextType>(
    () => ({
      currentUser,
      isSessionLoading: isLoading,
      isCurrentUserLoading: isLoading,
      isAuthReady: !isLoading && hasCurrentUser,
      refetchCurrentUser,
      setCurrentUser,
      signIn,
      signOut,
    }),
    [
      currentUser,
      hasCurrentUser,
      isLoading,
      refetchCurrentUser,
      signIn,
      signOut,
    ]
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
