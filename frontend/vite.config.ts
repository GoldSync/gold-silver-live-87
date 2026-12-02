import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

export default defineConfig({
  server: {
    host: "0.0.0.0",
    port: 6066,
    hmr: {
      overlay: false,
    },
    proxy: {
      "/api": {
        target: process.env.VITE_DEV_API_TARGET || "http://localhost:3001",
        changeOrigin: true,
      },
    },
  },
  // Samsung Tizen TV browsers run old Chromium (Tizen 5.0 = Chromium 63, 6.5 = 85). Vite's default
  // target emits CSS such as `inset: 0` (Chromium 87+), which those TVs ignore — the full-screen
  // background slideshow then collapses to 0x0. Lowering the CSS target makes esbuild rewrite it
  // (inset -> top/right/bottom/left, `rgb(r g b / a)` -> rgba). The JS already runs on those TVs.
  build: {
    cssTarget: ["chrome63", "safari12"],
  },
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});