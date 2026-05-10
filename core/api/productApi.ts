import { axiosInstance } from '@/app/backend.instance';
import {
  CreateProductRequestDto,
  ProductFilterRequestDto,
  ProductResponseDto,
  ProductFilterResponseDto,
  SuccessResponseDto,
  UpdateProductRequestDto,
} from '../api-types';
import { ProductTableFilter } from '../models/filterModel';

export const filterProducts = async (filter: ProductTableFilter) => {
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
    } as ProductFilterRequestDto;

    const res = await axiosInstance.post<ProductFilterResponseDto>(
      `${process.env.NEXT_PUBLIC_API_URL}/products/filter`,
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

export const getProduct = async (id: string) => {
  try {
    const res = await axiosInstance.get<ProductResponseDto>(
      `${process.env.NEXT_PUBLIC_API_URL}/products/${id}`,
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
    return res.data;
  } catch (error) {
    return null;
  }
};

export const createNewProduct = async (values: CreateProductRequestDto) => {
  try {
    const res = await axiosInstance.post<SuccessResponseDto>(
      `${process.env.NEXT_PUBLIC_API_URL}/products`,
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

export const updateProduct = async (
  productId: string,
  values: UpdateProductRequestDto
) => {
  try {
    const res = await axiosInstance.patch<SuccessResponseDto>(
      `${process.env.NEXT_PUBLIC_API_URL}/products/${productId}`,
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

export const deleteProduct = async (productId: string) => {
  try {
    const res = await axiosInstance.delete<SuccessResponseDto>(
      `${process.env.NEXT_PUBLIC_API_URL}/products/${productId}`,
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
    return res.data;
  } catch (error) {
    throw error;
  }
};
