import { useRef } from "react";
import { Outlet } from "react-router";
import { SiteStore } from "./store";
import { SiteContext, useSiteStore } from "./context";
import { Header } from "./components/header";
import { Footer } from "./components/footer";


function SiteInner() {
    const store = useSiteStore();
    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-1">
                <Outlet />
            </main>
            <Footer />
        </div>
    );
}

export function SiteShell() {
    const storeRef = useRef<SiteStore | null>(null);
    if (storeRef.current === null) {
        storeRef.current = new SiteStore();
    }
    return (<SiteContext.Provider value={storeRef.current}>
        <SiteInner />
    </SiteContext.Provider>);
}