import { getAdminHomePath } from "@/features/shared/utils/auth-nav-util";
import { useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import { useSessionStore } from "../../session/context";
import { StaffLoginContext, StaffLoginStore } from "./store";
import StaffLoginView from "./view";

export default function StaffLoginPage() {
    const storeRef = useRef<StaffLoginStore | null>(null);
    const sessionStore = useSessionStore();
    const navigate = useNavigate();

    useEffect(() => {
        if (sessionStore.isAdminLoggedIn) {
            navigate(getAdminHomePath());
        }
    }, [sessionStore.isAdminLoggedIn, navigate]);

    if (!storeRef.current) {
        storeRef.current = new StaffLoginStore({
            sessionStore: sessionStore,
            navigate: navigate,
        });
    }

    return (
        <StaffLoginContext.Provider value={storeRef.current}>
            <StaffLoginView />
        </StaffLoginContext.Provider>
    );
}