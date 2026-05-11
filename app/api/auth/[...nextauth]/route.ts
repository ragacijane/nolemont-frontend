import NextAuth, { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';

const authOptions: NextAuthOptions = {
  session: {
    strategy: 'jwt',
    maxAge: 24 * 60 * 60,
  },
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        username: { label: 'Username', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const configuredUsername = process.env.APP_LOGIN_USERNAME;
        const configuredPassword = process.env.APP_LOGIN_PASSWORD;

        if (!configuredUsername || !configuredPassword) {
          console.error('Missing APP_LOGIN_USERNAME or APP_LOGIN_PASSWORD');
          return null;
        }

        const username = credentials?.username?.trim();
        const password = credentials?.password;

        if (
          username !== configuredUsername ||
          password !== configuredPassword
        ) {
          return null;
        }

        return {
          id: 'local-admin',
          name: process.env.APP_LOGIN_NAME ?? configuredUsername,
          email: configuredUsername,
          firstName: process.env.APP_LOGIN_FIRST_NAME ?? 'Nolemont',
          lastName: process.env.APP_LOGIN_LAST_NAME ?? 'Admin',
          role: {
            id: 'local-role',
            name: 'SUPER_ADMIN',
            permissions: ['PERM_ALL'],
          },
          actor: {
            id: 'local-actor',
            name: 'Nolemont',
          },
          status: 'ACTIVE',
        };
      },
    }),
  ],
  pages: {
    signIn: '/signin',
    signOut: '/signin',
  },
  secret: process.env.NEXTAUTH_SECRET,
  debug: process.env.NODE_ENV === 'development',
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.user = user;
      }

      if (trigger === 'update' && session.user) {
        token.user = { ...session.user };
      }

      return token;
    },
    async session({ session, token }) {
      session.accessToken = '';

      if (token.user) {
        session.user = token.user;
      }

      return session;
    },
  },
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
