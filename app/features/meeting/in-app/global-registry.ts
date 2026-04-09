/**
 * Global InAppMeetingStore Registry
 *
 * Provides a global reference to the active InAppMeetingStore instance.
 * This allows accessing the store from outside the React context (e.g., during session expiry).
 *
 * NOTE: This registry is managed by InAppMeetingLayout component.
 * The store is registered when the layout mounts and unregistered when it unmounts.
 */

import type { InAppMeetingStore } from "./store";

let globalInAppMeetingStore: InAppMeetingStore | null = null;

/**
 * Get the globally registered InAppMeetingStore instance.
 * Returns null if no store is currently registered (e.g., outside of admin layout).
 */
export function getGlobalInAppMeetingStore(): InAppMeetingStore | null {
    return globalInAppMeetingStore;
}

/**
 * Register or unregister the InAppMeetingStore in the global registry.
 * Called by InAppMeetingLayout when it mounts/unmounts.
 *
 * @param store - The store instance to register, or null to unregister
 */
export function setGlobalInAppMeetingStore(store: InAppMeetingStore | null) {
    globalInAppMeetingStore = store;
}
