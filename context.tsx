import {
  ReactNode,
  createContext,
  useState,
  Dispatch,
  SetStateAction,
  useEffect,
} from 'react';
import { Filter } from './core/models/filterModel';

interface GlobalContextType {
  pageFilter: Filter | null;
  setPageFilter: Dispatch<SetStateAction<Filter | null>>;
  previousPage: string | null;
  setPreviousPage: Dispatch<SetStateAction<string | null>>;
}

export const GlobalContext = createContext<GlobalContextType>({
  pageFilter: null,
  setPageFilter: () => {},
  previousPage: null,
  setPreviousPage: () => {},
});

interface GlobalProviderProps {
  children: ReactNode;
}

const GlobalProvider: React.FC<GlobalProviderProps> = ({ children }) => {
  const [pageFilter, setPageFilter] = useState<Filter | null>(() => {
    if (typeof window !== 'undefined') {
      const savedFilter = localStorage.getItem('pageFilter');
      return savedFilter ? JSON.parse(savedFilter) : null;
    }
    return null;
  });

  const [previousPage, setPreviousPage] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('previousPage') || null;
    }
    return null;
  });

  const contextValue: GlobalContextType = {
    pageFilter,
    setPageFilter,
    previousPage,
    setPreviousPage,
  };

  return (
    <GlobalContext.Provider value={contextValue}>
      {children}
    </GlobalContext.Provider>
  );
};

export default GlobalProvider;
