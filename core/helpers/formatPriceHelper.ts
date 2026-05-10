export const formatPrice = (value: number | string): string => {
  const number = typeof value === 'string' ? parseFloat(value) : value;

  if (isNaN(number)) return '0,00';

  return new Intl.NumberFormat('sr-RS', {
    style: 'decimal',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(number);
};

export const parseFormattedValue = (value: string | number): number => {
  if (typeof value === 'number') return value;

  const stringValue = value.trim();

  // . and ,
  if (stringValue.includes(',') && stringValue.includes('.')) {
    const normalized = stringValue.replace(/\./g, '').replace(',', '.');
    const parsed = parseFloat(normalized);
    return isNaN(parsed) ? 0 : parsed;
  }

  // ,
  if (stringValue.includes(',')) {
    const normalized = stringValue.replace(/\./g, '').replace(',', '.');
    const parsed = parseFloat(normalized);
    return isNaN(parsed) ? 0 : parsed;
  }

  // .
  if (stringValue.includes('.')) {
    return parseFloat(stringValue);
  }

  //without any
  const parsed = parseFloat(stringValue);
  return isNaN(parsed) ? 0 : parsed;
};
