import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { useForm, FormProvider } from 'react-hook-form';
import { getRoles } from '@/core/api/roleApi';
import { getActors } from '@/core/api/actorApi';
import ControllerSelect from '../FormFields/ControllerSelect';
import ControllerTextField from '@/components/FormFields/ControllerTextField';
import { Typography, Button, Chip } from '@mui/material';
import toast from 'react-hot-toast';
import {
  assignUserRole,
  createNewUser,
  deleteUser,
  updateUser,
  verifyUser,
} from '@/core/api/userApi';
import { AxiosError } from 'axios';
import { NotifiableError } from '@bugsnag/js';
import Bugsnag from '../../bugsnag';
import { ErrorResponse, extractErrorMessages } from '@/core/models/errorModel';
import ConfirmationDialog from '@/components/Dialog/ConfirmationDialog';
import Can from '@/components/auth/Can';
import { useCapabilities } from '@/components/auth/useCapabilities';
import { useCurrentUser } from '@/components/auth/CurrentUserProvider';
import {
  AssignUserRoleRequestDto,
  CreateUserRequestDto,
  ActorListItemResponseDto,
  MeResponseDto,
  RoleListItemResponseDto,
  UpdateUserRequestDto,
  UserResponseDto,
} from '@/core/api-types';

type UserFormUser = UserResponseDto | MeResponseDto;

interface UserFormsProps {
  user?: UserFormUser | null;
  setUser?: (user: UserResponseDto | null) => void;
}

type CreateUserFormValues = CreateUserRequestDto;
type UserFormValues = CreateUserFormValues & {
  roleId?: AssignUserRoleRequestDto['roleId'];
};

const formatEnumLabel = (value?: string | null) => {
  if (!value) {
    return '';
  }

  return value
    .toLowerCase()
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

const getStatusChipStyles = (status?: UserResponseDto['status']) => {
  switch (status) {
    case 'ACTIVE':
      return {
        backgroundColor: '#DCFCE7',
        color: '#166534',
      };
    case 'PENDING':
      return {
        backgroundColor: '#FEF3C7',
        color: '#92400E',
      };
    case 'DEACTIVATED':
      return {
        backgroundColor: '#FEE2E2',
        color: '#991B1B',
      };
    default:
      return {
        backgroundColor: '#E5E7EB',
        color: '#374151',
      };
  }
};

const getUserActorId = (user?: UserFormUser | null) =>
  'actorId' in (user ?? {})
    ? (user as UserResponseDto).actorId
    : user?.actor?.id;

const getUserRoleId = (user?: UserFormUser | null) =>
  'roleId' in (user ?? {}) ? (user as UserResponseDto).roleId : user?.role?.id;

const UserForm = ({ user, setUser }: UserFormsProps) => {
  const { t } = useTranslation();
  const router = useRouter();
  const pathname = usePathname() || '';
  const isCreateMode = pathname.includes('/create');
  const capabilities = useCapabilities();
  const { currentUser } = useCurrentUser();
  const canMutateUser = isCreateMode
    ? capabilities.canCreateUser
    : capabilities.canUpdateUser(user);
  const canVerifyCurrentUser = capabilities.canVerifyUser(user);
  const canDeleteCurrentUser = capabilities.canDeleteUser(user);
  const shouldAssignOwnActorOnCreate =
    isCreateMode &&
    ['ACTOR_ADMIN', 'ACTOR_MANAGER'].includes(capabilities.roleName);
  const shouldShowActorField = isCreateMode
    ? !shouldAssignOwnActorOnCreate
    : capabilities.canChangeUserActor;
  const shouldShowRolesAndPermissionsSection =
    shouldShowActorField || !isCreateMode;
  const [roles, setRoles] = useState<RoleListItemResponseDto[]>([]);
  const [actors, setActors] = useState<ActorListItemResponseDto[]>([]);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const assignableRoles = roles.filter(role =>
    capabilities.canAssignUserRole(role)
  );
  const canAssignCurrentUserRole =
    !user?.role || capabilities.canAssignUserRole(user.role);

  const methods = useForm<UserFormValues>({
    mode: 'onChange',
    defaultValues: {},
  });

  const { control, getValues } = methods;

  const fetchData = async () => {
    try {
      const actorsData = shouldShowActorField ? await getActors() : null;

      if (!isCreateMode) {
        const rolesData = await getRoles();

        if (rolesData) {
          setRoles(rolesData);
        }
      }

      if (actorsData) {
        setActors(actorsData);
      }
    } catch (error) {
      console.error('Error fetching roles data:', error);
      Bugsnag.notify(error as NotifiableError);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateNewUser = async () => {
    const values = getValues();
    const currentUserActorId = currentUser?.actor?.id;

    if (shouldAssignOwnActorOnCreate && !currentUserActorId) {
      toast.error(t('general.unexpected_error'));
      Bugsnag.notify('Missing current user actor id for user creation.');
      return;
    }

    const payload: CreateUserRequestDto = {
      ...values,
      actorId: shouldAssignOwnActorOnCreate
        ? (currentUserActorId ?? '')
        : values.actorId,
    };

    try {
      const newUser = await createNewUser(payload);
      if (newUser) {
        router.push('/users');
        toast.success(t('users.user_create_success'));
      } else {
        toast.error(t('users.user_create_failed'));
        console.error('Failed to create new user');
        Bugsnag.notify('Failed to create new user');
      }
    } catch (error) {
      const errorObj = error as AxiosError<ErrorResponse>;
      const messages = extractErrorMessages(errorObj.response?.data);

      if (errorObj.message.includes('412')) {
        toast.error(t('users.email_exists'));
        console.error('User with this email already exists.');
        Bugsnag.notify('User with this email already exists.');
      } else if (messages.length > 0) {
        messages.forEach(message => {
          toast.error(message);
          console.error(message);
          Bugsnag.notify(message);
        });
      }
    }
  };

  const handleUpdateUser = async () => {
    if (!user?.id) {
      return;
    }

    const values = getValues();
    const updatePayload: UpdateUserRequestDto & { actorId?: string } = {
      email: values.email,
      password: values.password || undefined,
      firstName: values.firstName,
      lastName: values.lastName,
      actorId:
        capabilities.canChangeUserActor &&
        values.actorId !== getUserActorId(user)
          ? values.actorId
          : undefined,
    };
    const nextRoleId = values.roleId;
    const currentRoleId = getUserRoleId(user);
    const nextRole = roles.find(role => role.id === nextRoleId);
    const hasRoleChanged =
      !!nextRoleId &&
      nextRoleId !== currentRoleId &&
      !!nextRole &&
      capabilities.canAssignUserRole(nextRole);

    try {
      const updatedUser = await updateUser(user.id, updatePayload);

      if (hasRoleChanged) {
        await assignUserRole(user.id, { roleId: nextRoleId });
        if (setUser && 'roleId' in user) {
          setUser({
            ...user,
            roleId: nextRoleId,
            role: nextRole
              ? {
                  id: nextRole.id,
                  name: nextRole.name,
                }
              : user.role,
          });
        }
      }

      if (updatedUser) {
        router.refresh();
        toast.success(t('users.user_update_success'));
        return updatedUser;
      } else {
        toast.error(t('users.user_update_failed'));
        console.error('Failed to update user');
        Bugsnag.notify('Failed to update user');
      }
    } catch (error) {
      const errorObj = error as AxiosError<ErrorResponse>;
      const messages = extractErrorMessages(errorObj.response?.data);

      if (errorObj.message.includes('500')) {
        toast.error(t('general.unexpected_error'));
      } else if (messages.length > 0) {
        messages.forEach(message => {
          toast.error(message);
          Bugsnag.notify(message);
        });
      }

      Bugsnag.notify(errorObj);
    }
  };

  const handleVerifyUser = async () => {
    if (!user?.id) {
      return;
    }

    try {
      const verifiedUser = await verifyUser(user.id);

      if (verifiedUser) {
        if (setUser && 'roleId' in user) {
          setUser({
            ...user,
            status: 'ACTIVE',
          });
        }
        router.refresh();
        toast.success(t('users.user_verify_success'));
      } else {
        toast.error(t('users.user_verify_failed'));
        Bugsnag.notify('Failed to verify user');
      }
    } catch (error) {
      const errorObj = error as Error;

      if (errorObj.message.includes('500')) {
        toast.error(t('general.unexpected_error'));
      } else {
        toast.error(t('users.user_verify_failed'));
      }

      Bugsnag.notify(errorObj);
    }
  };

  const handleDeleteUser = async () => {
    if (!user?.id) {
      return;
    }

    try {
      await deleteUser(user.id);
      setOpenDeleteDialog(false);
      toast.success(t('users.user_delete_success'));
      router.push('/users');
    } catch (error) {
      const errorObj = error as Error;

      if (errorObj.message.includes('500')) {
        toast.error(t('general.unexpected_error'));
      }

      Bugsnag.notify(errorObj);
    }
  };

  return (
    <div className="w-1/2">
      <FormProvider {...methods}>
        <div className="w-full flex mt-8">
          <div className="pr-8 w-2/6">
            <Typography style={{ fontWeight: 'bold' }}>
              {t('general.basic_info')}
            </Typography>
          </div>

          <div className="w-4/6">
            <div className="mb-4">
              <Typography>{t('users.first_name')}</Typography>
              <ControllerTextField
                name="firstName"
                control={control}
                defaultValue={user?.firstName ?? ''}
              />
            </div>
            <div className="mb-4">
              <Typography>{t('users.last_name')}</Typography>
              <ControllerTextField
                name="lastName"
                control={control}
                defaultValue={user?.lastName ?? ''}
              />
            </div>
            <div className="mb-4">
              <Typography>{t('profile.email')}</Typography>
              <ControllerTextField
                name="email"
                type="email"
                control={control}
                defaultValue={user?.email ?? ''}
              />
            </div>
            {isCreateMode && (
              <div className="mb-4">
                <Typography>{t('users.password')}</Typography>
                <ControllerTextField
                  name="password"
                  control={control}
                  type="password"
                  defaultValue=""
                />
              </div>
            )}
          </div>
        </div>

        {shouldShowRolesAndPermissionsSection && (
          <div className="w-full flex mt-16">
            <div className="pr-8 w-2/6">
              <Typography style={{ fontWeight: 'bold' }}>
                {t('profile.roles_and_perm')}
              </Typography>
            </div>

            <div className="w-4/6">
              {shouldShowActorField && (
                <div className="mb-4">
                  <Typography>{t('users.actor')}</Typography>
                  <ControllerSelect
                    control={control}
                    name="actorId"
                    defaultValue={getUserActorId(user) ?? ''}
                    options={actors.map(actor => ({
                      label: actor.name,
                      value: actor.id,
                    }))}
                  />
                </div>
              )}
              {!isCreateMode && canAssignCurrentUserRole && (
                <Can allowed={canMutateUser}>
                  <div className="mb-4">
                    <Typography>{t('profile.role')}</Typography>
                    <ControllerSelect
                      control={control}
                      name="roleId"
                      defaultValue={getUserRoleId(user) ?? ''}
                      options={assignableRoles.map(role => ({
                        label: role.name,
                        value: role.id,
                      }))}
                    />
                  </div>
                </Can>
              )}
            </div>
          </div>
        )}

        {!isCreateMode && (
          <div className="w-full flex mt-16">
            <div className="pr-8 w-2/6">
              <Typography style={{ fontWeight: 'bold' }}>Status</Typography>
            </div>

            <div className="w-4/6 flex items-center justify-between gap-4">
              <Chip
                label={formatEnumLabel(user?.status)}
                size="small"
                sx={{
                  ...getStatusChipStyles(user?.status),
                  fontWeight: 600,
                  borderRadius: '999px',
                }}
              />

              <div className="ml-auto">
                {user?.status === 'PENDING' && (
                  <Can allowed={canVerifyCurrentUser}>
                    <Button variant="contained" onClick={handleVerifyUser}>
                      {t('users.activate_user')}
                    </Button>
                  </Can>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="mt-16 pt-8 border-t-2 border-gray-300 flex justify-between">
          <div>
            {!isCreateMode && (
              <Can allowed={canDeleteCurrentUser}>
                <Button
                  color="error"
                  onClick={() => setOpenDeleteDialog(true)}
                  sx={{ fontWeight: 600 }}
                >
                  {t('users.delete_user')}
                </Button>
              </Can>
            )}
          </div>
          <Can allowed={canMutateUser}>
            <Button
              variant="contained"
              onClick={() => {
                if (pathname.includes('/create')) {
                  handleCreateNewUser();
                } else {
                  handleUpdateUser();
                }
              }}
            >
              {t('general.save')}
            </Button>
          </Can>
        </div>

        <ConfirmationDialog
          open={openDeleteDialog}
          title="Are you sure?"
          description={t('users.delete_user_content')}
          confirmLabel={t('general.submit')}
          cancelLabel={t('general.cancel')}
          confirmColor="error"
          onClose={() => setOpenDeleteDialog(false)}
          onConfirm={handleDeleteUser}
        />
      </FormProvider>
    </div>
  );
};

export default UserForm;
