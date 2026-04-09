import { infoToast } from "@/ui/components/toast";
import type { TFunction } from "i18next";

/**
 * Reloads the current page with a toast notification.
 * Shows a brief "Reloading Page..." message before reloading to give user feedback.
 *
 * @param t - Translation function
 * @param delay - Delay in milliseconds before reload (default: 100ms)
 *
 * @example
 * // Basic usage
 * reloadPageWithToast(t);
 *
 * @example
 * // With custom delay
 * reloadPageWithToast(t, 200);
 */
export function reloadPageWithToast(t: TFunction, delay: number = 100): void {
    infoToast(t("actions.reloadPage"), {
        duration: 2000,
    });
    setTimeout(() => {
        window.location.reload();
    }, delay);
}
