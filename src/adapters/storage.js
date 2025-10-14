/**
 * Abstract storage interface
 * Implementations should provide getItem, setItem, and removeItem methods
 */
export class StorageAdapter {
  /**
   * Gets an item from storage
   * @param {string} key - Storage key
   * @returns {string|null} Stored value or null
   */
  getItem(key) {
    throw new Error('StorageAdapter.getItem must be implemented');
  }

  /**
   * Sets an item in storage
   * @param {string} key - Storage key
   * @param {string} value - Value to store
   */
  setItem(key, value) {
    throw new Error('StorageAdapter.setItem must be implemented');
  }

  /**
   * Removes an item from storage
   * @param {string} key - Storage key
   */
  removeItem(key) {
    throw new Error('StorageAdapter.removeItem must be implemented');
  }
}

/**
 * In-memory storage adapter (fallback)
 */
export class MemoryStorageAdapter extends StorageAdapter {
  constructor() {
    super();
    this.storage = new Map();
  }

  getItem(key) {
    return this.storage.get(key) ?? null;
  }

  setItem(key, value) {
    this.storage.set(key, value);
  }

  removeItem(key) {
    this.storage.delete(key);
  }
}

/**
 * Browser localStorage adapter
 */
export class LocalStorageAdapter extends StorageAdapter {
  getItem(key) {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  setItem(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (e) {
      // Ignore localStorage errors
    }
  }

  removeItem(key) {
    try {
      localStorage.removeItem(key);
    } catch (e) {
      // Ignore localStorage errors
    }
  }
}

/**
 * Creates appropriate storage adapter based on environment
 * @returns {StorageAdapter} Storage adapter instance
 */
export function createStorageAdapter() {
  if (typeof localStorage !== 'undefined') {
    return new LocalStorageAdapter();
  }
  return new MemoryStorageAdapter();
}
