import { serverFileUrl } from "@/infra/api/server-file";
import { useEffect, useState } from "react";

/**
 * Hook to manage the display URL for an image.
 * Handles both File objects (creates object URL) and string URLs (uses serverFileUrl).
 * Properly revokes object URLs on cleanup/change to prevent memory leaks.
 * 
 * @param image - File object, server file path string, or null
 * @returns The display URL string or null
 */
export function useDisplayUrl(image: File | string | null): string | null {
    const [objectUrl, setObjectUrl] = useState<string | null>(null);

    useEffect(() => {
        if (image instanceof File) {
            const url = URL.createObjectURL(image);
            setObjectUrl(url);
            return () => {
                URL.revokeObjectURL(url);
            };
        } else {
            setObjectUrl(null);
        }
    }, [image]);

    if (image instanceof File) {
        return objectUrl;
    }

    if (typeof image === "string") {
        return serverFileUrl(image);
    }

    return null;
}

/**
 * Hook variant that also tracks pending state.
 * Used when the component needs to show a "pending" indicator for unsaved changes.
 * 
 * @param image - File object, server file path string, or null
 * @param isPendingExplicit - Whether to show pending state for string URLs
 * @returns Object with displayUrl and isPending flag
 */
export function useDisplayUrlWithPending(
    image: File | string | null,
    isPendingExplicit: boolean
): { displayUrl: string | null; isPending: boolean } {
    const [objectUrl, setObjectUrl] = useState<string | null>(null);

    useEffect(() => {
        if (image instanceof File) {
            const url = URL.createObjectURL(image);
            setObjectUrl(url);
            return () => {
                URL.revokeObjectURL(url);
            };
        } else {
            setObjectUrl(null);
        }
    }, [image]);

    if (image instanceof File) {
        return { displayUrl: objectUrl, isPending: true };
    }

    if (typeof image === "string") {
        return { displayUrl: serverFileUrl(image), isPending: isPendingExplicit };
    }

    return { displayUrl: null, isPending: false };
}
