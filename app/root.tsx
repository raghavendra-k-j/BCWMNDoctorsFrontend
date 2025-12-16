import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLoaderData
} from "react-router";
import { Toaster } from "sonner";
import type { Route } from "./+types/root";

import { appEnv, setAppEnv, type AppEnvProps } from "./core/config/app-env";
import { setFacilityConfig } from "./core/config/facility-config";
import { facilityConfigSchema, type FacilityConfig } from "./domain/common/models/facility-config";

import { AppErrorBoundary } from "./features/shared/components/error-boundary";
import { startupEndpoint } from "./features/shared/endpoints/common";

import { createApi } from "./infra/api/api";
import { serverApi } from "./infra/api/server-api";

import { parseApiError } from "./infra/api/api-error-utils";

import "./styles/globals.css";

/* ------------------------------------------------------------------ */
/* Types                                                              */
/* ------------------------------------------------------------------ */

export type RootLoaderData = {
  appEnv: AppEnvProps;
  facilityConfig: FacilityConfig;
};

/* ------------------------------------------------------------------ */
/* Loader                                                             */
/* ------------------------------------------------------------------ */

export async function loader(): Promise<RootLoaderData> {
  try {
    const response = await serverApi.client.get(
      startupEndpoint(appEnv.facilityId)
    );

    const facilityConfig = facilityConfigSchema.parse(response.data);

    return {
      appEnv: appEnv.toProps,
      facilityConfig
    };
  } catch (error) {
    // ✅ Preserve Axios network errors (No Internet, timeout, etc.)
    throw parseApiError(error);
  }
}

/* ------------------------------------------------------------------ */
/* Links                                                              */
/* ------------------------------------------------------------------ */

export const links: Route.LinksFunction = () => [
  { rel: "icon", href: "/favicon.ico" },
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous" as const
  },
  {
    rel: "stylesheet",
    href:
      "https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,100..1000;1,9..40,100..1000&display=swap"
  }
];

/* ------------------------------------------------------------------ */
/* Layout                                                             */
/* ------------------------------------------------------------------ */

export function Layout({ children }: { children: React.ReactNode }) {
  // Use optional chaining - loaderData will be undefined when loader throws
  const loaderData = useLoaderData<RootLoaderData>();

  // Provide defaults when loaderData is undefined (error state)
  const { appEnv: env, facilityConfig } = loaderData || { 
    appEnv: null, 
    facilityConfig: null 
  };

  // Only inject script if we have valid data
  const inlineScript = env && facilityConfig 
    ? `
      window.__APP_ENV__ = ${JSON.stringify(env)};
      window.__FACILITY_CONFIG__ = ${JSON.stringify(facilityConfig)};
    `
    : '';

  return (
    <html lang="en" className="h-full">
      <head>
        <meta charSet="utf-8" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1"
        />
        <Meta />
        <Links />
      </head>

      <body className="h-full overflow-hidden">
        <noscript>
          <div className="flex items-center justify-center min-h-screen p-4">
            <div className="text-center">
              <h1 className="text-2xl font-bold mb-4">
                JavaScript Required
              </h1>
              <p className="text-lg">
                This application requires JavaScript to run.
              </p>
            </div>
          </div>
        </noscript>

        {children}

        {inlineScript && (
          <script
            dangerouslySetInnerHTML={{ __html: inlineScript }}
          />
        )}

        <Toaster richColors closeButton />
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

/* ------------------------------------------------------------------ */
/* App bootstrap                                                       */
/* ------------------------------------------------------------------ */

let isBooted = false;

function bootApp() {
  if (isBooted) return;

  if (typeof window !== "undefined") {
    const w = window as any;

    if (w.__APP_ENV__) {
      setAppEnv(w.__APP_ENV__ as AppEnvProps);
      createApi({ baseURL: appEnv.apiUrl });
      delete w.__APP_ENV__;
    }

    if (w.__FACILITY_CONFIG__) {
      const facilityConfig = facilityConfigSchema.parse(
        w.__FACILITY_CONFIG__
      );
      setFacilityConfig(facilityConfig);
      delete w.__FACILITY_CONFIG__;
    }
  }

  isBooted = true;
}

bootApp();

/* ------------------------------------------------------------------ */
/* App                                                                */
/* ------------------------------------------------------------------ */

export default function App() {
  return <Outlet />;
}

/* ------------------------------------------------------------------ */
/* Error Boundary                                                      */
/* ------------------------------------------------------------------ */

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  return <AppErrorBoundary error={error} />;
}