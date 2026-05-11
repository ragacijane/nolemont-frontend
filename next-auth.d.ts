import { DefaultSession } from 'next-auth';
import { DefaultJWT } from 'next-auth/jwt';

type SessionRole = {
  id: string;
  name: string;
  permissions: string[];
};

type SessionActor = {
  id: string;
  name: string;
};

declare module 'next-auth' {
  interface Session {
    user: User;
    accessToken: string;
  }

  interface User extends DefaultSession['user'] {
    id: string;
    firstName?: string | null;
    lastName?: string | null;
    role: SessionRole;
    actor: SessionActor;
    status: 'ACTIVE' | 'PENDING' | 'DEACTIVATED';
  }
}

declare module 'next-auth/jwt' {
  interface JWT extends DefaultJWT {
    user?: import('next-auth').User;
    accessToken?: string;
  }
}
