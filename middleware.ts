import { withAuth } from 'next-auth/middleware';

export default withAuth({
  pages: {
    signIn: '/signin',
  },
  callbacks: {
    authorized: ({ token, req }) => {
      const pathname = req.nextUrl.pathname;
      const isPublicAuthRoute = pathname === '/signin';

      if (isPublicAuthRoute) {
        return true;
      }

      return !!token;
    },
  },
});
