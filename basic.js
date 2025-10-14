import { createLogger } from './dist/index.js';

// Create loggers for different parts of your application
const uiLog = createLogger({ prefix: 'UI', level: 'debug' });
const apiLog = createLogger({ prefix: 'API', level: 'info' });
const dbLog = createLogger({ prefix: 'Database', level: 'debug' });

// Use the loggers
uiLog.info('Application started');
uiLog.debug('Loading components...');

apiLog.info('Fetching user data');
apiLog.debug('Request headers:', { 'Content-Type': 'application/json' });

dbLog.info('Connecting to database');
dbLog.debug('Connection pool size:', 10);

window.logFilter.enableAll();

// Component filtering in browser console:
// window.logFilter.enable('UI');           // Only UI logs
// window.logFilter.disable('Database');    // Hide Database logs
// window.logFilter.enableAll();            // Show all logs
// window.logFilter.status();               // Check current status
// window.logFilter.list();                 // List all components
