import { usePathname, useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { useForm, FormProvider } from 'react-hook-form';
import { createNewRole, updateRole } from '@/core/api/roleApi';
import ControllerTextField from '@/components/FormFields/ControllerTextField';
import { Typography, Button } from '@mui/material';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';
import ControllerAutocomplete from '../FormFields/ControllerAutocomplete';
import Bugsnag from '../../bugsnag';
import { PermissionEnum } from '@/core/enums/permissionEnum';
import { ErrorResponse, extractErrorMessages } from '@/core/models/errorModel';
import { ControllerOptionsData } from '@/core/models/controllerDataModel';
import Can from '@/components/auth/Can';
import { actionAccessRules } from '@/core/auth/accessRules';
import {
  CreateRoleRequestDto,
  RoleResponseDto,
  UpdateRoleRequestDto,
} from '@/core/api-types';

interface RoleFormsProps {
  role?: RoleResponseDto | null;
}

interface RoleFormValues {
  name: string;
  permissions: ControllerOptionsData[];
}

const RoleForm = ({ role }: RoleFormsProps) => {
  const { t } = useTranslation();
  const router = useRouter();
  const pathname = usePathname() || '';

  const permissions = Object.values(PermissionEnum);

  const methods = useForm<RoleFormValues>({
    mode: 'onChange',
    defaultValues: {
      name: role?.name ?? '',
      permissions: [],
    },
  });

  const { control, getValues } = methods;

  const convertRolePermissionsToDefaultValue = (
    rolePermissions?: RoleResponseDto['permissions']
  ) => {
    return rolePermissions
      ? rolePermissions.map(permission => ({
          label: permission,
          value: permission,
        }))
      : null;
  };

  const buildRolePayload = (
    values: RoleFormValues
  ): CreateRoleRequestDto | UpdateRoleRequestDto => ({
    name: values.name,
    permissions: (values.permissions ?? []).map(permission =>
      String(permission.value)
    ),
  });

  const handleCreateNewRole = async () => {
    const values = buildRolePayload(getValues()) as CreateRoleRequestDto;

    try {
      const newUser = await createNewRole(values);
      if (newUser) {
        router.push('/roles');
        toast.success(t('roles.role_create_success'));
      } else {
        toast.error(t('roles.role_create_failed'));
        console.error('Failed to create new role');
        Bugsnag.notify('Failed to create new role');
      }
    } catch (error) {
      const errorObj = error as AxiosError<ErrorResponse>;
      const messages = extractErrorMessages(errorObj.response?.data);

      if (errorObj.message.includes('412')) {
        toast.error(t('roles.role_exists'));
        console.error('Role already exists.');
        Bugsnag.notify('Role already exists.');
      }

      if (errorObj.message.includes('500')) {
        toast.error(t('general.unexpected_error'));
        console.error(t('general.unexpected_error'));
        Bugsnag.notify(errorObj);
      }

      if (messages.length > 0) {
        messages.forEach(message => {
          toast.error(message);
          console.error(message);
          Bugsnag.notify(message);
        });
      }
    }
  };

  const handleUpdateRole = async () => {
    const values = buildRolePayload(getValues()) as UpdateRoleRequestDto;
    try {
      const updatedRole = await updateRole(role?.id!, values);
      if (updatedRole) {
        toast.success(t('roles.role_update_success'));
        return updatedRole;
      } else {
        toast.error(t('roles.role_update_failed'));
        console.error('Failed to update role');
        Bugsnag.notify('Failed to update role');
      }
    } catch (error) {
      const errorObj = error as AxiosError<ErrorResponse>;
      const messages = extractErrorMessages(errorObj.response?.data);

      if (errorObj.message.includes('500')) {
        toast.error(t('general.unexpected_error'));
        console.error(t('general.unexpected_error'));
        Bugsnag.notify(errorObj);
      } else if (messages.length > 0) {
        messages.forEach(message => {
          toast.error(message);
          console.error(message);
          Bugsnag.notify(message);
        });
      }
    }
  };

  return (
    <div className="w-1/2">
      <FormProvider {...methods}>
        <div className="w-full flex mt-8 pt-16 border-t-2 border-gray-300">
          <div className="pr-8 w-2/6">
            <Typography style={{ fontWeight: 'bold' }}>
              {t('general.basic_info')}
            </Typography>
          </div>

          <div className="w-4/6">
            <div className="mb-4">
              <Typography>{t('general.name')}</Typography>
              <ControllerTextField
                name="name"
                control={control}
                defaultValue={role?.name ?? ''}
              />
            </div>
          </div>
        </div>

        <div className="w-full flex mt-16 py-16 border-y-2 border-gray-300">
          <div className="pr-8 w-2/6">
            <Typography style={{ fontWeight: 'bold' }}>
              {t('roles.permissions')}
            </Typography>
          </div>

          <div className="w-4/6">
            <div className="mb-4">
              <Typography>{t('roles.permissions')}</Typography>
              <ControllerAutocomplete
                control={control}
                name="permissions"
                defaultValue={convertRolePermissionsToDefaultValue(
                  role?.permissions
                )}
                options={permissions.map(permission => ({
                  label: permission,
                  value: permission,
                }))}
                multiple={true}
              />
            </div>
          </div>
        </div>

        <div className="mt-8 flex justify-end">
          <Can
            permissions={
              pathname.includes('/create')
                ? actionAccessRules.roleCreate
                : actionAccessRules.roleUpdate
            }
          >
            <Button
              variant="contained"
              onClick={() => {
                if (pathname.includes('/create')) {
                  handleCreateNewRole();
                } else {
                  handleUpdateRole();
                }
              }}
            >
              {t('general.save')}
            </Button>
          </Can>
        </div>
      </FormProvider>
    </div>
  );
};

export default RoleForm;
