/**
 * Lightweight dev logger. No-ops in production unless explicitly enabled.
 * Usage:
 *   const log = getLogger("live");
 *   log.debug("message", { data });
 */
type LogFn = (...args: any[]) => void;

export type Logger = {
  debug: LogFn;
  info: LogFn;
  warn: LogFn;
  error: LogFn;
};

let globalDebugEnabled: boolean =
  (typeof window !== "undefined" && (window as any).__EDUQUEST_DEBUG__ === true) ||
  process.env.NODE_ENV !== "production";

export function setDebugEnabled(enabled: boolean) {
  globalDebugEnabled = enabled;
  if (typeof window !== "undefined") {
    (window as any).__EDUQUEST_DEBUG__ = enabled;
  }
}

export function getLogger(ns: string): Logger {
  const prefix = `%c[${ns}]`;
  const style = "color:#8b5cf6;font-weight:600";

  const call = (level: "debug" | "info" | "warn" | "error"): LogFn => {
    const c: any = console;
    return (...args: any[]) => {
      if (!globalDebugEnabled) return;
      try {
        (c[level] ?? c.log)(prefix, style, ...args);
      } catch {
        // ignore logging failures
      }
    };
  };

  return {
    debug: call("debug"),
    info: call("info"),
    warn: call("warn"),
    error: call("error"),
  };
}