import { STORAGE_KEY, DEFAULT_COMPONENTS } from './constants.js';

/**
 * Global logging filter manager for enabling/disabling specific components
 * @author Joao Guilherme (Guinetik) <guinetik@gmail.com>
 */
export class LoggingManager {
  /**
   * Creates a new LoggingManager instance
   * @param {object} options - Configuration options
   * @param {object} options.storage - Storage adapter instance
   * @param {object} options.console - Console object (default: console)
   */
  constructor(options = {}) {
    this.storage = options.storage;
    this.console = options.console || console;
    this.allowedComponents = new Set();
    this.globalEnabled = true;
    this.allowAll = false;
    this.registeredComponents = new Set();

    // Load from storage if available
    if (this.storage) {
      this.loadFromStorage();
    }
  }

  /**
   * Enables logging for specific components
   * @param {...string} components - Component names to enable
   */
  enable(...components) {
    components.forEach(comp => this.allowedComponents.add(comp.toLowerCase()));
    this.saveToStorage();
    this.console.log('🔧 Logging enabled for:', components.join(', '));
  }

  /**
   * Disables logging for specific components
   * @param {...string} components - Component names to disable
   */
  disable(...components) {
    components.forEach(comp => this.allowedComponents.delete(comp.toLowerCase()));
    this.saveToStorage();
    this.console.log('🔧 Logging disabled for:', components.join(', '));
  }

  /**
   * Enables logging for all components
   */
  enableAll() {
    this.allowAll = true;
    this.saveToStorage();
    this.console.log('🔧 Logging enabled for ALL components');
  }

  /**
   * Disables logging for all components except errors
   */
  disableAll() {
    this.allowAll = false;
    this.allowedComponents.clear();
    this.saveToStorage();
    this.console.log('🔧 Logging disabled for ALL components (errors still show)');
  }

  /**
   * Shows current logging status
   */
  status() {
    this.console.log('🔧 Logging Status:');
    this.console.log('  Global enabled:', this.globalEnabled);
    this.console.log('  Allow all:', this.allowAll);
    this.console.log('  Enabled components:', Array.from(this.allowedComponents).join(', ') || 'none');
  }

  /**
   * Lists available components that have loggers
   */
  listComponents() {
    this.console.log('🔧 Available components to filter:');
    const components = Array.from(this.registeredComponents).sort();
    components.forEach(comp => {
      const enabled = this.isComponentEnabled(comp);
      this.console.log(`  ${enabled ? '✅' : '❌'} ${comp}`);
    });
  }

  /**
   * Checks if a component should log
   * @param {string} component - Component name
   * @returns {boolean} True if component should log
   */
  isComponentEnabled(component) {
    if (!this.globalEnabled) return false;
    if (this.allowAll) return true;
    return this.allowedComponents.has(component.toLowerCase());
  }

  /**
   * Registers a component for tracking
   * @param {string} component - Component name
   */
  registerComponent(component) {
    this.registeredComponents.add(component);
  }

  /**
   * Saves filter state to storage
   */
  saveToStorage() {
    if (!this.storage) return;

    try {
      const state = {
        allowedComponents: Array.from(this.allowedComponents),
        allowAll: this.allowAll,
        globalEnabled: this.globalEnabled
      };
      this.storage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore storage errors
    }
  }

  /**
   * Loads filter state from storage
   */
  loadFromStorage() {
    if (!this.storage) return;

    try {
      const savedState = this.storage.getItem(STORAGE_KEY);
      const state = JSON.parse(savedState || '{}');
      
      this.allowedComponents = new Set(state.allowedComponents || []);
      this.allowAll = state.allowAll || false;
      this.globalEnabled = state.globalEnabled !== false;

      // If no saved state exists, set up sensible defaults
      if (!savedState) {
        this.allowedComponents = new Set(DEFAULT_COMPONENTS);
      }
    } catch (e) {
      // On error, use defaults
      this.allowedComponents = new Set(DEFAULT_COMPONENTS);
    }
  }
}
