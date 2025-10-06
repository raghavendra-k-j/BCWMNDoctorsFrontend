import { useRef } from "react";
import { Outlet } from "react-router";
import { WebAppStore } from "./store";
import { WebAppContext, useWebAppStore } from "./context";

export async function clientLoader() {
    // This ensures the webapp shell and all its nested routes
    // are handled client-side only, preventing server-side rendering
    return null;
}

function WebAppInner() {
    const store = useWebAppStore();
    return (<Outlet />);
}

export function WebAppShell() {
    const storeRef = useRef<WebAppStore | null>(null);
    if (storeRef.current === null) {
        storeRef.current = new WebAppStore();
    }
    return (<WebAppContext.Provider value={storeRef.current}>
        <WebAppInner />
    </WebAppContext.Provider>);
}
