import { useAppStore } from "@/features/app-shell/context";
import { AppbarUserProfile } from "@/features/session/components/profile-menu";
import { Button } from "@/ui/components/button";
import { BrandLogo } from "@/ui/kit/branding/brand-logo";
import { getAdminHomePath } from "@/ui/utils/auth-nav-util";
import { Menu } from "lucide-react";
import { useEffect, useRef } from "react";
import { useMediaQuery } from "react-responsive";
import { Link, Outlet, useLocation, useNavigate } from "react-router";
import { useSessionStore } from "../../session/context";
import { AdminLayoutContext, useAdminLayoutStore } from "./admin-layout-context";
import { AdminLayoutSidebar } from "./admin-layout-sidebar";
import { AdminLayoutStore } from "./admin-layout-store";
import styles from "./admin-layout.module.css";

function AppBar() {
    const layoutStore = useAdminLayoutStore();
    return (<div className="bg-surface z-50 border-b border-default shadow-sm min-h-13 h-13 px-3 py-1 flex flex-row justify-between items-center">
        <div className="flex flex-row items-center gap-3">
            <Button
                className="flex md:hidden"
                variant="ghost"
                size="icon"
                onClick={layoutStore.toggleDrawer}
            >
                <Menu className="size-5" />
            </Button>
            <Link to={getAdminHomePath()}>
                <BrandLogo
                    imageClassName="h-8 w-auto"
                    textClassName="text-lg lg:text-xl"
                />
            </Link>
        </div>
        <AppbarUserProfile />
    </div>);
}

function AdminLayoutInner() {
    const store = useAdminLayoutStore();
    const location = useLocation();

    // Close drawer on navigation
    useEffect(() => {
        store.closeDrawer();
    }, [location.pathname]);

    // Close drawer on Escape key
    useEffect(() => {
        if (!store.isDrawerOpen) return;
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                store.closeDrawer();
            }
        };
        window.addEventListener("keydown", handleEscape);
        return () => window.removeEventListener("keydown", handleEscape);
    }, [store.isDrawerOpen]);

    // Close drawer when screen size changes to desktop (768px and up)
    const isMdUp = useMediaQuery({ minWidth: 768 });
    useEffect(() => {
        if (isMdUp && store.isDrawerOpen) {
            store.closeDrawer();
        }
    }, [isMdUp, store.isDrawerOpen]);

    return (<div className={styles.rootLayout}>
        <AppBar />
        <div className={styles.layoutContainer}>
            <AdminLayoutSidebar />
            <div className={styles.contentArea}>
                <main className={styles.mainContent}>
                    <Outlet />
                </main>
            </div>
        </div>
    </div>);
}


export function AdminLayout() {
    const sessionStore = useSessionStore();
    const navigate = useNavigate();
    const storeRef = useRef<AdminLayoutStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new AdminLayoutStore({
            sessionStore: sessionStore,
            navigate: navigate,
        });
    }
    const store = storeRef.current;


    return (
        <AdminLayoutContext.Provider value={store}>
            <AdminLayoutInner />
        </AdminLayoutContext.Provider>
    );
}