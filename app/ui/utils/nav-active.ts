interface NavActiveParams {
    currentPath: string;
    currentQuery: URLSearchParams;
    targetPath: string;
    targetQuery?: Record<string, string>;
    exact?: boolean;
}

function isNavActive({
    currentPath,
    currentQuery,
    targetPath,
    targetQuery = {},
    exact = true,
}: NavActiveParams): boolean {
    if (exact) {
        if (currentPath !== targetPath) return false;
    } else {
        if (!currentPath.startsWith(targetPath)) return false;
    }

    // Still check required query params
    for (const [key, value] of Object.entries(targetQuery)) {
        if (currentQuery.get(key) !== value) return false;
    }
    return true;
}
