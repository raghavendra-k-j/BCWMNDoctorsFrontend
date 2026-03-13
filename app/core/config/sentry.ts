/*
  Sentry SDK initialization for the client-side application.
  Called once in entry.client.tsx before React hydration.
*/

import * as Sentry from "@sentry/react";

export function initSentry() {
    const dsn = import.meta.env.VITE_SENTRY_DSN;

    if (!dsn) {
        console.warn("[Sentry] VITE_SENTRY_DSN is not set — Sentry will not be initialized.");
        return;
    }

    Sentry.init({
        dsn,
        sendDefaultPii: true,

        integrations: [
            Sentry.browserTracingIntegration(),
            Sentry.replayIntegration(),
        ],

        // Capture 100% of transactions for tracing.
        // Lower this in production if needed to manage quota.
        tracesSampleRate: 1.0,

        // Capture Replay for 10% of all sessions,
        // plus 100% of sessions with an error.
        replaysSessionSampleRate: 0.1,
        replaysOnErrorSampleRate: 1.0,

        environment: import.meta.env.MODE,
    });
}
