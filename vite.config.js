import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api/sharesansar-omf": {
        target: "https://www.sharesansar.com",
        changeOrigin: true,
        rewrite: () =>
          "/mutual-fund-navs?type=2&draw=1&start=0&length=100&search%5Bvalue%5D=&search%5Bregex%5D=false",
        configure: (proxy) => {
          proxy.on("proxyReq", (proxyReq) => {
            proxyReq.setHeader("X-Requested-With", "XMLHttpRequest");
            proxyReq.setHeader("Accept", "application/json, text/javascript, */*; q=0.01");
            proxyReq.setHeader("Referer", "https://www.sharesansar.com/mutual-fund-navs");
            proxyReq.setHeader("User-Agent", "SIP-Info-Hub/1.0");
          });
        },
      },
    },
  },
});
