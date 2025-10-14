/**
 * Abstract global object interface
 * Provides access to window/global in a platform-agnostic way
 */
export class GlobalAdapter {
  /**
   * Gets the global object
   * @returns {object} Global object
   */
  getGlobal() {
    throw new Error('GlobalAdapter.getGlobal must be implemented');
  }

  /**
   * Sets a property on the global object
   * @param {string} key - Property key
   * @param {any} value - Property value
   */
  setGlobalProperty(key, value) {
    throw new Error('GlobalAdapter.setGlobalProperty must be implemented');
  }

  /**
   * Checks if a property exists on the global object
   * @param {string} key - Property key
   * @returns {boolean} True if property exists
   */
  hasGlobalProperty(key) {
    throw new Error('GlobalAdapter.hasGlobalProperty must be implemented');
  }
}

/**
 * Browser window adapter
 */
export class WindowAdapter extends GlobalAdapter {
  getGlobal() {
    return window;
  }

  setGlobalProperty(key, value) {
    window[key] = value;
  }

  hasGlobalProperty(key) {
    return key in window;
  }
}

/**
 * Node.js global adapter
 */
export class NodeGlobalAdapter extends GlobalAdapter {
  getGlobal() {
    return globalThis;
  }

  setGlobalProperty(key, value) {
    globalThis[key] = value;
  }

  hasGlobalProperty(key) {
    return key in globalThis;
  }
}

/**
 * Creates appropriate global adapter based on environment
 * @returns {GlobalAdapter} Global adapter instance
 */
export function createGlobalAdapter() {
  if (typeof window !== 'undefined') {
    return new WindowAdapter();
  }
  return new NodeGlobalAdapter();
}
