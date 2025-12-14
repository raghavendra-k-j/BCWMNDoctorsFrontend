export interface BuildRouteUrlOptions {
    pathParams?: Record<string, string | number>;
    queryParams?: Record<string, string | number | boolean | undefined | null>;
    ref?: string;
}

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
