import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import fs from "fs";
import { defineConfig, loadEnv } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  const serverConfig: Record<string, any> = {
    host: true,
  };

  const sslEnabled = env.LOCAL_SSL_ENABLED === 'true';

  if (sslEnabled) {
    const keyPath = env.LOCAL_SSL_KEY_PEM;
    const certPath = env.LOCAL_SSL_CERT_PEM;

    if (fs.existsSync(keyPath) && fs.existsSync(certPath)) {
      serverConfig.https = {
        key: fs.readFileSync(keyPath),
        cert: fs.readFileSync(certPath),
      };
    }
  }

  return {
    server: serverConfig,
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
  };
});

