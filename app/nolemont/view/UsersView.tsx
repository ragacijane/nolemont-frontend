'use client';

import { describeLoadError } from '@/app/nolemont/utils/loadError';
import { useTranslation } from 'react-i18next';
import { useEffect, useMemo, useState } from 'react';
import { Alert } from '@mui/material';
import EntityManagementView, {
  EntityColumn,
  EntityField,
  renderStatus,
} from '@/app/nolemont/components/EntityManagementView';
import { nolemontApi } from '@/app/nolemont/api';
import { CreateInput, NolemontRole, NolemontUser } from '@/app/nolemont/types';

const initialValue: CreateInput<NolemontUser> = {
  firstName: '',
  lastName: '',
  email: '',
  roleId: '',
  roleName: '',
  status: 'ACTIVE',
  password: '',
};

export default function UsersView() {
  const { t } = useTranslation();
  const columns: EntityColumn<NolemontUser>[] = [
    {
      key: 'firstName',
      label: t('delivery_notes.document.full_name'),
      render: user => `${user.firstName} ${user.lastName}`,
    },
    { key: 'email', label: t('staff.email') },
    { key: 'roleName', label: t('staff.role') },
    {
      key: 'status',
      label: t('common.status'),
      render: user => renderStatus(user.status),
    },
  ];
  const [roles, setRoles] = useState<NolemontRole[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    nolemontApi.roles
      .list()
      .then(setRoles)
      .catch(loadError =>
        setError(describeLoadError(t('staff.roles_unavailable'), loadError))
      );
  }, [t]);

  const fields = useMemo<EntityField<NolemontUser>[]>(
    () => [
      { key: 'firstName', label: t('staff.first_name'), required: true },
      { key: 'lastName', label: t('staff.last_name'), required: true },
      { key: 'email', label: t('staff.email'), type: 'email', required: true },
      {
        key: 'roleId',
        label: t('staff.role'),
        type: 'select',
        required: true,
        options: roles.map(role => ({ value: role.id, label: role.name })),
      },
      {
        key: 'status',
        label: t('common.status'),
        type: 'select',
        required: true,
        options: [
          { value: 'ACTIVE', label: t('common.active') },
          { value: 'INACTIVE', label: t('common.inactive') },
        ],
      },
      {
        key: 'password',
        label: t('staff.password'),
        type: 'password',
        requiredOnCreate: true,
        helperText: t('staff.password_hint'),
      },
    ],
    [roles, t]
  );

  return (
    <>
      {error && <Alert severity="error">{error}</Alert>}
      <EntityManagementView
        title={t('staff.title')}
        description={t('staff.description')}
        singularLabel={t('staff.singular')}
        emptyMessage={t('staff.empty')}
        initialValue={initialValue}
        fields={fields}
        columns={columns}
        resource={nolemontApi.users}
        permissionGroup="PERM_USER"
        getEntityName={user => `${user.firstName} ${user.lastName}`}
        searchText={user =>
          `${user.firstName} ${user.lastName} ${user.email} ${user.roleName}`
        }
      />
    </>
  );
}
