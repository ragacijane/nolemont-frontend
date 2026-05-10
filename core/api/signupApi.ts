import { axiosInstance } from '@/app/backend.instance';
import {
  CreateActorRequestDto,
  CreateUserRequestDto,
  SuccessResponseDto,
} from '@/core/api-types';

export const signupUser = async (values: CreateUserRequestDto) => {
  try {
    const res = await axiosInstance.post<SuccessResponseDto>(
      `${process.env.NEXT_PUBLIC_API_URL}/signup/user`,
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

export const signupActor = async (values: CreateActorRequestDto) => {
  try {
    const res = await axiosInstance.post<SuccessResponseDto>(
      `${process.env.NEXT_PUBLIC_API_URL}/signup/actor`,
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
