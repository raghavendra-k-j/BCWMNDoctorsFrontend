import { useRef } from "react";
import { Outlet } from "react-router";
import { WebAppContext } from "./context";
import { WebAppStore } from "./store";

/* 
A wrapper for patient app and admin app
*/

export async function clientLoader() {
    return null;
}

export function WebAppShell() {
    const storeRef = useRef<WebAppStore | null>(null);
    if (storeRef.current === null) {
        storeRef.current = new WebAppStore();
    }
    return (<WebAppContext.Provider value={storeRef.current}>
        <Outlet />
    </WebAppContext.Provider>);
}
