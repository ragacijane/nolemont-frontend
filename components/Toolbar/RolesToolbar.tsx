'use client';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import DebouncedSearchField from '@/components/common/DebouncedSearchField';
import { Toolbar } from '@mui/material';
import { Filter } from '@/core/models/filterModel';

interface RolesToolbarProps {
  setFilter: (filter: Filter) => void;
  take: number;
}

function RolesToolbar({ setFilter, take }: RolesToolbarProps) {
  const { t } = useTranslation();
  const handleSearchChange = useCallback(
    (value: string) => {
      setFilter({
        skip: 0,
        take,
        search: value,
      });
    },
    [setFilter, take]
  );

  return (
    <div>
      <Toolbar
        sx={{
          pl: { sm: 0 },
          pr: { xs: 0, sm: 0 },
          justifyContent: 'flex-start',
        }}
        className="w-full gap-4"
      >
        <div className="w-full max-w-sm">
          <DebouncedSearchField
            onDebouncedChange={handleSearchChange}
            placeholder={t('general.search')}
          />
        </div>
      </Toolbar>
    </div>
  );
}

export default RolesToolbar;
