'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';
import ControllerSelect from '../FormFields/ControllerSelect';
import CustomTooltip from '../Tooltip';
import DebouncedSearchField from '@/components/common/DebouncedSearchField';
import Can from '@/components/auth/Can';
import { useCapabilities } from '@/components/auth/useCapabilities';
import {
  Toolbar,
  Card,
  CardContent,
  Typography,
  CardActions,
  Button,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';

import { NotifiableError } from '@bugsnag/js';
import Bugsnag from '../../bugsnag';
import { UserTableFilter } from '@/core/models/filterModel';
import {
  ActorListItemResponseDto,
  RoleListItemResponseDto,
  UserResponseDto,
} from '@/core/api-types';

interface UserToolbarFormValues {
  roleId?: string;
  actorId?: string;
  status?: UserResponseDto['status'] | '';
}

interface UserToolbarProps {
  setFilter: (filter: UserTableFilter) => void;
  filter: UserTableFilter;
  skip: number;
  take: number;
  actors: ActorListItemResponseDto[];
  roles: RoleListItemResponseDto[];
}

function UserToolbar({
  setFilter,
  filter,
  skip,
  take,
  actors,
  roles,
}: UserToolbarProps) {
  const { t } = useTranslation();
  const [isFilterBoxOpen, setIsFilterBoxOpen] = useState<boolean>(false);
  const router = useRouter();
  const { canFilterByActor } = useCapabilities();

  const methods = useForm<UserToolbarFormValues>({
    mode: 'onChange',
    defaultValues: {
      roleId: '',
      actorId: '',
      status: '',
    },
  });

  const { control, getValues, reset } = methods;

  useEffect(() => {
    reset({
      roleId: filter.general?.roleId ?? '',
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
          roleId: values.roleId || undefined,
          actorId: canFilterByActor ? values.actorId || undefined : undefined,
          status: values.status || undefined,
        },
      });
      setIsFilterBoxOpen(false);
    } catch (error) {
      console.error('Error fetching users data:', error);
      Bugsnag.notify(error as NotifiableError);
    }
  };

  const handleResetFilter = () => {
    reset({
      roleId: '',
      actorId: '',
      status: '',
    });

    const newFilter = {
      skip,
      take,
      search: filter.search,
      orderBy: filter.orderBy,
      general: {
        roleId: undefined,
        actorId: undefined,
        status: undefined,
      },
    };
    setFilter(newFilter);
  };

  const statusOptions = useMemo(
    () => [
      { label: 'All', value: '' },
      { label: 'ACTIVE', value: 'ACTIVE' },
      { label: 'PENDING', value: 'PENDING' },
      { label: 'DEACTIVATED', value: 'DEACTIVATED' },
    ],
    []
  );

  const roleOptions = useMemo(
    () => [
      { label: 'All', value: '' },
      ...roles.map(role => ({
        label: role.name,
        value: role.id,
      })),
    ],
    [roles]
  );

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
  const hasFilterFields = canFilterByActor || roles.length > 0;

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
          <Can capability="canCreateUser">
            <Button
              variant="contained"
              sx={{ marginRight: '0.8rem' }}
              onClick={() => router.push('/users/create')}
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
                {t('users.filter_users')}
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
                {t('profile.role')}
              </Typography>
              <ControllerSelect
                name="roleId"
                control={control}
                options={roleOptions}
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

export default UserToolbar;
