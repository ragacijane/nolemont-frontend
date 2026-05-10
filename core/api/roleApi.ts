import { axiosInstance } from '@/app/backend.instance';
import { Filter } from '../models/filterModel';
import {
  CreateRoleRequestDto,
  RoleListItemResponseDto,
  RoleResponseDto,
  RoleFilterResponseDto,
  RoleListResponseDto,
  UpdateRoleRequestDto,
} from '../api-types';

export const getRoles = async () => {
  try {
    const res = await axiosInstance.get<RoleListResponseDto>(
      `${process.env.NEXT_PUBLIC_API_URL}/roles`,
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
    return res.data.roles;
  } catch (error) {
    return null;
  }
};

export const getRolesFilter = async (filter: Filter) => {
  try {
    const res = await axiosInstance.post<RoleFilterResponseDto>(
      `${process.env.NEXT_PUBLIC_API_URL}/roles/filter`,
      filter,
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
    return res.data;
  } catch (error) {
    return null;
  }
};

export const getRole = async (id: string) => {
  try {
    const res = await axiosInstance.get<RoleResponseDto>(
      `${process.env.NEXT_PUBLIC_API_URL}/roles/${id}`,
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
    return res.data;
  } catch (error) {
    return null;
  }
};

export const createNewRole = async (values: CreateRoleRequestDto) => {
  try {
    const res = await axiosInstance.post<RoleResponseDto>(
      `${process.env.NEXT_PUBLIC_API_URL}/roles`,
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

export const updateRole = async (
  id: string,
  values: UpdateRoleRequestDto
) => {
  try {
    const res = await axiosInstance.patch<RoleResponseDto>(
      `${process.env.NEXT_PUBLIC_API_URL}/roles/${id}`,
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

export const deleteRole = async (id: string) => {
  try {
    const res = await axiosInstance.delete<RoleResponseDto>(
      `${process.env.NEXT_PUBLIC_API_URL}/roles/${id}`,
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
    return res.data;
  } catch (error) {
    throw error;
  }
};
