'use client';
import './globals.css';
import '@/i18n';
import { ThemeProvider } from '@mui/material/styles';
import theme from '@/public/ThemeSettings';
import React, { useEffect, useState } from 'react';
import Loader from '@/components/common/Loader';
import GlobalProvider from '@/context';
import { PreviousPageValidator } from '@/components/common/PreviousPageValidator/PreviousPageValidator';
import NextAuthProvider from '@/components/auth/NextAuthProvider';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    setTimeout(() => setLoading(false), 1000);
  }, []);

  return (
    <html lang="en">
      <body suppressHydrationWarning={true}>
        <ThemeProvider theme={theme}>
          {loading ? (
            <Loader />
          ) : (
            <NextAuthProvider>
              <GlobalProvider>
                <PreviousPageValidator>{children}</PreviousPageValidator>
              </GlobalProvider>
            </NextAuthProvider>
          )}
        </ThemeProvider>
      </body>
    </html>
  );
}
