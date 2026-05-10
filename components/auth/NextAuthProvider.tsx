'use client';

import { ReactNode } from 'react';
import { SessionProvider } from 'next-auth/react';
import { CurrentUserProvider } from './CurrentUserProvider';

function NextAuthProvider({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <CurrentUserProvider>{children}</CurrentUserProvider>
    </SessionProvider>
  );
}

export default NextAuthProvider;
