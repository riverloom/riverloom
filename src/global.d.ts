// CSS module declarations for side-effect imports
declare module "*.css" {}

/**
 * Google tag (gtag.js) global.
 *
 * gtag.js defines `window.gtag` at runtime; TypeScript needs the shape declared
 * once here so the analytics/consent modules can call it without casting.
 */
interface Gtag {
  (command: "js", ...args: unknown[]): void;
  (command: "config", targetId: string, config?: Record<string, unknown>): void;
  (command: "event", eventName: string, params?: Record<string, unknown>): void;
  (command: "set", params: Record<string, unknown>): void;
  (
    command: "consent",
    action: "default" | "update",
    params: Record<string, unknown>,
  ): void;
}

interface Window {
  dataLayer: unknown[];
  gtag: Gtag;
}
