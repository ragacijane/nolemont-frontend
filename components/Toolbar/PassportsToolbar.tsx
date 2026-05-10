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
import { filterProducts } from '@/core/api/productsApi';
import { ActorListItemResponseDto, ProductResponseDto } from '@/core/api-types';
import {
  PassportStatus,
  PassportTableFilter,
} from '@/core/models/passportModel';
import Bugsnag from '../../bugsnag';
import { NotifiableError } from '@bugsnag/js';

interface PassportToolbarFormValues {
  productId?: string;
  actorId?: string;
  status?: PassportStatus | '';
}

interface PassportsToolbarProps {
  setFilter: (filter: PassportTableFilter) => void;
  filter: PassportTableFilter;
  skip: number;
  take: number;
}

const PASSPORT_STATUS_OPTIONS: PassportStatus[] = [
  'DRAFT',
  'ACTIVE',
  'SUSPENDED',
  'REVOKED',
  'EXPIRED',
];

const formatEnumLabel = (value: string) =>
  value
    .toLowerCase()
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

export default function PassportsToolbar({
  setFilter,
  filter,
  skip,
  take,
}: PassportsToolbarProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const { canFilterByActor } = useCapabilities();
  const [isFilterBoxOpen, setIsFilterBoxOpen] = useState(false);
  const [actors, setActors] = useState<ActorListItemResponseDto[]>([]);
  const [products, setProducts] = useState<ProductResponseDto[]>([]);

  const methods = useForm<PassportToolbarFormValues>({
    mode: 'onChange',
    defaultValues: {
      productId: '',
      actorId: '',
      status: '',
    },
  });

  const { control, getValues, reset } = methods;

  useEffect(() => {
    const loadOptions = async () => {
      try {
        const [actorsData, productsData] = await Promise.all([
          canFilterByActor ? getActors() : Promise.resolve([]),
          filterProducts({
            skip: 0,
            take: 100,
            orderBy: { name: 'asc' },
          }),
        ]);

        setActors(actorsData ?? []);
        setProducts(productsData?.data ?? []);
      } catch (error) {
        console.error('Error fetching passport filter options:', error);
        Bugsnag.notify(error as NotifiableError);
      }
    };

    void loadOptions();
  }, [canFilterByActor]);

  useEffect(() => {
    reset({
      productId: filter.general?.productId ?? '',
      actorId: canFilterByActor ? (filter.general?.actorId ?? '') : '',
      status: filter.general?.status ?? '',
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
          productId: values.productId || undefined,
          actorId: canFilterByActor ? values.actorId || undefined : undefined,
          status: values.status || undefined,
        },
      });
      setIsFilterBoxOpen(false);
    } catch (error) {
      console.error('Error filtering passports data:', error);
      Bugsnag.notify(error as NotifiableError);
    }
  };

  const handleResetFilter = () => {
    reset({
      productId: '',
      actorId: '',
      status: '',
    });

    setFilter({
      skip,
      take,
      search: filter.search,
      orderBy: filter.orderBy,
      general: {
        productId: undefined,
        actorId: undefined,
        status: undefined,
      },
    });
  };

  const productOptions = useMemo(
    () => [
      { label: t('general.all'), value: '' },
      ...products.map(product => ({
        label: product.name,
        value: product.id,
      })),
    ],
    [products, t]
  );

  const actorOptions = useMemo(
    () => [
      { label: t('general.all'), value: '' },
      ...actors.map(actor => ({
        label: actor.name,
        value: actor.id,
      })),
    ],
    [actors, t]
  );

  const statusOptions = useMemo(
    () => [
      { label: t('general.all'), value: '' },
      ...PASSPORT_STATUS_OPTIONS.map(status => ({
        label: formatEnumLabel(status),
        value: status,
      })),
    ],
    [t]
  );
  const hasFilterFields = true;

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
          <Can capability="canCreatePassport">
            <Button
              variant="contained"
              sx={{ marginRight: '0.8rem' }}
              onClick={() => router.push('/passports/create')}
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
                {t('passports.filter_passports')}
              </Typography>
              <div className="my-4 border-b-2 border-gray"></div>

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
                {t('products.product')}
              </Typography>
              <ControllerSelect
                name="productId"
                control={control}
                options={productOptions}
                defaultValue=""
              />

              {canFilterByActor && (
                <>
                  <Typography
                    sx={{
                      marginBottom: '0.4rem',
                      marginTop: '1rem',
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

              <Typography
                sx={{
                  marginBottom: '0.4rem',
                  marginTop: '1rem',
                  color: '#7a7a7a',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05rem',
                  fontSize: 12,
                  fontWeight: 500,
                }}
              >
                {t('general.status')}
              </Typography>
              <ControllerSelect
                name="status"
                control={control}
                options={statusOptions}
                defaultValue=""
              />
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
