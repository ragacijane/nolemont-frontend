'use client';

import { ReactNode } from 'react';
import { CurrentUserProvider } from './CurrentUserProvider';

function AuthProvider({ children }: { children: ReactNode }) {
  return <CurrentUserProvider>{children}</CurrentUserProvider>;
}

export default AuthProvider;
