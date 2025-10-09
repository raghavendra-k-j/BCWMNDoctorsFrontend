import { useRef } from "react";
import { Outlet } from "react-router";
import { SessionProvider } from "../session/provider";
import { AppContext } from "./context";
import { AppStore } from "./store";
import type { Route } from "./+types/shell";

export async function clientLoader(props: Route.LoaderArgs) {
    return null;
}

export default function AppShell() {
    const storeRef = useRef<AppStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new AppStore();
    }
    return (
        <AppContext.Provider value={storeRef.current}>
            <SessionProvider>
                <Outlet />
            </SessionProvider>
        </AppContext.Provider>
    );
}