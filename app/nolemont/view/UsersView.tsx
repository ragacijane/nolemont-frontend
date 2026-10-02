'use client';

import EntityManagementView, {
  EntityColumn,
  EntityField,
  renderStatus,
} from '@/app/nolemont/components/EntityManagementView';
import { nolemontApi } from '@/app/nolemont/api';
import { CreateInput, NolemontUser } from '@/app/nolemont/types';

const initialValue: CreateInput<NolemontUser> = {
  firstName: '',
  lastName: '',
  email: '',
  role: 'Magacioner',
  status: 'Aktivan',
};

const fields: EntityField<NolemontUser>[] = [
  { key: 'firstName', label: 'Ime', required: true },
  { key: 'lastName', label: 'Prezime', required: true },
  { key: 'email', label: 'Email', type: 'email', required: true },
  {
    key: 'role',
    label: 'Uloga',
    type: 'select',
    required: true,
    options: ['Administrator', 'Menadžer', 'Magacioner', 'Pregled'],
  },
  {
    key: 'status',
    label: 'Status',
    type: 'select',
    required: true,
    options: ['Aktivan', 'Neaktivan'],
  },
];

const columns: EntityColumn<NolemontUser>[] = [
  {
    key: 'firstName',
    label: 'Ime i prezime',
    render: user => `${user.firstName} ${user.lastName}`,
  },
  { key: 'email', label: 'Email' },
  { key: 'role', label: 'Uloga' },
  { key: 'status', label: 'Status', render: user => renderStatus(user.status) },
];

export default function UsersView() {
  return (
    <EntityManagementView
      title="Korisnici"
      description="Upravljanje korisnicima koji će imati pristup Nolemont aplikaciji."
      singularLabel="Korisnik"
      emptyMessage="Nema korisnika za prikaz."
      initialValue={initialValue}
      fields={fields}
      columns={columns}
      resource={nolemontApi.users}
      getEntityName={user => `${user.firstName} ${user.lastName}`}
      searchText={user =>
        `${user.firstName} ${user.lastName} ${user.email} ${user.role}`
      }
    />
  );
}
