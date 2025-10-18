export function replaceRouteParams(route: string, params: Record<string, string>): string {
    let result = route;
    for (const [key, value] of Object.entries(params)) {
        result = result.replace(`:${key}`, value);
    }
    return result;
}