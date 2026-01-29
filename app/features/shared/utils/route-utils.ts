export interface BuildRouteUrlOptions {
    pathParams?: Record<string, string | number>;
    queryParams?: Record<string, string | number | boolean | undefined | null>;
    ref?: string;
}

/**
 * Constructs a fully qualified URL by replacing path parameters and appending query string.
 *
 * @param route - The base route pattern (e.g., "/users/:id")
 * @param options - Configuration object for path params, query params, and ref
 * @returns The constructed URL string
 *
 * @example
 * buildRouteUrl("/users/:id", {
 *   pathParams: { id: 123 },
 *   queryParams: { sort: "asc" },
 *   ref: "dashboard"
 * }) // returns "/users/123?sort=asc&ref=dashboard"
 */
export function buildRouteUrl(route: string, options?: BuildRouteUrlOptions): string {
    let result = route;

    if (options?.pathParams) {
        for (const [key, value] of Object.entries(options.pathParams)) {
            result = result.replace(`:${key}`, String(value));
        }
    }

    const queryEntries: [string, string][] = [];

    if (options?.queryParams) {
        for (const [key, value] of Object.entries(options.queryParams)) {
            if (value !== undefined && value !== null) {
                queryEntries.push([key, String(value)]);
            }
        }
    }

    if (options?.ref) {
        queryEntries.push(['ref', options.ref]);
    }

    if (queryEntries.length > 0) {
        const queryString = queryEntries
            .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
            .join('&');

        result += result.includes('?') ? `&${queryString}` : `?${queryString}`;
    }

    return result;
}

/** @deprecated Use `buildRouteUrl` instead. */
export function replaceRouteParams(
    route: string,
    pathParams: Record<string, string>,
    options?: { ref?: string; queryParams?: Record<string, string | number | boolean> }
): string {
    return buildRouteUrl(route, {
        pathParams,
        queryParams: options?.queryParams,
        ref: options?.ref,
    });
}

/**
 * Retrieves the redirect path from URL search parameters, with a fallback.
 * It checks for the 'redirect' parameter.
 * Only allows relative paths (starting with /) to prevent open redirect vulnerabilities.
 * 
 * @param searchParams - The URLSearchParams from the current location
 * @param fallbackPath - The path to return if no valid redirect param is found
 * Code Review: COMPLETED
 */
export function getRedirectPath(
    searchParams: URLSearchParams,
    fallbackPath: string
): string {
    const redirect = searchParams.get("redirect");

    // Ensure it's a relative path and not protocol-relative (//) to avoid open redirects
    if (redirect && redirect.startsWith("/") && !redirect.startsWith("//")) {
        return redirect;
    }

    return fallbackPath;
}
