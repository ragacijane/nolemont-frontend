import { withAuth } from 'next-auth/middleware';

export default withAuth({
  pages: {
    signIn: '/signin',
  },
  callbacks: {
    authorized: ({ token, req }) => {
      const pathname = req.nextUrl.pathname;
      const isPublicAuthRoute =
        pathname === '/signin' ||
        pathname === '/signup' ||
        pathname.startsWith('/signup/');

      if (isPublicAuthRoute) {
        return true;
      }

      return !!token;
    },
  },
});
