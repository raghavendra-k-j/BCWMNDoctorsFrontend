import type { NavigateFunction } from "react-router";

/**
 * Navigates back if history exists (length > 1), otherwise redirects to the fallback path.
 */
export function navigateBackOrFallback(navigate: NavigateFunction, fallbackPath: string) {
    if (window.history.length > 1) {
        navigate(-1);
    } else {
        navigate(fallbackPath, { replace: true });
    }
}
