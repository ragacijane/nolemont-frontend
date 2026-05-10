import axios, { AxiosError, AxiosRequestConfig } from 'axios';
import { getSession } from 'next-auth/react';
import toast from 'react-hot-toast';
import { ErrorResponseDto } from '../core/api-types';

//TODO - fix this any
const onRequest = async (request: AxiosRequestConfig): Promise<any> => {
  const session = await getSession();

  if (session) {
    request.headers = {
      ...request.headers,
      Authorization: `Bearer ${session.accessToken}`,
    };
  }

  return request;
};

const onRequestError = (error: AxiosError): Promise<AxiosError> => {
  return Promise.reject(error);
};

const onResponseError = (error: AxiosError): Promise<AxiosError> => {
  const pathname =
    typeof window !== 'undefined' ? window.location.pathname : '';
  const isPublicAuthRoute =
    pathname === '/signin' ||
    pathname === '/signup' ||
    pathname.startsWith('/signup/');

  if (typeof window !== 'undefined') {
    if (error.response) {
      const data = error.response.data as ErrorResponseDto;
      if (data && data.message) {
        toast.error(data.message);
      } else if (data && data.errors && data.errors.length > 0) {
        toast.error(data.errors[0]);
      } else {
        toast.error('An unexpected error occurred');
      }
    } else {
      toast.error('Network error or server unavailable');
    }
  }

  if (error.response && error.response.status === 401 && !isPublicAuthRoute) {
    window.location.href = '/signin';
  }
  return Promise.reject(error);
};

export const axiosInstance = axios.create({
  baseURL: `${process.env.NEXT_PUBLIC_API_URL}`,
});

axiosInstance.interceptors.request.use(onRequest, onRequestError);
axiosInstance.interceptors.response.use(response => response, onResponseError);
