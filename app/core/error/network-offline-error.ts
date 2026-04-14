/** All known fetch error messages, per browser engine. */
const OFFLINE_ERROR_PATTERNS: ReadonlyArray<RegExp> = [
  /^Failed to fetch$/i,                              // Chrome, Edge, Brave (Chromium)
  /^NetworkError when attempting to fetch resource/i, // Firefox (Gecko) — full message
  /^Load failed$/i,                                  // Safari, iOS WebKit
  /^Network request failed$/i,                       // React Native / fetch polyfills
  /^Network Error$/i,                                // Axios wrapper
  /^Failed to load resource/i,                       // Some WebKit variants
  /^The Internet connection appears to be offline/i, // WKWebView (iOS apps)
  /^Could not connect to the server/i,               // Capacitor / Cordova WebView
];

/**
 * Checks if a TypeError came from a genuine network-level failure
 * as opposed to a CORS error, server error, or app logic error.
 *
 * Strategy:
 * 1. Exact pattern match against known browser messages
 * 2. navigator.onLine as a SECONDARY signal only (not primary)
 * 3. Never match AbortError (user-cancelled requests)
 */
function isNetworkFetchError(error: unknown): boolean {
  if (!(error instanceof TypeError)) return false;

  // AbortError surfaces as TypeError in some environments — explicitly exclude it.
  // An aborted request is intentional, NOT a connectivity issue.
  if ("name" in error && error.name === "AbortError") return false;

  return OFFLINE_ERROR_PATTERNS.some((pattern) => pattern.test(error.message));
}

export class NetworkOfflineError extends Error {
  readonly isOffline = true;

  constructor(message = "No internet connection", options?: ErrorOptions) {
    super(message, options); // passes `cause` through ErrorOptions in ES2022+
    this.name = "NetworkOfflineError";
    // Required for correct instanceof checks when compiling to ES5
    Object.setPrototypeOf(this, NetworkOfflineError.prototype);
  }

  /**
   * Determines if an unknown error represents a network offline condition.
   *
   * Uses a layered detection strategy:
   *   Layer 1 — Already a typed NetworkOfflineError (fast path)
   *   Layer 2 — Pattern match on known browser error messages (most reliable)
   *   Layer 3 — navigator.onLine as corroborating signal (unreliable alone)
   *
   * navigator.onLine is intentionally NOT used as a standalone check because:
   *   - Chrome has bugs where it permanently returns false
   *   - Firefox/Safari spec says it MUST return true if "uncertain"
   *   - It returns false for local networks with no internet gateway
   */
  static isOfflineError(error: unknown): boolean {
    // Layer 1: fast path — already typed
    if (error instanceof NetworkOfflineError) return true;

    // Layer 2: error message pattern — most reliable signal
    if (isNetworkFetchError(error)) {
      return true;
    }

    // Layer 3: navigator.onLine as CORROBORATING evidence only.
    // Only trust it when COMBINED with the error being a TypeError,
    // because navigator.onLine = false is a strong (not definitive) signal.
    if (
      error instanceof TypeError &&
      typeof navigator !== "undefined" &&
      !navigator.onLine
    ) {
      return true;
    }

    return false;
  }

  /**
   * Converts any unknown error into a NetworkOfflineError if it represents
   * a connectivity failure, preserving the original as `cause`.
   */
  static fromCause(error: unknown): NetworkOfflineError {
    const message =
      error instanceof Error ? error.message : "No internet connection";
    return new NetworkOfflineError(message, {
      cause: error, // ES2022 ErrorOptions — preserved for debugging
    });
  }

  static wrapIfOffline(error: unknown): NetworkOfflineError | null {
    if (NetworkOfflineError.isOfflineError(error)) {
      return NetworkOfflineError.fromCause(error);
    }
    return null;
  }
}
