// Type definitions for @guinetik/logger

/**
 * Log level types
 */
export type LogLevel = "error" | "warn" | "info" | "debug" | "trace";

/**
 * Log levels enum with numeric values
 */
export const LOG_LEVELS: {
  readonly ERROR: 1;
  readonly WARN: 2;
  readonly INFO: 3;
  readonly DEBUG: 4;
  readonly TRACE: 5;
};

/**
 * Default log level
 */
export const DEFAULT_LOG_LEVEL: LogLevel;

/**
 * Storage adapter interface
 */
export abstract class StorageAdapter {
  /**
   * Gets an item from storage
   */
  getItem(key: string): string | null;

  /**
   * Sets an item in storage
   */
  setItem(key: string, value: string): void;

  /**
   * Removes an item from storage
   */
  removeItem(key: string): void;
}

/**
 * In-memory storage adapter
 */
export class MemoryStorageAdapter extends StorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/**
 * Browser localStorage adapter
 */
export class LocalStorageAdapter extends StorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/**
 * Creates appropriate storage adapter based on environment
 */
export function createStorageAdapter(): StorageAdapter;

/**
 * Global adapter interface
 */
export abstract class GlobalAdapter {
  /**
   * Gets the global object
   */
  getGlobal(): object;

  /**
   * Sets a property on the global object
   */
  setGlobalProperty(key: string, value: any): void;

  /**
   * Checks if a property exists on the global object
   */
  hasGlobalProperty(key: string): boolean;
}

/**
 * Browser window adapter
 */
export class WindowAdapter extends GlobalAdapter {
  getGlobal(): Window & typeof globalThis;
  setGlobalProperty(key: string, value: any): void;
  hasGlobalProperty(key: string): boolean;
}

/**
 * Node.js global adapter
 */
export class NodeGlobalAdapter extends GlobalAdapter {
  getGlobal(): typeof globalThis;
  setGlobalProperty(key: string, value: any): void;
  hasGlobalProperty(key: string): boolean;
}

/**
 * Creates appropriate global adapter based on environment
 */
export function createGlobalAdapter(): GlobalAdapter;

/**
 * Logging manager options
 */
export interface LoggingManagerOptions {
  storage?: StorageAdapter;
  console?: Console;
}

/**
 * Global logging filter manager
 */
export class LoggingManager {
  constructor(options?: LoggingManagerOptions);

  /**
   * Enables logging for specific components
   */
  enable(...components: string[]): void;

  /**
   * Disables logging for specific components
   */
  disable(...components: string[]): void;

  /**
   * Enables logging for all components
   */
  enableAll(): void;

  /**
   * Disables logging for all components except errors
   */
  disableAll(): void;

  /**
   * Shows current logging status
   */
  status(): void;

  /**
   * Lists available components that have loggers
   */
  listComponents(): void;

  /**
   * Checks if a component should log
   */
  isComponentEnabled(component: string): boolean;

  /**
   * Registers a component for tracking
   */
  registerComponent(component: string): void;
}

/**
 * Logger configuration options
 */
export interface LoggerOptions {
  enabled?: boolean;
  level?: LogLevel;
  prefix?: string;
  redactSecrets?: boolean;
  showTimestamp?: boolean;
  format?: string;
  loggingManager?: LoggingManager;
  console?: Console;
}

/**
 * Logger class
 */
export class Logger {
  constructor(options?: LoggerOptions);

  /**
   * Logs an error message
   */
  error(message: string, ...args: any[]): void;

  /**
   * Logs a warning message
   */
  warn(message: string, ...args: any[]): void;

  /**
   * Logs an info message
   */
  info(message: string, ...args: any[]): void;

  /**
   * Logs a general message
   */
  log(message: string, ...args: any[]): void;

  /**
   * Logs a debug message
   */
  debug(message: string, ...args: any[]): void;

  /**
   * Logs a trace message
   */
  trace(message: string, ...args: any[]): void;

  /**
   * Logs a table of data
   */
  table(data: any, columns?: string[]): void;

  /**
   * Creates a new group in the console
   */
  group(label: string): void;

  /**
   * Creates a new collapsed group in the console
   */
  groupCollapsed(label: string): void;

  /**
   * Ends the current console group
   */
  groupEnd(): void;

  /**
   * Starts a timer with the given label
   */
  time(label: string): void;

  /**
   * Ends a timer with the given label
   */
  timeEnd(label: string): void;

  /**
   * Sets the log level
   */
  setLevel(level: LogLevel): void;

  /**
   * Enables logging
   */
  enable(): void;

  /**
   * Disables logging
   */
  disable(): void;

  /**
   * Checks if logging is enabled
   */
  isEnabled(): boolean;
}

/**
 * Creates a new Logger instance with the global logging manager
 */
export function createLogger(options?: LoggerOptions): Logger;

/**
 * Global logging manager instance
 */
export const globalLoggingManager: LoggingManager;

/**
 * Global log filter interface (available on window.logFilter in browser)
 */
export interface LogFilterInterface {
  enable(...components: string[]): void;
  disable(...components: string[]): void;
  enableAll(): void;
  disableAll(): void;
  status(): void;
  list(): void;
}

declare global {
  interface Window {
    /**
     * Global log filter interface
     */
    logFilter: LogFilterInterface;

    /**
     * Alias for logFilter
     */
    loggerjs: LogFilterInterface;
  }
}
