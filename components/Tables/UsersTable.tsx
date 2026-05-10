'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { NotifiableError } from '@bugsnag/js';
import { filterUsers } from '@/core/api/userApi';
import { getActors } from '@/core/api/actorApi';
import { getRoles } from '@/core/api/roleApi';
import {
  getSessionStorageCache,
  setSessionStorageCache,
} from '@/core/helpers/sessionStorageCache';
import { handleClick, isSelected } from '@/core/helpers/tableHelpers';
import { UserTableFilter } from '@/core/models/filterModel';
import {
  ActorListItemResponseDto,
  RoleListItemResponseDto,
  UserResponseDto,
} from '@/core/api-types';
import UserToolbar from '@/components/Toolbar/UserToolbar';
import UsersTableHead from '@/components/TableHead/UsersTableHead';
import BaseTable, {
  BaseTableRowRenderContext,
} from '@/components/Tables/BaseTable';
import UsersTableRow from '@/components/TableRows/UsersTableRow';
import Bugsnag from '../../bugsnag';
import { useCapabilities } from '@/components/auth/useCapabilities';

export default function UsersTable() {
  const REFERENCE_CACHE_TTL_MS = 30 * 60 * 1000;
  const ACTORS_CACHE_KEY = 'users-table-actors';
  const ROLES_CACHE_KEY = 'users-table-roles';
  const { canFilterByActor } = useCapabilities();
  useTranslation();

  const [visibleUsers, setVisibleUsers] = useState<UserResponseDto[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [actors, setActors] = useState<ActorListItemResponseDto[]>([]);
  const [roles, setRoles] = useState<RoleListItemResponseDto[]>([]);

  const [selected, setSelected] = useState<readonly string[]>([]);

  const [filter, setFilter] = useState<UserTableFilter>({
    skip: 0,
    take: 10,
    orderBy: {
      id: 'asc',
    },
  });

  const fetchData = useCallback(async (currentFilter: UserTableFilter) => {
    try {
      const response = await filterUsers(currentFilter);
      return response;
    } catch (error) {
      console.error('Error fetching users data:', error);
      Bugsnag.notify(error as NotifiableError);
      return null;
    }
  }, []);

  useEffect(() => {
    const loadReferenceData = async () => {
      try {
        const cachedActors = canFilterByActor
          ? getSessionStorageCache<ActorListItemResponseDto[]>(ACTORS_CACHE_KEY)
          : [];
        const cachedRoles =
          getSessionStorageCache<RoleListItemResponseDto[]>(ROLES_CACHE_KEY);

        if (cachedActors) {
          setActors(cachedActors);
        }

        if (cachedRoles) {
          setRoles(cachedRoles);
        }

        if ((!canFilterByActor || cachedActors) && cachedRoles) {
          return;
        }

        const [actorsData, rolesData] = await Promise.all([
          canFilterByActor
            ? cachedActors
              ? Promise.resolve(cachedActors)
              : getActors()
            : Promise.resolve([]),
          cachedRoles ? Promise.resolve(cachedRoles) : getRoles(),
        ]);

        const nextActors = actorsData ?? [];
        const nextRoles = rolesData ?? [];

        setActors(nextActors);
        setRoles(nextRoles);

        if (canFilterByActor) {
          setSessionStorageCache(
            ACTORS_CACHE_KEY,
            nextActors,
            REFERENCE_CACHE_TTL_MS
          );
        }
        setSessionStorageCache(
          ROLES_CACHE_KEY,
          nextRoles,
          REFERENCE_CACHE_TTL_MS
        );
      } catch (error) {
        console.error('Error fetching user reference data:', error);
        Bugsnag.notify(error as NotifiableError);
      }
    };

    void loadReferenceData();
  }, [canFilterByActor]);

  const roleNameById = useMemo(
    () =>
      roles.reduce<Record<string, string>>((acc, role) => {
        acc[role.id] = role.name;
        return acc;
      }, {}),
    [roles]
  );

  const handleDataLoaded = useCallback(
    (items: UserResponseDto[], count: number) => {
      setVisibleUsers(items);
      setTotalCount(count);
      setSelected(prevSelected =>
        prevSelected.filter(selectedUser =>
          items.some(user => user.id === selectedUser)
        )
      );
    },
    []
  );

  const TableHeadComponent = () => <UsersTableHead />;

  const renderUserRow = ({
    item,
    rowIndex,
    noData,
    isEmptyRow,
  }: BaseTableRowRenderContext<UserResponseDto>) => {
    return (
      <UsersTableRow
        user={item}
        actorName={item ? (item.actor?.name ?? '') : ''}
        roleName={
          item ? (item.role?.name ?? roleNameById[item.roleId] ?? '') : ''
        }
        rowIndex={rowIndex}
        noData={noData}
        isEmptyRow={isEmptyRow}
        isSelected={item ? isSelected(item.id, selected) : false}
        onCheckboxClick={(event, userId) =>
          handleClick(event, userId, selected, setSelected)
        }
      />
    );
  };

  return (
    <>
      <UserToolbar
        setFilter={nextFilter =>
          setFilter(prev => ({
            ...prev,
            ...nextFilter,
            orderBy: nextFilter.orderBy ?? prev.orderBy ?? { id: 'asc' },
          }))
        }
        filter={filter}
        skip={filter.skip ?? 0}
        take={filter.take ?? 10}
        actors={actors}
        roles={roles}
      />

      <BaseTable<UserResponseDto, UserTableFilter>
        TableHeadComponent={TableHeadComponent}
        fetchData={fetchData}
        filter={filter}
        setFilter={setFilter}
        colSpan={6}
        rowCount={filter.take ?? 10}
        renderTableRow={renderUserRow}
        onDataLoaded={handleDataLoaded}
      />
    </>
  );
}
