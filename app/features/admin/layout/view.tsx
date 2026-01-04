/**
 * Admin Layout - Main layout with app bar, sidebar and content area
 */

import { InAppMeetingLayout } from "@/features/meeting/in-app";
import { useSessionStore } from "@/features/session/context";
import { GlobalTranscriberProvider } from "@/features/transcribe";
import { useRef } from "react";
import { Outlet, useNavigate } from "react-router";
import { AdminAppBar } from "./appbar";
import { AdminLayoutContext } from "./context";
import { AdminSidebar } from "./sidebar";
import { AdminLayoutStore } from "./store";

/** Inner layout structure */
function AdminLayoutInner() {
    return (
        <div className="flex flex-col h-full overflow-hidden">
            <AdminAppBar />
            <div className="flex flex-1 overflow-hidden">
                <AdminSidebar />
                <Outlet />
            </div>
        </div>
    );
}

/** Root layout with providers */
export default function AdminLayoutView() {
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
        <GlobalTranscriberProvider>
            <InAppMeetingLayout>
                <AdminLayoutContext.Provider value={store}>
                    <AdminLayoutInner />
                </AdminLayoutContext.Provider>
            </InAppMeetingLayout>
        </GlobalTranscriberProvider>
    );
}
