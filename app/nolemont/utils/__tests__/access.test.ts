import { getRoutePermission } from '@/app/nolemont/utils/access';
import { hasPermission } from '@/core/auth/permissions';
import { MeResponseDto } from '@/core/api-types';

const userWith = (...permissions: string[]) =>
  ({ role: { permissions } }) as unknown as MeResponseDto;

describe('permissions', () => {
  it('accepts the exact, the group and the global permission', () => {
    const create = 'PERM_ARTICLE_CREATE';
    expect(hasPermission(userWith(create), create)).toBe(true);
    expect(hasPermission(userWith('PERM_ARTICLE_ALL'), create)).toBe(true);
    expect(hasPermission(userWith('PERM_ALL'), create)).toBe(true);
  });

  it('refuses other permissions of the same or another group', () => {
    const user = userWith('PERM_ARTICLE_READ', 'PERM_TRANSFER_ALL');
    expect(hasPermission(user, 'PERM_ARTICLE_CREATE')).toBe(false);
    expect(hasPermission(null, 'PERM_ARTICLE_READ')).toBe(false);
  });

  it.each([
    ['/', null],
    ['/tools', 'PERM_ARTICLE_READ'],
    ['/tools/new', 'PERM_ARTICLE_CREATE'],
    ['/tools/NM-1', 'PERM_ARTICLE_READ'],
    ['/tools/NM-1/edit', 'PERM_ARTICLE_UPDATE'],
    ['/delivery-notes/1', 'PERM_TRANSFER_READ'],
    ['/users', 'PERM_USER_READ'],
  ])('page %s needs %s', (path, permission) => {
    expect(getRoutePermission(path)).toBe(permission);
  });
});
