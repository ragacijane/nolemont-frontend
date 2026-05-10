import {
  CreatePassportRequestDto,
  PassportFilterRequestDto,
  PassportFilterResponseDto as ApiPassportFilterResponseDto,
  PassportResponseDto as ApiPassportResponseDto,
} from '../api-types';
import { Filter } from './filterModel';

export type PassportLifecycleStage = NonNullable<
  CreatePassportRequestDto['creationLifecycleStage']
>;
export type PassportStatus = NonNullable<
  PassportResponseDto['status']
>;

export type PassportResponseDto =
  ApiPassportResponseDto;

export type PassportFilterResponseDto =
  ApiPassportFilterResponseDto;

export interface PassportGeneralFilter
  extends NonNullable<PassportFilterRequestDto['general']> {}

export interface PassportTableFilter
  extends Filter,
    Omit<PassportFilterRequestDto, 'general' | 'orderBy'> {
  general?: PassportGeneralFilter;
  orderBy?: Record<string, 'asc' | 'desc'>;
  search?: string;
}
