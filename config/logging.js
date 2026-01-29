const logLevels = {
    ERROR: 'ERROR',
    WARN: 'WARN',
    INFO: 'INFO',
    DEBUG: 'DEBUG'
};

const logger = {
    error: (message) => console.error(`[${logLevels.ERROR}] ${new Date().toISOString()} - ${message}`),
    warn: (message) => console.warn(`[${logLevels.WARN}] ${new Date().toISOString()} - ${message}`),
    info: (message) => console.log(`[${logLevels.INFO}] ${new Date().toISOString()} - ${message}`),
    debug: (message) => console.log(`[${logLevels.DEBUG}] ${new Date().toISOString()} - ${message}`)
};

module.exports = logger;