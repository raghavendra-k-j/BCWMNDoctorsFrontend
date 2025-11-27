import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  server: {
    // enable external access (bind to 0.0.0.0) so you can use the dev server from other hosts on your network
    host: true,
  },
  plugins: [
    tailwindcss(),
    reactRouter(),
    tsconfigPaths()
  ],
  optimizeDeps: {
    include: ['react-advanced-cropper'],
    exclude: ['virtual:react-router/server-build']
  },
  ssr: {
    noExternal: ['react-advanced-cropper']
  },
});
