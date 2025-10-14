const l = {
  ERROR: 1,
  WARN: 2,
  INFO: 3,
  DEBUG: 4,
  TRACE: 5
}, d = "info", n = "sandbox_logging_filters", i = ["themeswitcher", "codemirroreditor", "editoradapter"];
class c {
  /**
   * Creates a new Logger instance
   * @param {object} options - Logger configuration options
   * @param {boolean} [options.enabled=true] - Whether logging is enabled
   * @param {string} [options.level='info'] - Log level (error, warn, info, debug, trace)
   * @param {string} [options.prefix=''] - Prefix to add to all log messages
   * @param {boolean} [options.redactSecrets=false] - Whether to redact potential secrets
   * @param {object} [options.loggingManager] - LoggingManager instance for component filtering
   * @param {object} [options.console=console] - Console object to use
   */
  constructor(e = {}) {
    this.enabled = e.enabled !== !1, this.level = e.level || d, this.prefix = e.prefix || "", this.component = this.prefix, this.redactSecrets = e.redactSecrets || !1, this.currentLevel = l[this.level.toUpperCase()] ?? l.INFO, this.loggingManager = e.loggingManager, this.console = e.console || console, this.component && this.loggingManager && this.loggingManager.registerComponent(this.component);
  }
  /**
   * Checks if a message should be logged based on current level, enabled state, and component filter
   * @param {string} level - The log level to check
   * @returns {boolean} True if the message should be logged
   */
  shouldLog(e) {
    if (e.toUpperCase() === "ERROR")
      return this.enabled && l[e.toUpperCase()] <= this.currentLevel;
    const t = !this.component || !this.loggingManager || this.loggingManager.isComponentEnabled(this.component);
    return this.enabled && t && l[e.toUpperCase()] <= this.currentLevel;
  }
  /**
   * Redacts potential secrets from arguments
   * @param {Array} args - Arguments to redact
   * @returns {Array} Redacted arguments
   */
  redactArgs(e) {
    return this.redactSecrets ? e.map((t) => this.redactValue(t)) : e;
  }
  /**
   * Recursively redacts secrets from a value
   * @param {any} value - Value to redact
   * @returns {any} Redacted value
   */
  redactValue(e) {
    if (typeof e == "string")
      return e.replace(/\b[a-zA-Z0-9_-]{20,}\b/g, "[REDACTED]");
    if (Array.isArray(e))
      return e.map((t) => this.redactValue(t));
    if (e && typeof e == "object" && e.constructor === Object) {
      const t = {};
      for (const s in e)
        Object.prototype.hasOwnProperty.call(e, s) && (t[s] = this.redactValue(e[s]));
      return t;
    }
    return e;
  }
  /**
   * Formats a message with prefix
   * @param {string} message - The message to format
   * @param {...any} args - Additional arguments
   * @returns {Array} Formatted message array
   */
  formatMessage(e, ...t) {
    const s = this.prefix ? `[${this.prefix}] ` : "", a = this.redactArgs(t);
    return [s + e, ...a];
  }
  /**
   * Logs an error message
   * @param {string} message - The error message
   * @param {...any} args - Additional arguments
   */
  error(e, ...t) {
    this.shouldLog("error") && this.console.error(...this.formatMessage(e, ...t));
  }
  /**
   * Logs a warning message
   * @param {string} message - The warning message
   * @param {...any} args - Additional arguments
   */
  warn(e, ...t) {
    this.shouldLog("warn") && this.console.warn(...this.formatMessage(e, ...t));
  }
  /**
   * Logs an info message
   * @param {string} message - The info message
   * @param {...any} args - Additional arguments
   */
  info(e, ...t) {
    this.shouldLog("info") && this.console.info(...this.formatMessage(e, ...t));
  }
  /**
   * Logs a general message
   * @param {string} message - The message
   * @param {...any} args - Additional arguments
   */
  log(e, ...t) {
    this.shouldLog("info") && this.console.log(...this.formatMessage(e, ...t));
  }
  /**
   * Logs a debug message
   * @param {string} message - The debug message
   * @param {...any} args - Additional arguments
   */
  debug(e, ...t) {
    this.shouldLog("debug") && this.console.debug(...this.formatMessage(e, ...t));
  }
  /**
   * Logs a trace message (with secret redaction by default)
   * @param {string} message - The trace message
   * @param {...any} args - Additional arguments
   */
  trace(e, ...t) {
    if (this.shouldLog("trace")) {
      const s = this.redactSecrets;
      this.redactSecrets = !0;
      const a = this.formatMessage(e, ...t);
      this.redactSecrets = s, this.console.trace(...a);
    }
  }
  /**
   * Logs a table of data
   * @param {any} data - The data to display in table format
   * @param {Array} [columns] - Optional column names
   */
  table(e, t) {
    if (this.shouldLog("info")) {
      const s = this.prefix ? `[${this.prefix}]` : "";
      s && this.console.log(s), this.console.table(e, t);
    }
  }
  /**
   * Creates a new group in the console
   * @param {string} label - The group label
   */
  group(e) {
    this.shouldLog("info") && this.console.group(...this.formatMessage(e));
  }
  /**
   * Creates a new collapsed group in the console
   * @param {string} label - The group label
   */
  groupCollapsed(e) {
    this.shouldLog("info") && this.console.groupCollapsed(...this.formatMessage(e));
  }
  /**
   * Ends the current console group
   */
  groupEnd() {
    this.shouldLog("info") && this.console.groupEnd();
  }
  /**
   * Starts a timer with the given label
   * @param {string} label - The timer label
   */
  time(e) {
    this.shouldLog("debug") && this.console.time(this.prefix ? `[${this.prefix}] ${e}` : e);
  }
  /**
   * Ends a timer with the given label
   * @param {string} label - The timer label
   */
  timeEnd(e) {
    this.shouldLog("debug") && this.console.timeEnd(this.prefix ? `[${this.prefix}] ${e}` : e);
  }
  /**
   * Sets the log level
   * @param {string} level - The new log level
   */
  setLevel(e) {
    this.level = e, this.currentLevel = l[e.toUpperCase()] ?? l.INFO;
  }
  /**
   * Enables logging
   */
  enable() {
    this.enabled = !0;
  }
  /**
   * Disables logging
   */
  disable() {
    this.enabled = !1;
  }
  /**
   * Checks if logging is enabled
   * @returns {boolean} True if logging is enabled
   */
  isEnabled() {
    return this.enabled;
  }
}
class p {
  /**
   * Creates a new LoggingManager instance
   * @param {object} options - Configuration options
   * @param {object} options.storage - Storage adapter instance
   * @param {object} options.console - Console object (default: console)
   */
  constructor(e = {}) {
    this.storage = e.storage, this.console = e.console || console, this.allowedComponents = /* @__PURE__ */ new Set(), this.globalEnabled = !0, this.allowAll = !1, this.registeredComponents = /* @__PURE__ */ new Set(), this.storage && this.loadFromStorage();
  }
  /**
   * Enables logging for specific components
   * @param {...string} components - Component names to enable
   */
  enable(...e) {
    e.forEach((t) => this.allowedComponents.add(t.toLowerCase())), this.saveToStorage(), this.console.log("🔧 Logging enabled for:", e.join(", "));
  }
  /**
   * Disables logging for specific components
   * @param {...string} components - Component names to disable
   */
  disable(...e) {
    e.forEach((t) => this.allowedComponents.delete(t.toLowerCase())), this.saveToStorage(), this.console.log("🔧 Logging disabled for:", e.join(", "));
  }
  /**
   * Enables logging for all components
   */
  enableAll() {
    this.allowAll = !0, this.saveToStorage(), this.console.log("🔧 Logging enabled for ALL components");
  }
  /**
   * Disables logging for all components except errors
   */
  disableAll() {
    this.allowAll = !1, this.allowedComponents.clear(), this.saveToStorage(), this.console.log("🔧 Logging disabled for ALL components (errors still show)");
  }
  /**
   * Shows current logging status
   */
  status() {
    this.console.log("🔧 Logging Status:"), this.console.log("  Global enabled:", this.globalEnabled), this.console.log("  Allow all:", this.allowAll), this.console.log("  Enabled components:", Array.from(this.allowedComponents).join(", ") || "none");
  }
  /**
   * Lists available components that have loggers
   */
  listComponents() {
    this.console.log("🔧 Available components to filter:"), Array.from(this.registeredComponents).sort().forEach((t) => {
      const s = this.isComponentEnabled(t);
      this.console.log(`  ${s ? "✅" : "❌"} ${t}`);
    });
  }
  /**
   * Checks if a component should log
   * @param {string} component - Component name
   * @returns {boolean} True if component should log
   */
  isComponentEnabled(e) {
    return this.globalEnabled ? this.allowAll ? !0 : this.allowedComponents.has(e.toLowerCase()) : !1;
  }
  /**
   * Registers a component for tracking
   * @param {string} component - Component name
   */
  registerComponent(e) {
    this.registeredComponents.add(e);
  }
  /**
   * Saves filter state to storage
   */
  saveToStorage() {
    if (this.storage)
      try {
        const e = {
          allowedComponents: Array.from(this.allowedComponents),
          allowAll: this.allowAll,
          globalEnabled: this.globalEnabled
        };
        this.storage.setItem(n, JSON.stringify(e));
      } catch {
      }
  }
  /**
   * Loads filter state from storage
   */
  loadFromStorage() {
    if (this.storage)
      try {
        const e = this.storage.getItem(n), t = JSON.parse(e || "{}");
        this.allowedComponents = new Set(t.allowedComponents || []), this.allowAll = t.allowAll || !1, this.globalEnabled = t.globalEnabled !== !1, e || (this.allowedComponents = new Set(i));
      } catch {
        this.allowedComponents = new Set(i);
      }
  }
}
class g {
  /**
   * Gets an item from storage
   * @param {string} key - Storage key
   * @returns {string|null} Stored value or null
   */
  getItem(e) {
    throw new Error("StorageAdapter.getItem must be implemented");
  }
  /**
   * Sets an item in storage
   * @param {string} key - Storage key
   * @param {string} value - Value to store
   */
  setItem(e, t) {
    throw new Error("StorageAdapter.setItem must be implemented");
  }
  /**
   * Removes an item from storage
   * @param {string} key - Storage key
   */
  removeItem(e) {
    throw new Error("StorageAdapter.removeItem must be implemented");
  }
}
class m extends g {
  constructor() {
    super(), this.storage = /* @__PURE__ */ new Map();
  }
  getItem(e) {
    return this.storage.get(e) ?? null;
  }
  setItem(e, t) {
    this.storage.set(e, t);
  }
  removeItem(e) {
    this.storage.delete(e);
  }
}
class f extends g {
  getItem(e) {
    try {
      return localStorage.getItem(e);
    } catch {
      return null;
    }
  }
  setItem(e, t) {
    try {
      localStorage.setItem(e, t);
    } catch {
    }
  }
  removeItem(e) {
    try {
      localStorage.removeItem(e);
    } catch {
    }
  }
}
function b() {
  return typeof localStorage < "u" ? new f() : new m();
}
class h {
  /**
   * Gets the global object
   * @returns {object} Global object
   */
  getGlobal() {
    throw new Error("GlobalAdapter.getGlobal must be implemented");
  }
  /**
   * Sets a property on the global object
   * @param {string} key - Property key
   * @param {any} value - Property value
   */
  setGlobalProperty(e, t) {
    throw new Error("GlobalAdapter.setGlobalProperty must be implemented");
  }
  /**
   * Checks if a property exists on the global object
   * @param {string} key - Property key
   * @returns {boolean} True if property exists
   */
  hasGlobalProperty(e) {
    throw new Error("GlobalAdapter.hasGlobalProperty must be implemented");
  }
}
class u extends h {
  getGlobal() {
    return window;
  }
  setGlobalProperty(e, t) {
    window[e] = t;
  }
  hasGlobalProperty(e) {
    return e in window;
  }
}
class w extends h {
  getGlobal() {
    return globalThis;
  }
  setGlobalProperty(e, t) {
    globalThis[e] = t;
  }
  hasGlobalProperty(e) {
    return e in globalThis;
  }
}
function A() {
  return typeof window < "u" ? new u() : new w();
}
const L = b(), E = A(), r = new p({
  storage: L,
  console
});
typeof window < "u" && E.setGlobalProperty("logFilter", {
  enable: (...o) => r.enable(...o),
  disable: (...o) => r.disable(...o),
  enableAll: () => r.enableAll(),
  disableAll: () => r.disableAll(),
  status: () => r.status(),
  list: () => r.listComponents()
});
function S(o = {}) {
  return new c({
    ...o,
    loggingManager: r
  });
}
const C = r;
export {
  d as DEFAULT_LOG_LEVEL,
  h as GlobalAdapter,
  l as LOG_LEVELS,
  f as LocalStorageAdapter,
  c as Logger,
  p as LoggingManager,
  m as MemoryStorageAdapter,
  w as NodeGlobalAdapter,
  g as StorageAdapter,
  u as WindowAdapter,
  A as createGlobalAdapter,
  S as createLogger,
  b as createStorageAdapter,
  C as globalLoggingManager
};
//# sourceMappingURL=index.js.map
