import { GlobalContext } from '@/context';
import { PageFilterSaveEnum } from '@/core/enums/pageFilterSaveEnum';
import { usePathname } from 'next/navigation';
import React, { useEffect } from 'react';

export function PreviousPageValidator({
  children,
}: {
  children: React.ReactNode;
}) {
  const { pageFilter, setPreviousPage, previousPage, setPageFilter } =
    React.useContext(GlobalContext);
  const pathname = usePathname();

  useEffect(() => {
    const match =
      Object.values(PageFilterSaveEnum).find(
        val => val !== '' && pathname.includes(val)
      ) ?? PageFilterSaveEnum.None;

    setPreviousPage(prev => {
      if (match !== prev) {
        setPageFilter(null);
      }
      return match;
    });
  }, [pathname]);

  useEffect(() => {
    if (pageFilter) {
      localStorage.setItem('pageFilter', JSON.stringify(pageFilter));
    } else {
      localStorage.removeItem('pageFilter');
    }
  }, [pageFilter]);

  useEffect(() => {
    if (previousPage) {
      localStorage.setItem('previousPage', previousPage);
    } else {
      localStorage.removeItem('previousPage');
    }
  }, [previousPage]);

  return <>{children}</>;
}
