/**
 * @jest-environment node
 */

import {
  getSessionStorageCache,
  setSessionStorageCache,
} from '../sessionStorageCache';

const setupWindowSessionStorage = () => {
  const store = new Map<string, string>();
  const sessionStorage = {
    getItem: jest.fn((key: string) => store.get(key) ?? null),
    removeItem: jest.fn((key: string) => {
      store.delete(key);
    }),
    setItem: jest.fn((key: string, value: string) => {
      store.set(key, value);
    }),
  };

  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: {
      sessionStorage,
    },
  });

  return sessionStorage;
};

describe('sessionStorageCache', () => {
  afterEach(() => {
    jest.restoreAllMocks();
    delete (globalThis as { window?: unknown }).window;
  });

  it('returns null without a browser window', () => {
    expect(getSessionStorageCache('key')).toBeNull();

    expect(() => {
      setSessionStorageCache('key', 'value', 1000);
    }).not.toThrow();
  });

  it('stores values with an expiration timestamp', () => {
    const sessionStorage = setupWindowSessionStorage();
    jest.spyOn(Date, 'now').mockReturnValue(1000);

    setSessionStorageCache('user-filter', { page: 2 }, 5000);

    expect(sessionStorage.setItem).toHaveBeenCalledWith(
      'user-filter',
      JSON.stringify({
        value: { page: 2 },
        expiresAt: 6000,
      })
    );
  });

  it('reads valid cached values', () => {
    const sessionStorage = setupWindowSessionStorage();
    jest.spyOn(Date, 'now').mockReturnValue(1000);
    sessionStorage.getItem.mockReturnValue(
      JSON.stringify({
        value: ['a', 'b'],
        expiresAt: 2000,
      })
    );

    expect(getSessionStorageCache<string[]>('letters')).toEqual(['a', 'b']);
    expect(sessionStorage.removeItem).not.toHaveBeenCalled();
  });

  it('removes expired cached values', () => {
    const sessionStorage = setupWindowSessionStorage();
    jest.spyOn(Date, 'now').mockReturnValue(3000);
    sessionStorage.getItem.mockReturnValue(
      JSON.stringify({
        value: 'old',
        expiresAt: 2000,
      })
    );

    expect(getSessionStorageCache('cache-key')).toBeNull();
    expect(sessionStorage.removeItem).toHaveBeenCalledWith('cache-key');
  });

  it('removes malformed cached values', () => {
    const sessionStorage = setupWindowSessionStorage();
    sessionStorage.getItem.mockReturnValue('not-json');

    expect(getSessionStorageCache('bad-cache')).toBeNull();
    expect(sessionStorage.removeItem).toHaveBeenCalledWith('bad-cache');
  });
});
