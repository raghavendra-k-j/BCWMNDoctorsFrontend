import { Building2 } from "lucide-react";
import {
  isRouteErrorResponse,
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
import "./styles/globals.css";
import { createClientApi } from "./infra/api/client-api";

export type RootLoaderData = {
  appEnv: AppEnvProps;
  facilityConfig: FacilityConfig;
};

export async function loader({ request }: { request: Request }) {
  try {
    const response = await serverApi.client.get(startupEndpoint(appEnv.facilityId));
    if (response.status === 404) {
      throw new Response("Facility not configured", { status: 404 });
    }
    if (response.status !== 200) {
      throw new Response("Failed to load facility configuration", { status: response.status });
    }
    const facilityConfig = facilityConfigSchema.parse(response.data);
    return {
      appEnv: appEnv.toProps,
      facilityConfig: facilityConfig
    };
  }
  catch (error: any) {
    // Pass through Response errors (like 404)
    if (error instanceof Response) {
      throw error;
    }
    // Check for axios 404 error
    if (error?.response?.status === 404) {
      throw new Response("Facility not configured", { status: 404 });
    }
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

/**
 * Facility Not Configured View - shown when startup endpoint returns 404
 * Styled to match the error boundary component
 */
function FacilityNotConfiguredView() {
  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden">
      <div className="flex-1 overflow-y-auto">
        <div className="flex flex-col items-center justify-center min-h-full px-4 text-center py-8">
          <div className="mb-8 w-full max-w-lg">
            <Building2 className="h-16 w-16 text-secondary mx-auto mb-6" strokeWidth={1.5} />
            <h1 className="text-2xl font-bold text-strong mb-4">Facility Not Configured</h1>
            <p className="text-base text-secondary max-w-md mx-auto leading-relaxed">
              This facility has not been set up yet. Please contact your system administrator to configure the facility settings.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  // Try to get loader data - might be undefined if there's an error
  let loaderData: RootLoaderData | undefined;
  try {
    loaderData = useLoaderData() as RootLoaderData | undefined;
  } catch (e) {
    // Loader data might not be available if there's an error
    // In this case, children will be the ErrorBoundary content
  }

  let inlineScript = "";

  // Only set the inline script if we have valid loader data
  if (loaderData?.appEnv && loaderData?.facilityConfig) {
    const inlineAppEnv = `window.__APP_ENV__ = ${JSON.stringify(loaderData.appEnv)};`;
    const inlineFacilityConfig = `window.__FACILITY_CONFIG__ = ${JSON.stringify(loaderData.facilityConfig)};`;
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
        {children}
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
      createClientApi();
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
  // Check if this is a 404 Response error (facility not configured)
  if (isRouteErrorResponse(error) && error.status === 404) {
    return <FacilityNotConfiguredView />;
  }
  return <AppErrorBoundary error={error} />;
}
