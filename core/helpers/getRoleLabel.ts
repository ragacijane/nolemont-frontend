import i18n from '@/i18n';

/** Role names come from the database; only the technical one needs a label. */
export const getRoleLabel = (name: string) =>
  name === 'SUPER_ADMIN' ? i18n.t('staff.super_admin') : name;
