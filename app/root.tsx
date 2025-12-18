import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLoaderData
} from "react-router";
import { useEffect, useRef } from "react";
import { Toaster } from "sonner";
import type { Route } from "./+types/root";
import { appEnv, setAppEnv, type AppEnvProps } from "./core/config/app-env";
import { setFacilityConfig } from "./core/config/facility-config";
import { toAppError } from "./core/error/app-error-factory";
import { facilityConfigSchema, type FacilityConfig } from "./domain/common/models/facility-config";
import { AppErrorBoundary, ErrorBoundary as ErrorDisplay } from "./features/shared/components/error-boundary";
import { startupEndpoint } from "./features/shared/endpoints/common";
import { useReliableConnection } from "./features/webapp-shell/use-reliable-connection";
import { OfflineOverlay } from "./features/webapp-shell/offline-overlay";
import { createApi } from "./infra/api/api";
import { serverApi } from "./infra/api/server-api";
import "./styles/globals.css";

export type RootLoaderData = {
  appEnv: AppEnvProps;
  facilityConfig: FacilityConfig;
};

export async function loader({ request }: { request: Request }) {
  try {
    const response = await serverApi.client.get(startupEndpoint(appEnv.facilityId));
    if (response.status !== 200) {
      throw new Response("Failed to load facility configuration", { status: response.status });
    }
    const facilityConfig = facilityConfigSchema.parse(response.data);
    return {
      appEnv: appEnv.toProps,
      facilityConfig: facilityConfig
    };
  }
  catch (error) {
    throw new Response("Failed to load facility configuration", { status: 500 });
  }
}

export const links: Route.LinksFunction = () => [
  { rel: "icon", href: "/favicon.ico" },
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" as const },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,100..1000;1,9..40,100..1000&display=swap"
  }
];

export function Layout({ children }: { children: React.ReactNode }) {
  const loaderData = useLoaderData() as RootLoaderData | undefined;
  const connectionStatus = useReliableConnection();
  const reloadOnceRef = useRef(0);

  // If network becomes reliably available and loader data is missing,
  // attempt a single page reload to re-run server loader and boot the app.
  // BUT only if we haven't been offline before (wasOffline=false)
  useEffect(() => {
    if (
      connectionStatus.verified && 
      !connectionStatus.wasOffline && // Don't auto-reload if we've been offline
      (!loaderData || !loaderData.appEnv || !loaderData.facilityConfig)
    ) {
      if (reloadOnceRef.current < 1) {
        reloadOnceRef.current += 1;
        // small delay to allow any pending state updates to settle
        setTimeout(() => window.location.reload(), 150);
      }
    }
  }, [connectionStatus.verified, connectionStatus.wasOffline, loaderData]);

  let content: React.ReactNode;
  let inlineScript = "";

  // Show offline overlay if:
  // 1. We've been offline at some point (wasOffline=true), OR
  // 2. Currently not verified online AND no loader data
  const showOfflineOverlay = 
    connectionStatus.wasOffline || 
    ((!connectionStatus.online || !connectionStatus.verified) && 
     (!loaderData || !loaderData.appEnv || !loaderData.facilityConfig));

  if (showOfflineOverlay) {
    content = <OfflineOverlay />;
  } else if (!loaderData || !loaderData.appEnv || !loaderData.facilityConfig) {
    const error = new Error("Loader data is missing or incomplete");
    const appError = toAppError(error);
    content = (
      <ErrorDisplay
        error={appError}
        title="Configuration Error"
        userMessage="Failed to load application configuration. Please try again later."
        technicalMessage={appError.message}
        showDetails={false}
      />
    );
  } else {
    content = children;
    const { appEnv, facilityConfig } = loaderData;
    const inlineAppEnv = `window.__APP_ENV__ = ${JSON.stringify(appEnv)};`;
    const inlineFacilityConfig = `window.__FACILITY_CONFIG__ = ${JSON.stringify(facilityConfig)};`;
    inlineScript = inlineAppEnv + inlineFacilityConfig;
  }

  return (
    <html lang="en" className="h-full">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body className="h-full overflow-hidden">
        <noscript>
          <div className="flex items-center justify-center min-h-screen p-4">
            <div className="text-center">
              <h1 className="text-2xl font-bold mb-4">JavaScript Required</h1>
              <p className="text-lg">This site needs JavaScript to work. Please enable it in your browser settings and refresh the page.</p>
            </div>
          </div>
        </noscript>
        {content}
        <script dangerouslySetInnerHTML={{ __html: inlineScript }} />
        <Toaster
          richColors
          closeButton
        />
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}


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
      const facilityConfig = facilityConfigSchema.parse(w.__FACILITY_CONFIG__);
      setFacilityConfig(facilityConfig);
      delete w.__FACILITY_CONFIG__;
    }
  }
  isBooted = true;
}

bootApp();

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  return <AppErrorBoundary error={error} />;
}