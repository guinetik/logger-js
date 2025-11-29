import { LOG_LEVELS, DEFAULT_LOG_LEVEL } from "./constants.js";

/**
 * Configurable logging interface with level-based filtering and prefixes
 * @author Joao Guilherme (Guinetik) <guinetik@gmail.com>
 */
export class Logger {
  /**
   * Creates a new Logger instance
   * @param {object} options - Logger configuration options
   * @param {boolean} [options.enabled=true] - Whether logging is enabled
   * @param {string} [options.level='info'] - Log level (error, warn, info, debug, trace)
   * @param {string} [options.prefix=''] - Prefix to add to all log messages
   * @param {boolean} [options.redactSecrets=false] - Whether to redact potential secrets
   * @param {boolean} [options.showTimestamp=true] - Whether to show timestamps in logs
   * @param {string} [options.format='[{timestamp}] [{prefix}] {message}'] - Format string with placeholders: {timestamp}, {prefix}, {message}
   * @param {object} [options.loggingManager] - LoggingManager instance for component filtering
   * @param {object} [options.console=console] - Console object to use
   */
  constructor(options = {}) {
    this.enabled = options.enabled !== false;
    this.level = options.level || DEFAULT_LOG_LEVEL;
    this.prefix = options.prefix || "";
    this.component = this.prefix;
    this.redactSecrets = options.redactSecrets || false;
    this.showTimestamp = options.showTimestamp !== false;
    this.format = options.format || "[{timestamp}] [{prefix}] {message}";
    this.currentLevel = LOG_LEVELS[this.level.toUpperCase()] ?? LOG_LEVELS.INFO;
    this.loggingManager = options.loggingManager;
    this.console = options.console || console;

    // Register this component with the global manager if available
    if (this.component && this.loggingManager) {
      this.loggingManager.registerComponent(this.component);
    }
  }

  /**
   * Checks if a message should be logged based on current level, enabled state, and component filter
   * @param {string} level - The log level to check
   * @returns {boolean} True if the message should be logged
   */
  shouldLog(level) {
    // Always allow errors to pass through
    if (level.toUpperCase() === "ERROR") {
      return (
        this.enabled && LOG_LEVELS[level.toUpperCase()] <= this.currentLevel
      );
    }

    // Check if this component is allowed to log
    const componentAllowed =
      !this.component ||
      !this.loggingManager ||
      this.loggingManager.isComponentEnabled(this.component);

    return (
      this.enabled &&
      componentAllowed &&
      LOG_LEVELS[level.toUpperCase()] <= this.currentLevel
    );
  }

  /**
   * Redacts potential secrets from arguments
   * @param {Array} args - Arguments to redact
   * @returns {Array} Redacted arguments
   */
  redactArgs(args) {
    if (!this.redactSecrets) return args;

    return args.map((arg) => this.redactValue(arg));
  }

  /**
   * Recursively redacts secrets from a value
   * @param {any} value - Value to redact
   * @returns {any} Redacted value
   */
  redactValue(value) {
    if (typeof value === "string") {
      // Redact anything that looks like a token/secret (alphanumeric strings > 20 chars)
      return value.replace(/\b[a-zA-Z0-9_-]{20,}\b/g, "[REDACTED]");
    }

    if (Array.isArray(value)) {
      return value.map((item) => this.redactValue(item));
    }

    if (value && typeof value === "object" && value.constructor === Object) {
      const redacted = {};
      for (const key in value) {
        if (Object.prototype.hasOwnProperty.call(value, key)) {
          redacted[key] = this.redactValue(value[key]);
        }
      }
      return redacted;
    }

    return value;
  }

  /**
   * Gets a timestamp string in ISO format
   * @returns {string} Formatted timestamp
   */
  getTimestamp() {
    return new Date().toISOString();
  }

  /**
   * Formats a message with prefix and optional timestamp
   * @param {string} message - The message to format
   * @param {...any} args - Additional arguments
   * @returns {Array} Formatted message array
   */
  formatMessage(message, ...args) {
    const timestamp = this.showTimestamp ? this.getTimestamp() : "";
    const prefix = this.prefix;

    // Replace placeholders in format string
    let formattedMessage = this.format
      .replace("{timestamp}", timestamp)
      .replace("{prefix}", prefix)
      .replace("{message}", message);

    // Handle case where timestamp is empty but still in format
    if (!this.showTimestamp) {
      formattedMessage = formattedMessage
        .replace(/\s*\[?\]\s*/g, " ") // Remove empty brackets
        .replace(/\s+/g, " ") // Normalize spaces
        .trim();
    }

    const redactedArgs = this.redactArgs(args);
    return [formattedMessage, ...redactedArgs];
  }

  /**
   * Logs an error message
   * @param {string} message - The error message
   * @param {...any} args - Additional arguments
   */
  error(message, ...args) {
    if (this.shouldLog("error")) {
      this.console.error(...this.formatMessage(message, ...args));
    }
  }

  /**
   * Logs a warning message
   * @param {string} message - The warning message
   * @param {...any} args - Additional arguments
   */
  warn(message, ...args) {
    if (this.shouldLog("warn")) {
      this.console.warn(...this.formatMessage(message, ...args));
    }
  }

  /**
   * Logs an info message
   * @param {string} message - The info message
   * @param {...any} args - Additional arguments
   */
  info(message, ...args) {
    if (this.shouldLog("info")) {
      this.console.info(...this.formatMessage(message, ...args));
    }
  }

  /**
   * Logs a general message
   * @param {string} message - The message
   * @param {...any} args - Additional arguments
   */
  log(message, ...args) {
    if (this.shouldLog("info")) {
      this.console.log(...this.formatMessage(message, ...args));
    }
  }

  /**
   * Logs a debug message
   * @param {string} message - The debug message
   * @param {...any} args - Additional arguments
   */
  debug(message, ...args) {
    if (this.shouldLog("debug")) {
      this.console.debug(...this.formatMessage(message, ...args));
    }
  }

  /**
   * Logs a trace message (with secret redaction by default)
   * @param {string} message - The trace message
   * @param {...any} args - Additional arguments
   */
  trace(message, ...args) {
    if (this.shouldLog("trace")) {
      // Always redact for trace logs to avoid leaking secrets
      const wasRedacting = this.redactSecrets;
      this.redactSecrets = true;
      const formatted = this.formatMessage(message, ...args);
      this.redactSecrets = wasRedacting;
      this.console.trace(...formatted);
    }
  }

  /**
   * Logs a table of data
   * @param {any} data - The data to display in table format
   * @param {Array} [columns] - Optional column names
   */
  table(data, columns) {
    if (this.shouldLog("info")) {
      const prefix = this.prefix ? `[${this.prefix}]` : "";
      if (prefix) this.console.log(prefix);
      this.console.table(data, columns);
    }
  }

  /**
   * Creates a new group in the console
   * @param {string} label - The group label
   */
  group(label) {
    if (this.shouldLog("info")) {
      this.console.group(...this.formatMessage(label));
    }
  }

  /**
   * Creates a new collapsed group in the console
   * @param {string} label - The group label
   */
  groupCollapsed(label) {
    if (this.shouldLog("info")) {
      this.console.groupCollapsed(...this.formatMessage(label));
    }
  }

  /**
   * Ends the current console group
   */
  groupEnd() {
    if (this.shouldLog("info")) {
      this.console.groupEnd();
    }
  }

  /**
   * Starts a timer with the given label
   * @param {string} label - The timer label
   */
  time(label) {
    if (this.shouldLog("debug")) {
      this.console.time(this.prefix ? `[${this.prefix}] ${label}` : label);
    }
  }

  /**
   * Ends a timer with the given label
   * @param {string} label - The timer label
   */
  timeEnd(label) {
    if (this.shouldLog("debug")) {
      this.console.timeEnd(this.prefix ? `[${this.prefix}] ${label}` : label);
    }
  }

  /**
   * Sets the log level
   * @param {string} level - The new log level
   */
  setLevel(level) {
    this.level = level;
    this.currentLevel = LOG_LEVELS[level.toUpperCase()] ?? LOG_LEVELS.INFO;
  }

  /**
   * Enables logging
   */
  enable() {
    this.enabled = true;
  }

  /**
   * Disables logging
   */
  disable() {
    this.enabled = false;
  }

  /**
   * Checks if logging is enabled
   * @returns {boolean} True if logging is enabled
   */
  isEnabled() {
    return this.enabled;
  }
}
