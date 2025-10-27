import { useRef } from "react";
import { Outlet } from "react-router";
import { SiteContext } from "./context";
import { SiteStore } from "./store";

export default function SiteShell() {
    const storeRef = useRef<SiteStore | null>(null);
    if (storeRef.current === null) {
        storeRef.current = new SiteStore();
    }
    const store = storeRef.current;
    return (<SiteContext.Provider value={store}>
        <Outlet />
    </SiteContext.Provider>);
}