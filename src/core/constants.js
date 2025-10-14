/**
 * Log levels with numeric values for comparison
 */
export const LOG_LEVELS = {
  ERROR: 1,
  WARN: 2,
  INFO: 3,
  DEBUG: 4,
  TRACE: 5
};

/**
 * Default log level
 */
export const DEFAULT_LOG_LEVEL = 'info';

/**
 * Default storage key for logging filters
 */
export const STORAGE_KEY = 'sandbox_logging_filters';

/**
 * Default enabled components (used when no saved state exists)
 */
export const DEFAULT_COMPONENTS = ['themeswitcher', 'codemirroreditor', 'editoradapter'];
