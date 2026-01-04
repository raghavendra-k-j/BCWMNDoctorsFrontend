/**
 * Patient Layout - Main layout with app bar, sidebar and content area
 */

import { useSessionStore } from "@/features/session/context";
import { useRef } from "react";
import { Outlet, useNavigate } from "react-router";
import { PatientAppBar } from "./appbar";
import { PatientLayoutContext } from "./context";
import { PatientSidebar } from "./sidebar";
import { PatientLayoutStore } from "./store";
import "./styles.module.css";

/** Inner layout structure */
function PatientLayoutInner() {
    return (
        <div className="flex flex-col h-full overflow-hidden">
            <PatientAppBar />
            <div className="flex flex-1 overflow-hidden">
                <PatientSidebar />
                <Outlet />
            </div>
        </div>
    );
}

/** Root layout with providers */
export default function PatientLayoutView() {
    const sessionStore = useSessionStore();
    const navigate = useNavigate();

    const storeRef = useRef<PatientLayoutStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new PatientLayoutStore({
            sessionStore: sessionStore,
            navigate: navigate,
        });
    }
    const store = storeRef.current;

    return (
        <PatientLayoutContext.Provider value={store}>
            <PatientLayoutInner />
        </PatientLayoutContext.Provider>
    );
}
