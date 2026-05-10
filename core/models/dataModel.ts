/**
 * Generic data wrapper for API responses with pagination
 * @template T - The type of data items
 * @category Types
 */
export interface GenericData<T> {
  /** Array of data items */
  data: T[];
  /** Total count of items for pagination */
  totalCount: number;
}
