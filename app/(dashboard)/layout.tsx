'use client';
import { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import theme from '@/public/ThemeSettings';
import Loader from '@/components/common/Loader';
import PageAccess from '@/app/nolemont/components/PageAccess';
import Header from '@/components/Header';
import { ThemeProvider } from '@mui/material/styles';
import '@/i18n';
import { Toaster } from 'react-hot-toast';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    setTimeout(() => setLoading(false), 1000);
  }, []);

  return (
    <ThemeProvider theme={theme}>
      <div className="dark:bg-boxdark-2 dark:text-bodydark">
        {loading ? (
          <Loader />
        ) : (
          <div className="flex h-screen overflow-hidden print:block print:h-auto print:overflow-visible">
            <Toaster position="top-center" reverseOrder={false} />
            {/* <!-- ===== Sidebar Start ===== --> */}
            <div className="print:hidden">
              <Sidebar
                sidebarOpen={sidebarOpen}
                setSidebarOpen={setSidebarOpen}
              />
            </div>
            {/* <!-- ===== Sidebar End ===== --> */}

            {/* <!-- ===== Content Area Start ===== --> */}
            <div className="relative flex flex-1 flex-col overflow-y-auto overflow-x-hidden print:block print:overflow-visible">
              {/* <!-- ===== Header Start ===== --> */}
              <div className="contents print:hidden">
                <Header
                  sidebarOpen={sidebarOpen}
                  setSidebarOpen={setSidebarOpen}
                />
              </div>
              {/* <!-- ===== Header End ===== --> */}

              {/* <!-- ===== Main Content Start ===== --> */}
              <main>
                <div className="mx-auto max-w-(--breakpoint-2xl) p-4 md:p-6">
                  <section>
                    <PageAccess>{children}</PageAccess>
                  </section>
                </div>
              </main>
              {/* <!-- ===== Main Content End ===== --> */}
            </div>
            {/* <!-- ===== Content Area End ===== --> */}
          </div>
        )}
      </div>
    </ThemeProvider>
  );
}
