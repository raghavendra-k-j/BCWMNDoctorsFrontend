import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import fs from "fs";
import { defineConfig, loadEnv } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";
import pkg from "./package.json";

//#region Build Configuration
/**
 * Set to false to see all sourcemap warnings during build.
 * These warnings come from dependencies with incomplete/broken sourcemaps
 * and are usually harmless, but you may want to see them when debugging.
 */
const SUPPRESS_SOURCEMAP_WARNINGS = true;
//#endregion

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  const serverConfig: Record<string, any> = {
    host: true,
  };

  const sslEnabled = env.APP_SSL_ENABLED === 'true';

  if (sslEnabled) {
    const keyPath = env.APP_SSL_KEY_PEM;
    const certPath = env.APP_SSL_CERT_PEM;

    if (fs.existsSync(keyPath) && fs.existsSync(certPath)) {
      serverConfig.https = {
        key: fs.readFileSync(keyPath),
        cert: fs.readFileSync(certPath),
      };
    }
  }

  return {
    define: {
      'import.meta.env.PACKAGE_VERSION': JSON.stringify((pkg as { version: string }).version)
    },
    server: serverConfig,
    plugins: [
      tailwindcss(),
      reactRouter(),
      tsconfigPaths()
    ],
    build: {
      // Conditionally disable sourcemaps based on configuration
      sourcemap: SUPPRESS_SOURCEMAP_WARNINGS ? false : true,
      rollupOptions: {
        onwarn(warning, warn) {
          // Conditionally suppress sourcemap-related warnings from Rollup
          if (SUPPRESS_SOURCEMAP_WARNINGS && warning.message?.includes("Can't resolve original location")) {
            return;
          }
          warn(warning);
        }
      }
    },
    optimizeDeps: {
      include: ['react-advanced-cropper', 'motion'],
      exclude: ['virtual:react-router/server-build']
    },
    ssr: {
      noExternal: ['react-advanced-cropper', 'motion']
    },
  };
});
