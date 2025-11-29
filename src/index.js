import { Logger } from "./core/logger.js";
import { LoggingManager } from "./core/logging-manager.js";
import { createStorageAdapter } from "./adapters/storage.js";
import { createGlobalAdapter } from "./adapters/global.js";
import { LOG_LEVELS, DEFAULT_LOG_LEVEL } from "./core/constants.js";

// Create adapters
const storageAdapter = createStorageAdapter();
const globalAdapter = createGlobalAdapter();

// Create global logging manager instance
const loggingManager = new LoggingManager({
  storage: storageAdapter,
  console: console,
});

// Auto-initialize for browser environment
if (typeof window !== "undefined") {
  const loggerInterface = {
    enable: (...components) => loggingManager.enable(...components),
    disable: (...components) => loggingManager.disable(...components),
    enableAll: () => loggingManager.enableAll(),
    disableAll: () => loggingManager.disableAll(),
    status: () => loggingManager.status(),
    list: () => loggingManager.listComponents(),
  };

  // Set both logFilter and loggerjs as aliases
  globalAdapter.setGlobalProperty("logFilter", loggerInterface);
  globalAdapter.setGlobalProperty("loggerjs", loggerInterface);
}

/**
 * Creates a new Logger instance with the global logging manager
 * @param {object} options - Logger configuration options
 * @returns {Logger} Logger instance
 */
export function createLogger(options = {}) {
  return new Logger({
    ...options,
    loggingManager,
  });
}

// Export core classes and constants
export { Logger, LoggingManager, LOG_LEVELS, DEFAULT_LOG_LEVEL };

// Export storage adapters for advanced usage
export {
  createStorageAdapter,
  StorageAdapter,
  MemoryStorageAdapter,
  LocalStorageAdapter,
} from "./adapters/storage.js";

// Export global adapters for advanced usage
export {
  createGlobalAdapter,
  GlobalAdapter,
  WindowAdapter,
  NodeGlobalAdapter,
} from "./adapters/global.js";

// Export the global instance for direct access
export const globalLoggingManager = loggingManager;
