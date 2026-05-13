type LogLevel = 'debug' | 'info' | 'warn' | 'error';

type LogContext = Record<string, unknown>;

/**
 * Minimal structured logger.
 *
 * Wraps `console.*` so we can swap in a remote sink (Logflare, Better Stack…)
 * later without touching call sites. Levels and context are stringified so
 * the output stays grep-friendly in Vercel/Supabase logs.
 */
function log(level: LogLevel, message: string, context?: LogContext): void {
  const payload = {
    level,
    message,
    timestamp: new Date().toISOString(),
    ...context,
  };
  const fn = level === 'error' ? console.error : level === 'warn' ? console.warn : console.log;
  fn(JSON.stringify(payload));
}

export const logger = {
  debug: (message: string, context?: LogContext) =>
    process.env.NODE_ENV !== 'production' && log('debug', message, context),
  info: (message: string, context?: LogContext) => log('info', message, context),
  warn: (message: string, context?: LogContext) => log('warn', message, context),
  error: (message: string, context?: LogContext) => log('error', message, context),
};
