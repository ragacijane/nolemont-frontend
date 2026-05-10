import { axiosInstance } from '@/app/backend.instance';
import {
  CreatePassportRequestDto,
  PassportFilterRequestDto,
  SuccessResponseDto,
  UpdatePassportRequestDto,
} from '../api-types';
import {
  PassportFilterResponseDto,
  PassportResponseDto,
  PassportTableFilter,
} from '../models/passportModel';

export const filterPassports = async (filter: PassportTableFilter) => {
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
    } as PassportFilterRequestDto;

    const res = await axiosInstance.post<PassportFilterResponseDto>(
      `${process.env.NEXT_PUBLIC_API_URL}/passports/filter`,
      requestFilter,
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );

    return res.data;
  } catch (error) {
    return null;
  }
};

export const getPassport = async (id: string) => {
  try {
    const res = await axiosInstance.get<PassportResponseDto>(
      `${process.env.NEXT_PUBLIC_API_URL}/passports/${id}`,
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
    return res.data;
  } catch (error) {
    return null;
  }
};

export const createNewPassport = async (
  values: CreatePassportRequestDto
) => {
  try {
    const res = await axiosInstance.post<SuccessResponseDto>(
      `${process.env.NEXT_PUBLIC_API_URL}/passports`,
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

export const updatePassport = async (
  passportId: string,
  values: UpdatePassportRequestDto
) => {
  try {
    const res = await axiosInstance.patch<SuccessResponseDto>(
      `${process.env.NEXT_PUBLIC_API_URL}/passports/${passportId}`,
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

export const deletePassport = async (passportId: string) => {
  try {
    const res = await axiosInstance.delete<SuccessResponseDto>(
      `${process.env.NEXT_PUBLIC_API_URL}/passports/${passportId}`,
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
    return res.data;
  } catch (error) {
    throw error;
  }
};
