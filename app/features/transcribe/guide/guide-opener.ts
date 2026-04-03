let openGuideCallback: (() => void) | null = null;

/**
 * Register a callback to open the speaking guide dialog.
 * Returns an unregister function — call it on component unmount.
 */
export function registerGuideOpener(cb: () => void): () => void {
    openGuideCallback = cb;
    return () => {
        if (openGuideCallback === cb) {
            openGuideCallback = null;
        }
    };
}

/**
 * Open the speaking guide dialog (safe to call from anywhere, e.g. a toast action).
 */
export function openSpeakingGuide(): void {
    openGuideCallback?.();
}
