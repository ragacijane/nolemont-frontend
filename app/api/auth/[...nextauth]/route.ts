import NextAuth, { User, NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { JWT } from 'next-auth/jwt';

const ACCESS_TOKEN_REFRESH_BUFFER_SECONDS = 30;

const decodeJwtExp = (token?: string): number | null => {
  if (!token) return null;

  try {
    const [, payload] = token.split('.');
    if (!payload) return null;

    const decodedPayload = JSON.parse(
      Buffer.from(payload, 'base64url').toString('utf-8')
    ) as { exp?: number };

    return typeof decodedPayload.exp === 'number' ? decodedPayload.exp : null;
  } catch {
    return null;
  }
};

const shouldRefreshAccessToken = (accessToken?: string): boolean => {
  const exp = decodeJwtExp(accessToken);

  if (!exp) return true;

  const currentTimeInSeconds = Math.floor(Date.now() / 1000);
  return exp <= currentTimeInSeconds + ACCESS_TOKEN_REFRESH_BUFFER_SECONDS;
};

const refreshAccessToken = async (token: JWT): Promise<JWT> => {
  if (!token.accessToken) {
    throw new Error('Missing access token');
  }

  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/auth/refresh`,
    {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.accessToken}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error('Failed to refresh access token');
  }

  const parsedResponse = await response.json();
  const refreshedAccessToken: string | undefined =
    parsedResponse?.tokens?.accessToken;

  if (!refreshedAccessToken) {
    throw new Error('Missing refreshed access token');
  }

  return {
    ...token,
    accessToken: refreshedAccessToken,
    user: (parsedResponse?.user as User | undefined) ?? token.user,
    refreshError: false,
  };
};

const authOptions: NextAuthOptions = {
  session: {
    strategy: 'jwt',
    maxAge: 24 * 60 * 60,
  },
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials): Promise<User | null> {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/auth/signin`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(credentials),
          }
        );

        if (!response.ok) {
          console.error('Authentication failed:', response.statusText);
          return null;
        }

        const parsedResponse = await response.json();
        const jwt: string = parsedResponse.tokens.accessToken;

        return {
          ...parsedResponse.user,
          jwt,
        };
      },
    }),
  ],
  pages: {
    signIn: '/signin',
    signOut: '/auth/signout',
  },
  secret: process.env.NEXTAUTH_SECRET,
  debug: process.env.NODE_ENV === 'development',
  callbacks: {
    async jwt({ token, user, account, trigger, session }) {
      if (account && 'jwt' in user) {
        token.accessToken = user.jwt as string;
        token.user = user;
        token.refreshError = false;
      }
      if (trigger == 'update') {
        token.user = { ...session.user };
      }

      if (!token.accessToken || shouldRefreshAccessToken(token.accessToken)) {
        try {
          return await refreshAccessToken(token as JWT);
        } catch (error) {
          console.error('Access token refresh failed:', error);
          return {
            ...token,
            refreshError: true,
          };
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (token.refreshError) {
        session.error = 'RefreshAccessTokenError';
      }

      if (session) {
        session = Object.assign({}, session, {
          accessToken: token.accessToken ?? '',
        });
      }

      const userData = token.user as User;

      session.user = { ...userData };

      return session;
    },
  },
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
