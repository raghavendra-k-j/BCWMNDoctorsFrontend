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
import { setAppEnv, type AppEnvProps } from "./core/config/app-env";
import { loadAppEnvJsonFile } from "./core/config/load-app-env";
import "./styles/globals.css";

export async function loader({ request }: { request: Request }) {
  const envUrl = new URL("/.env.json", new URL(request.url).origin).toString();
  const appEnvProps = (await loadAppEnvJsonFile(envUrl)).getOrThrow();
  setAppEnv(appEnvProps);
  return { appEnv: appEnvProps };
}

export const links: Route.LinksFunction = () => [
  { rel: "icon", href: "/favicon.ico" },
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" as const },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Geist:wght@100..900&family=Merriweather:ital,opsz,wght@0,18..144,300..900;1,18..144,300..900&display=swap"
  }
];

export function Layout({ children }: { children: React.ReactNode }) {
  const { appEnv } = useLoaderData() as RootLoaderData;
  const inlineEnv = `window.__APP_ENV__ = ${JSON.stringify(appEnv)};`;
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <script dangerouslySetInnerHTML={{ __html: inlineEnv }} />
        <Toaster richColors />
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
  let title = "Oops!";
  let message = "An unexpected error occurred.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    title = error.status === 404 ? "404" : "Error";
    message = error.status === 404 ? "The requested page could not be found." : error.statusText || message;
  } else if (import.meta.env.DEV && error instanceof Error) {
    message = error.message;
    stack = error.stack;
  }

  return (
    <main className="p-6">
      <div className="container mx-auto bg-error-50 shadow-sm p-6 rounded">
        <h1>{title}</h1>
        <p>{message}</p>
        {stack && (
          <pre className="w-full p-4 overflow-x-auto font-mono">
            <code>{stack}</code>
          </pre>
        )}
      </div>
    </main>
  );
}