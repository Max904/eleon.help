// TODO: drop once we're on a TypeScript version that types this natively.
declare global {
  interface RegExpConstructor {
    escape(string: string): string;
  }
}

// Consumed by navigateFallbackDenylist (vite.config.ts) and public/_redirects
// (bin/generate-static.ts). Entries: a path, or a prefix ending in "*".
export const filePaths = [
  "/assets/*",
  "/workbox-*",
  "/data-pkmn.json",
  "/locales/*",
  "/app-logo.svg",
  "/app-icon-*",
  "/fonts/*",
  "/img/*",
  "/cry/*",
  "/translations/*",
  "/manifest.webmanifest",
  "/sw.js",
];

export function filePathToRegExp(pattern: string, base = "/"): RegExp {
  const normalizedBase = base.endsWith("/") ? base : `${base}/`;
  const withBase = (path: string) =>
    `${normalizedBase}${path.replace(/^\/+/, "")}`;
  if (pattern.endsWith("*")) {
    const prefix = RegExp.escape(withBase(pattern.slice(0, -1)));
    return new RegExp(`^${prefix}`);
  }
  const exact = RegExp.escape(withBase(pattern));
  return new RegExp(`^${exact}$`);
}
