import { ActiveMeetingIndicator, InAppMeetingLayout } from "@/features/admin/in-app-meeting";
import { AppBarUserProfile } from "@/features/session/components/app-user-profile";
import { BrandLogo } from "@/features/shared/components/branding/brand-logo";
import { Button } from "@/ui/components/button";
import { DialogHeader } from "@/ui/components/dialog";
import {
    Drawer,
    DrawerContent
} from "@/ui/components/drawer";
import { cn } from "@/ui/utils/cn";
import { DialogDescription, DialogTitle } from "@radix-ui/react-dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { Menu, X } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useMediaQuery } from "react-responsive";
import { Outlet, useLocation, useNavigate } from "react-router";
import { useSessionStore } from "../../session/context";
import { AdminLayoutContext, useAdminLayoutStore } from "./context";
import { AdminMenuList } from "./menu";
import { AdminLayoutStore } from "./store";
import styles from "./styles.module.css";
import Page from "@/features/admin-shell/layout/lock";


function AdminAppBar() {
    const sidebarStore = useAdminLayoutStore();
    return (
        <div className={cn("shadow-xs z-50 flex items-center justify-between px-4", styles.appbar)}>

            <div className="flex items-center gap-2">
                <Button
                    className="flex lg:hidden shadow-none"
                    variant="ghost"
                    onClick={() => sidebarStore.openDrawer()}
                >
                    <Menu className="size-5" />

                </Button>
                <BrandLogo
                    showImage={false}
                    whiteLogo={true}
                    textClassName="text-lg lg:text-xl"
                    imageClassName="h-7 w-auto"
                    hideText={false}
                />
            </div>
            {/* RIGHT SECTION - Active Meeting + Lock Page + Profile */}
            <div className="flex items-center gap-2 ml-auto p-0">
                <ActiveMeetingIndicator />
                <Page />
                <AppBarUserProfile isDarkBg={true} />
            </div>
        </div>);
}


function PersistentSidebar() {
    return (<aside className="h-full shadow-xs z-50 border-r border-[var(--admin-sidebar-border-color)] w-[var(--admin-sidebar-width)] min-w-[var(--admin-sidebar-width)] bg-[var(--admin-sidebar-bg)] hidden lg:flex flex-col overflow-y-auto">
        <AdminMenuList />
    </aside>);
}


function DrawerSidebar() {
    const sidebarStore = useAdminLayoutStore();
    return (
        <>
            <Observer>
                {() => (<Drawer
                    open={sidebarStore.isDrawerOpen}
                    onOpenChange={(open) => !open && sidebarStore.closeDrawer()}
                    direction="left">
                    <DrawerContent>
                        <DialogHeader className="px-4 py-2 border-b border-default flex flex-row items-center justify-between gap-2">
                            <div>
                                <DialogTitle className="text-lg font-bold mb-0">Menu</DialogTitle>
                                <VisuallyHidden>
                                    <DialogDescription>Admin navigation menu</DialogDescription>
                                </VisuallyHidden>
                            </div>
                            <Button
                                onClick={() => sidebarStore.closeDrawer()}
                                variant="ghost"
                                className="shadow-none">
                                <X className="size-5" />
                            </Button>
                        </DialogHeader>
                        <AdminMenuList />
                    </DrawerContent>
                </Drawer>)}
            </Observer>
        </>
    );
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

    return (<div className="flex flex-col h-full overflow-hidden">
        <AdminAppBar />
        <div className="flex flex-1 overflow-hidden relative">
            <Observer>
                {() => isMdUp ? <PersistentSidebar /> : store.isDrawerOpen ? <DrawerSidebar /> : null}
            </Observer>
            <Outlet />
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
        <InAppMeetingLayout>
            <AdminLayoutContext.Provider value={store}>
                <AdminLayoutInner />
            </AdminLayoutContext.Provider>
        </InAppMeetingLayout>
    );
}

