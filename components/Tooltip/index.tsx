import React from 'react';
import { Tooltip, IconButton } from '@mui/material';
import FilterListIcon from '@mui/icons-material/FilterList';
import { useTranslation } from 'react-i18next';

interface CustomTooltipProps {
  isFilterBoxOpen: boolean;
  setIsFilterBoxOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

function CustomTooltip({
  isFilterBoxOpen,
  setIsFilterBoxOpen,
}: CustomTooltipProps) {
  const { t } = useTranslation();

  const openFilterBox = () => {
    setIsFilterBoxOpen(!isFilterBoxOpen);
  };

  return (
    <Tooltip title={t('general.filter_list')}>
      <IconButton onClick={openFilterBox}>
        <FilterListIcon />
      </IconButton>
    </Tooltip>
  );
}

export default CustomTooltip;
