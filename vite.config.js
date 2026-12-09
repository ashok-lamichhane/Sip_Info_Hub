import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// GitHub Pages cannot send custom HTTP headers, so the Content Security Policy
// is added as a <meta> tag in production builds only (the dev server needs
// inline scripts for hot reload). frame-ancestors cannot be set this way.
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src https://fonts.gstatic.com",
  "img-src 'self' data:",
  "connect-src 'self' https://shubhamnpk.github.io",
  "base-uri 'self'",
  "form-action 'none'",
  "object-src 'none'",
  "upgrade-insecure-requests",
].join("; ");

const cspPlugin = {
  name: "inject-csp",
  apply: "build",
  transformIndexHtml(html) {
    return html.replace(
      "<meta charset=\"UTF-8\" />",
      `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${CSP}" />`
    );
  },
};

export default defineConfig({
  plugins: [react(), cspPlugin],
  build: { sourcemap: false },
});
