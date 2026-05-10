interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

export const getSessionStorageCache = <T>(key: string): T | null => {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    const rawValue = window.sessionStorage.getItem(key);

    if (!rawValue) {
      return null;
    }

    const parsedValue = JSON.parse(rawValue) as CacheEntry<T>;

    if (!parsedValue.expiresAt || Date.now() > parsedValue.expiresAt) {
      window.sessionStorage.removeItem(key);
      return null;
    }

    return parsedValue.value;
  } catch (error) {
    window.sessionStorage.removeItem(key);
    return null;
  }
};

export const setSessionStorageCache = <T>(
  key: string,
  value: T,
  ttlMs: number
) => {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    const entry: CacheEntry<T> = {
      value,
      expiresAt: Date.now() + ttlMs,
    };

    window.sessionStorage.setItem(key, JSON.stringify(entry));
  } catch (error) {
    // Ignore storage quota / serialization issues and continue without cache.
  }
};
