import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLoaderData
} from "react-router";

import type { Route } from "./+types/root";
import { appEnv, setAppEnv, type AppEnvProps } from "./core/config/app-env";
import { ErrorBoundary as AppErrorBoundary } from "./features/shared/components/error-boundary";
import { createApi } from "./infra/api/api";
import "./styles/globals.css";
import { Toaster } from "sonner";


export async function loader({ request }: { request: Request }) {
  return { appEnv: appEnv.toProps };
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
  const { appEnv } = useLoaderData() as RootLoaderData;
  const inlineEnv = `window.__APP_ENV__ = ${JSON.stringify(appEnv)};`;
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
        <script dangerouslySetInnerHTML={{ __html: inlineEnv }} />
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

export type RootLoaderData = {
  appEnv: AppEnvProps;
};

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