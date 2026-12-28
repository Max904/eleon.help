import react from "@vitejs/plugin-react";
import { defineConfig, UserConfigExport } from "vite";
import { VitePWA } from "vite-plugin-pwa";
import { assertDevOnlyIsLazy } from "./vite/assertDevOnlyIsLazy";
import { filePaths, filePathToRegExp } from "./vite/filePaths";
import { servePrettyUrls } from "./vite/servePrettyUrls";
import { translations } from "./vite/translations";

function pwaIcon(base: string, kind: "regular" | "maskable", size: number) {
  const iconVersion = 8;
  return {
    src: `${base}app-icon-${kind}-${size}.png?v=${iconVersion}`,
    sizes: `${size}x${size}`,
    type: "image/png",
    ...(kind === "maskable" && { purpose: "maskable" }),
  };
}

// GitHub Pages project sites live under /<repo>/, while local dev and Netlify
// serve from /. The deploy workflow sets VITE_BASE_PATH to the repo subpath.
function normalizeBase(raw: string | undefined): string {
  const trimmed = raw?.trim();
  if (!trimmed || trimmed === "/") {
    return "/";
  }
  return `/${trimmed.replace(/^\/+|\/+$/g, "")}/`;
}

// https://vitejs.dev/config/
export default defineConfig((env) => {
  const base = normalizeBase(process.env.VITE_BASE_PATH);
  const config: UserConfigExport = {
    base,
    server: {
      port: 1510,
    },
    preview: {
      port: 1510,
    },
    build: {
      sourcemap: true,
      // Type symbols are applied through CSS masks, which are governed by the
      // page's `img-src 'self'` CSP. Emit them as real same-origin files rather
      // than letting Vite inline them as `data:` URLs, which the CSP blocks.
      assetsInlineLimit(filePath) {
        if (filePath.replaceAll("\\", "/").includes("/src/assets/types/")) {
          return false;
        }
      },
      rollupOptions: {
        output: {
          // Group all third-party code into one chunk with a content hash that
          // only changes when a dependency actually changes, so an
          // app-code-only deploy doesn't force returning visitors to
          // re-download unchanged vendor code. Matching ALL of node_modules
          // (rather than a narrow subset) is what makes this safe: there's no
          // leftover shared module for Rollup to ambiguously place on either
          // side. See vite/assertDevOnlyIsLazy.ts for why a narrow/partial
          // manualChunks predicate is dangerous.
          manualChunks(id) {
            const normalized = id.replaceAll("\\", "/");
            if (normalized.includes("/node_modules/")) {
              return "vendor";
            }
          },
        },
      },
    },
    css: {
      modules: {
        // Create a more descriptive name that's easier to map back to the
        // actual source file for easier debugging
        generateScopedName: "[name]__[local]--[hash:base64:5]",
      },
    },
    plugins: [
      react(),
      translations(),
      servePrettyUrls(),
      assertDevOnlyIsLazy(),
      VitePWA({
        mode: env.mode !== "development" ? "production" : "development",
        registerType: "prompt",
        // https://web.dev/learn/pwa/web-app-manifest
        manifest: {
          name: "eleon.help",
          short_name: "Eleon.help",
          description: "Eleons Type Calculator",
          lang: "en",
          id: base,
          start_url: base,
          scope: base,
          // orientation: "any",
          icons: [
            ...[16, 32, 180, 192, 512].map((size) =>
              pwaIcon(base, "regular", size),
            ),
            ...[180, 192, 512].map((size) => pwaIcon(base, "maskable", size)),
          ],

          // Since you can't override the theme and background colors based on
          // light/dark mode, it's best to hardcode dark values here. The OS may
          // respect your light/dark mode theme, but that means that if you
          // change the theme in JS it won't follow. Just hard code to dark mode
          // to avoid flashbanging anyone, and it just looks fine in light mode
          // anyway since it just overrides the Android navigation bar. The top
          // notification bar respects JS-based HTML <meta> tags. Let's make it
          // follow the darkest theme, Night mode.
          theme_color: "#000000",
          background_color: "#000000",
          // ^ you can override these values to missing with `undefined`, since
          // vite-plugin-pwa gives us teal and white by default lol. But this
          // has its own drawbacks.

          display: "standalone",
        },
        // These files are downloaded in the background automatically on first
        // page load and stored in the service worker cache.
        includeAssets: [
          "locales/*.json",
          "app-logo.svg",
          "app-icon-regular-*.png",
          "app-icon-*.png",
          "fonts/*.woff2",
        ],
        workbox: {
          // The default glob only precaches JS/CSS/HTML. Include hashed PNGs
          // so the type symbol masks are available offline too.
          globPatterns: ["**/*.{js,css,html}", "assets/*.png"],
          navigateFallbackDenylist: [
            filePathToRegExp("/p/*", base),
            filePathToRegExp("/changelog/*", base),
            filePathToRegExp("/licenses/*", base),
            filePathToRegExp("/credits/*", base),
            filePathToRegExp("/404/*", base),
            // Without these, a direct browser navigation to a missing one hits
            // navigateFallback instead of the network, and gets the cached app
            // shell instead of a 404. See vite/filePaths.ts.
            ...filePaths.map((pattern) => filePathToRegExp(pattern, base)),
          ],
          // Dev-only and static pages shouldn't get cached in the service
          // worker. The internal-only "/_/" screens (see src/components/
          // App.tsx) are never statically imported, so Vite's automatic
          // code-splitting names their async chunks after the source file (e.g.
          // "ScreenDevIndex-[hash].js"). Match on that instead of forcing them
          // into a manually-named chunk, which previously caused Rollup to
          // sweep shared deps (including React) into that chunk and made it
          // load unconditionally on every page view. This led to an outage
          // because booting depended on a file that wasn't in the SW cache and
          // also didn't exist on the server any more.
          globIgnores: [
            "**/ScreenDev*.{js,css}",
            "changelog/**",
            "licenses/**",
            "credits/**",
            "404/**",
          ],
        },
      }),
    ],
  };
  return config;
});
