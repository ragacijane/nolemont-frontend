import NextAuth from 'next-auth';
import { DefaultJWT } from 'next-auth/jwt';

declare module 'next-auth' {
  interface Session {
    user: User;
    accessToken: string;
    error?: 'RefreshAccessTokenError';
  }

  type Permission = {
    permission: string;
  };

  interface Tokens {
    accessToken: string;
    refreshToken: string;
  }

  interface RoleData {
    data: Role[];
    totalCount: number;
  }

  interface Role {
    id: number;
    createdAt: string;
    updatedAt: string;
    name: string;
    permissions: Permission[];
  }

  interface ApiResponse {
    tokens: Tokens;
    user: User;
  }

  interface UserData {
    data: User[];
    totalCount: number;
  }

  interface User {
    id: number;
    createdAt: string;
    updatedAt: string;
    name: string;
    email: string;
    active: boolean | undefined;
    company: string | null;
    roleId: number;
    Role: Role;
    lang: string | null;
    refreshToken: string | null;
    jwt: string;
    password?: string | null;
  }
  interface JWT extends DefaultJWT {
    user: User;
    accessToken?: string;
    refreshError?: boolean;
  }
}

declare module 'next-auth/jwt' {
  interface JWT extends DefaultJWT {
    user: User;
    accessToken?: string;
    refreshError?: boolean;
    iat: number;
    exp: number;
    jti: string;
  }
}
