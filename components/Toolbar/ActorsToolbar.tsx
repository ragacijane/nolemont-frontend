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
import { getActorTypes } from '@/core/api/actorApi';
import { ActorResponseDto } from '@/core/api-types';
import { ActorTableFilter } from '@/core/models/filterModel';
import Bugsnag from '../../bugsnag';
import { NotifiableError } from '@bugsnag/js';

type ActorType = NonNullable<ActorResponseDto['type']>;

interface ActorToolbarFormValues {
  type?: ActorType | '';
  status?: ActorResponseDto['status'] | '';
}

interface ActorsToolbarProps {
  setFilter: (filter: ActorTableFilter) => void;
  filter: ActorTableFilter;
  skip: number;
  take: number;
}

export default function ActorsToolbar({
  setFilter,
  filter,
  skip,
  take,
}: ActorsToolbarProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const [isFilterBoxOpen, setIsFilterBoxOpen] = useState(false);
  const [actorTypes, setActorTypes] = useState<ActorType[]>([]);

  const methods = useForm<ActorToolbarFormValues>({
    mode: 'onChange',
    defaultValues: {
      type: '',
      status: '',
    },
  });

  const { control, getValues, reset } = methods;

  useEffect(() => {
    const loadActorTypes = async () => {
      try {
        const actorTypesData = await getActorTypes();
        setActorTypes(actorTypesData ?? []);
      } catch (error) {
        console.error('Error fetching actor filter options:', error);
        Bugsnag.notify(error as NotifiableError);
      }
    };

    void loadActorTypes();
  }, []);

  useEffect(() => {
    reset({
      type: filter.general?.type ?? '',
      status: filter.general?.status ?? '',
    });
  }, [filter.general, reset]);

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
          type: values.type || undefined,
          status: values.status || undefined,
        },
      });
      setIsFilterBoxOpen(false);
    } catch (error) {
      console.error('Error filtering actors data:', error);
      Bugsnag.notify(error as NotifiableError);
    }
  };

  const handleResetFilter = () => {
    reset({
      type: '',
      status: '',
    });

    setFilter({
      skip,
      take,
      search: filter.search,
      orderBy: filter.orderBy,
      general: {
        type: undefined,
        status: undefined,
      },
    });
  };

  const actorTypeOptions = useMemo(
    () => [
      { label: 'All', value: '' },
      ...actorTypes.map(type => ({
        label: type
          .toLowerCase()
          .split('_')
          .map(word => word.charAt(0).toUpperCase() + word.slice(1))
          .join(' '),
        value: type,
      })),
    ],
    [actorTypes]
  );

  const statusOptions = useMemo(
    () => [
      { label: 'All', value: '' },
      { label: 'ACTIVE', value: 'ACTIVE' },
      { label: 'INACTIVE', value: 'INACTIVE' },
      { label: 'SUSPENDED', value: 'SUSPENDED' },
    ],
    []
  );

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
          <Can capability="canCreateActor">
            <Button
              variant="contained"
              sx={{ marginRight: '0.8rem' }}
              onClick={() => router.push('/actors/create')}
              startIcon={<AddIcon />}
            >
              {t('general.add_new')}
            </Button>
          </Can>
          <CustomTooltip
            isFilterBoxOpen={isFilterBoxOpen}
            setIsFilterBoxOpen={setIsFilterBoxOpen}
          />
        </div>
      </Toolbar>

      {isFilterBoxOpen && (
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
                {t('actors.filter_actors')}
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
                Type
              </Typography>
              <ControllerSelect
                name="type"
                control={control}
                options={actorTypeOptions}
                defaultValue=""
              />

              <Typography
                sx={{
                  marginTop: '1rem',
                  marginBottom: '0.4rem',
                  color: '#7a7a7a',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05rem',
                  fontSize: 12,
                  fontWeight: 500,
                }}
              >
                Status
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
