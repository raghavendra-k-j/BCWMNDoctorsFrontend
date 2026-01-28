import type { NavigateFunction } from "react-router";

/**
 * Navigates back if history exists (length > 1), otherwise redirects to the fallback path.
 * Use this for "Back" buttons to ensure the user isn't stuck if they opened the page directly.
 * Code Review: COMPLETED
 */
export function navigateBackOrFallback(navigate: NavigateFunction, fallbackPath: string) {
    if (window.history.length > 1) {
        navigate(-1);
    } else {
        navigate(fallbackPath, { replace: true });
    }
}
