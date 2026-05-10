import { axiosInstance } from '@/app/backend.instance';
import {
  AssignUserRoleRequestDto,
  CreateUserRequestDto,
  MeResponseDto,
  SuccessResponseDto,
  UpdateUserRequestDto,
  UserFilterRequestDto,
  UserResponseDto,
  UserFilterResponseDto,
} from '../api-types';
import { UserTableFilter } from '../models/filterModel';

export const filterUsers = async (filter: UserTableFilter) => {
  try {
    const trimmedSearch = filter.search?.trim();
    const requestFilter = {
      skip: filter.skip,
      take: filter.take,
      orderBy: filter.orderBy ?? {},
      general: {
        ...filter.general,
        search: trimmedSearch || undefined,
      },
    } as UserFilterRequestDto;

    const res = await axiosInstance.post<UserFilterResponseDto>(
      `${process.env.NEXT_PUBLIC_API_URL}/users/filter`,
      requestFilter,
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
    return res.data
  } catch (error) {
    return null;
  }
};


export const getUser = async (id: string) => {
  try {
    const res = await axiosInstance.get<UserResponseDto>(
      `${process.env.NEXT_PUBLIC_API_URL}/users/${id}`,
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
    return res.data;
  } catch (error) {
    return null;
  }
};

export const getCurrentUser = async () => {
  try {
    const res = await axiosInstance.get<MeResponseDto>(
      `${process.env.NEXT_PUBLIC_API_URL}/auth/me`,
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
    return res.data;
  } catch (error) {
    return null;
  }
};

export const createNewUser = async (values: CreateUserRequestDto) => {
  try {
    const res = await axiosInstance.post<SuccessResponseDto>(
      `${process.env.NEXT_PUBLIC_API_URL}/users`,
      values,
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
    return res.data;
  } catch (error) {
    throw error;
  }
};

export const updateUser = async (
  userId: string,
  values: UpdateUserRequestDto,
) => {
  try {
    const res = await axiosInstance.patch<SuccessResponseDto>(
      `${process.env.NEXT_PUBLIC_API_URL}/users/${userId}`,
      values,
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );

    return res.data;
  } catch (error) {
    throw error;
  }
};

export const assignUserRole = async (
  userId: string,
  values: AssignUserRoleRequestDto
) => {
  try {
    const res = await axiosInstance.patch<SuccessResponseDto>(
      `${process.env.NEXT_PUBLIC_API_URL}/users/${userId}/role`,
      values,
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );

    return res.data;
  } catch (error) {
    throw error;
  }
};

export const deleteUser = async (id: string) => {
  try {
    const res = await axiosInstance.delete<SuccessResponseDto>(
      `${process.env.NEXT_PUBLIC_API_URL}/users/${id}`,
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
    return res.data;
  } catch (error) {
    throw error;
  }
};

export const verifyUser = async (id: string) => {
  try {
    const res = await axiosInstance.patch<SuccessResponseDto>(
      `${process.env.NEXT_PUBLIC_API_URL}/users/${id}/verify`,
      undefined,
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
    return res.data;
  } catch (error) {
    throw error;
  }
};
