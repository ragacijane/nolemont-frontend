'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';
import {
  Button,
  Card,
  CardActions,
  CardContent,
  Toolbar,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import ControllerSelect from '../FormFields/ControllerSelect';
import CustomTooltip from '../Tooltip';
import DebouncedSearchField from '@/components/common/DebouncedSearchField';
import Can from '@/components/auth/Can';
import { useCapabilities } from '@/components/auth/useCapabilities';
import { getActors } from '@/core/api/actorsApi';
import { ActorListItemResponseDto } from '@/core/api-types';
import { ProductTableFilter } from '@/core/models/filterModel';
import Bugsnag from '../../bugsnag';
import { NotifiableError } from '@bugsnag/js';

interface ProductToolbarFormValues {
  actorId?: string;
}

interface ProductsToolbarProps {
  setFilter: (filter: ProductTableFilter) => void;
  filter: ProductTableFilter;
  skip: number;
  take: number;
}

export default function ProductsToolbar({
  setFilter,
  filter,
  skip,
  take,
}: ProductsToolbarProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const { canFilterByActor } = useCapabilities();
  const [isFilterBoxOpen, setIsFilterBoxOpen] = useState(false);
  const [actors, setActors] = useState<ActorListItemResponseDto[]>([]);

  const methods = useForm<ProductToolbarFormValues>({
    mode: 'onChange',
    defaultValues: {
      actorId: '',
    },
  });

  const { control, getValues, reset } = methods;

  useEffect(() => {
    const loadActors = async () => {
      if (!canFilterByActor) {
        setActors([]);
        return;
      }

      try {
        const actorsData = await getActors();
        setActors(actorsData ?? []);
      } catch (error) {
        console.error('Error fetching product filter options:', error);
        Bugsnag.notify(error as NotifiableError);
      }
    };

    void loadActors();
  }, [canFilterByActor]);

  useEffect(() => {
    reset({
      actorId: canFilterByActor ? (filter.general?.actorId ?? '') : '',
    });
  }, [canFilterByActor, filter.general, reset]);

  const handleSearchChange = useCallback(
    (value: string) => {
      setFilter({
        ...filter,
        skip: 0,
        take,
        search: value,
      });
    },
    [filter, setFilter, take]
  );

  const handleFilterClick = async () => {
    try {
      const values = getValues();

      setFilter({
        skip,
        take,
        search: filter.search ?? '',
        orderBy: filter.orderBy,
        general: {
          actorId: canFilterByActor ? values.actorId || undefined : undefined,
        },
      });
      setIsFilterBoxOpen(false);
    } catch (error) {
      console.error('Error filtering products data:', error);
      Bugsnag.notify(error as NotifiableError);
    }
  };

  const handleResetFilter = () => {
    reset({
      actorId: '',
    });

    setFilter({
      skip,
      take,
      search: filter.search,
      orderBy: filter.orderBy,
      general: {
        actorId: undefined,
      },
    });
  };

  const actorOptions = useMemo(
    () => [
      { label: 'All', value: '' },
      ...actors.map(actor => ({
        label: actor.name,
        value: actor.id,
      })),
    ],
    [actors]
  );
  const hasFilterFields = canFilterByActor;

  return (
    <div>
      <Toolbar
        sx={{
          pl: { sm: 0 },
          pr: { xs: 0, sm: 0 },
          justifyContent: 'space-between',
        }}
        className="w-full gap-4"
      >
        <div className="w-full max-w-sm">
          <DebouncedSearchField
            onDebouncedChange={handleSearchChange}
            placeholder={t('general.search')}
          />
        </div>
        <div className="flex items-center">
          <Can capability="canCreateProduct">
            <Button
              variant="contained"
              sx={{ marginRight: '0.8rem' }}
              onClick={() => router.push('/products/create')}
              startIcon={<AddIcon />}
            >
              {t('general.add_new')}
            </Button>
          </Can>
          {hasFilterFields && (
            <CustomTooltip
              isFilterBoxOpen={isFilterBoxOpen}
              setIsFilterBoxOpen={setIsFilterBoxOpen}
            />
          )}
        </div>
      </Toolbar>

      {hasFilterFields && isFilterBoxOpen && (
        <div className="flex justify-end">
          <Card
            style={{
              position: 'absolute',
              backgroundColor: 'white',
              boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.2)',
              padding: '8px',
              zIndex: 1000,
              minWidth: '360px',
            }}
          >
            <CardContent>
              <Typography sx={{ fontWeight: 'bold' }}>
                {t('products.filter_products')}
              </Typography>
              <div className="my-4 border-b-2 border-gray"></div>

              {canFilterByActor && (
                <>
                  <Typography
                    sx={{
                      marginBottom: '0.4rem',
                      color: '#7a7a7a',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05rem',
                      fontSize: 12,
                      fontWeight: 500,
                    }}
                  >
                    {t('users.actor')}
                  </Typography>
                  <ControllerSelect
                    name="actorId"
                    control={control}
                    options={actorOptions}
                    defaultValue=""
                  />
                </>
              )}

              <div className="my-4 border-b-2 border-gray"></div>
              <CardActions
                sx={{ padding: 0, marginTop: '0.8rem' }}
                className="w-full"
              >
                <div className="w-1/2">
                  <Button
                    onClick={handleResetFilter}
                    variant="outlined"
                    color="primary"
                    sx={{ backgroundColor: '#fff' }}
                  >
                    {t('general.reset_filter')}
                  </Button>
                </div>
                <div className="w-1/2 flex justify-end">
                  <Button
                    onClick={handleFilterClick}
                    variant="contained"
                    color="primary"
                  >
                    {t('general.apply')}
                  </Button>
                </div>
              </CardActions>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
