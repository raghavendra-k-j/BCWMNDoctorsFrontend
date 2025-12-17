import { useRef } from "react";
import { Outlet } from "react-router";
import { WebAppContext } from "./context";
import { WebAppStore } from "./store";
import { useReliableConnection } from "./use-reliable-connection";
import { OfflineOverlay } from "./offline-overlay";

/* 
A wrapper for patient app and admin app
*/

export async function clientLoader() {
    return null;
}

export function WebAppShell() {
    const storeRef = useRef<WebAppStore | null>(null);
    const connectionStatus = useReliableConnection();

    if (storeRef.current === null) {
        storeRef.current = new WebAppStore();
    }
    return (<WebAppContext.Provider value={storeRef.current}>
        {!connectionStatus.online && <OfflineOverlay />}
        <Outlet />
    </WebAppContext.Provider>);
}
