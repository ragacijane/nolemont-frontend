import { FilterOperator } from '../enums/filterOperatorEnum';
import dayjs from 'dayjs';
import {
  ActorResponseDto,
  ProductResponseDto,
  UserResponseDto,
} from '../api-types';

/**
 * Filter interface for API requests with pagination and sorting
 * @category Types
 */
export interface Filter {
    skip?: number;
    take?: number;
    search?: string;
    general?: any;
    related?: any;
    specific?: any;
    include?: any;
    orderBy?: any;
}

export interface UserGeneralFilter {
  search?: string;
  roleId?: string;
  actorId?: string;
  isActive?: boolean;
  status?: UserResponseDto['status'];
}

export interface UserTableFilter extends Filter {
  general?: UserGeneralFilter;
  orderBy?: Record<string, OrderTable>;
  search?: string;
}

export interface ActorGeneralFilter {
  search?: string;
  type?: ActorResponseDto['type'];
  status?: ActorResponseDto['status'];
}

export interface ActorTableFilter extends Filter {
  general?: ActorGeneralFilter;
  orderBy?: Record<string, OrderTable>;
  search?: string;
}

export interface ProductGeneralFilter {
  search?: string;
  actorId?: ProductResponseDto['actor'] extends { id: infer T }
    ? T
    : string;
}

export interface ProductTableFilter extends Filter {
  general?: ProductGeneralFilter;
  orderBy?: Record<string, OrderTable>;
  search?: string;
}

/**
 * Extended filter interface for advanced filtering with operators
 * @category Types
 */
export interface FilterExtended {
  /** Column name to filter on */
  columnName: string;
  /** Value to filter by */
  columnValue:
    | string
    | number
    | (dayjs.Dayjs | undefined | null)[]
    | boolean
    | null;
  /** Filter operator to apply */
  operator: FilterOperator;
}

/** Table sorting order */
export type OrderTable = 'asc' | 'desc';
