import {
  CENTRAL_WAREHOUSE_LOCATION_ID,
  INVENTORY_STATUSES,
} from '@/app/nolemont/constants';
import {
  InventoryItem,
  InventoryStatus,
  ToolSerialNumber,
} from '@/app/nolemont/types';

const isInWarehouse = (locationId: string) =>
  locationId === CENTRAL_WAREHOUSE_LOCATION_ID;

/** A working piece outside the central warehouse is in use. */
export const getPieceStatus = ({
  status,
  locationId,
}: Pick<ToolSerialNumber, 'status' | 'locationId'>): InventoryStatus =>
  status === 'AVAILABLE' && !isInWarehouse(locationId) ? 'IN_USE' : status;

/** Number of pieces per status, without empty statuses. */
export const getStatusCounts = (
  item: Pick<InventoryItem, 'serialTracked' | 'serialNumbers' | 'allocations'>
): Array<{ status: InventoryStatus; quantity: number }> => {
  const counts = new Map<InventoryStatus, number>();
  const add = (status: InventoryStatus, quantity: number) =>
    counts.set(status, (counts.get(status) ?? 0) + quantity);

  if (item.serialTracked) {
    item.serialNumbers.forEach(piece => add(getPieceStatus(piece), 1));
  } else {
    item.allocations.forEach(({ locationId, quantity }) =>
      add(isInWarehouse(locationId) ? 'AVAILABLE' : 'IN_USE', quantity)
    );
  }

  return INVENTORY_STATUSES.map(status => ({
    status,
    quantity: counts.get(status) ?? 0,
  })).filter(({ quantity }) => quantity > 0);
};

/** Entered serial numbers without empty inputs and extra spaces. */
export const cleanSerialNumbers = (values: string[]) =>
  values.map(item => item.trim()).filter(Boolean);

/** A pasted list: one per line, cell or separated by commas. */
export const splitSerialNumbers = (text: string) =>
  cleanSerialNumbers(text.split(/[\r\n\t,;]+/));

/** First serial number that is repeated or already exists on the tool. */
export const findDuplicateSerialNumber = (
  added: string[],
  existing: ToolSerialNumber[] = []
) => {
  const seen = new Set(existing.map(item => item.serialNumber.toLowerCase()));
  return added.find(serialNumber => {
    const key = serialNumber.toLowerCase();
    if (seen.has(key)) return true;
    seen.add(key);
    return false;
  });
};

/** The same brand and model are the same tool, ignoring letter case. */
export const findExistingModel = (
  items: InventoryItem[],
  brandId: string,
  modelNumber: string
) => {
  const model = modelNumber.trim().toLowerCase();
  if (!brandId || !model) return undefined;
  return items.find(
    item => item.brandId === brandId && item.modelNumber.toLowerCase() === model
  );
};

export interface ToolAtLocation {
  item: InventoryItem;
  quantity: number;
  serialNumbers: string[];
}

/** Tools currently at one location. */
export const getToolsAtLocation = (
  items: InventoryItem[],
  locationId: string
): ToolAtLocation[] =>
  items
    .map(item => ({
      item,
      quantity:
        item.allocations.find(row => row.locationId === locationId)?.quantity ??
        0,
      serialNumbers: item.serialNumbers
        .filter(piece => piece.locationId === locationId)
        .map(piece => piece.serialNumber),
    }))
    .filter(({ quantity }) => quantity > 0);
