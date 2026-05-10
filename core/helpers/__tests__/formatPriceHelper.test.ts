import {
  formatPrice,
  parseFormattedValue,
} from '../formatPriceHelper';

describe('formatPrice', () => {
  it('formats numeric values with Serbian decimal separators', () => {
    expect(formatPrice(1234.5)).toBe('1.234,50');
  });

  it('formats numeric strings', () => {
    expect(formatPrice('99.9')).toBe('99,90');
  });

  it('returns a zero price for invalid input', () => {
    expect(formatPrice('not-a-number')).toBe('0,00');
  });
});

describe('parseFormattedValue', () => {
  it('returns numbers unchanged', () => {
    expect(parseFormattedValue(42.75)).toBe(42.75);
  });

  it('parses formatted values with thousand and decimal separators', () => {
    expect(parseFormattedValue('1.234,56')).toBe(1234.56);
  });

  it('parses comma decimal values', () => {
    expect(parseFormattedValue('12,50')).toBe(12.5);
  });

  it('parses dot decimal values', () => {
    expect(parseFormattedValue('12.50')).toBe(12.5);
  });

  it('returns zero when the value cannot be parsed', () => {
    expect(parseFormattedValue('')).toBe(0);
    expect(parseFormattedValue('abc')).toBe(0);
  });
});
