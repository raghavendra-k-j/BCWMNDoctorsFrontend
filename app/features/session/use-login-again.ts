import { useSessionStore } from "@/features/session/context";
import { getLoginPageRoute } from "@/features/shared/routes/shared-routes";
import { getSiteHomePath } from "@/features/shared/utils/site-nav-utils";
import { useCallback } from "react";
import { useNavigate } from "react-router";

/** Logs out the current user and navigates to their appropriate login page. */
export function useLoginAgain(): () => void {
    const sessionStore = useSessionStore();
    const navigate = useNavigate();

    return useCallback(() => {
        const userType = sessionStore.isLoggedIn ? sessionStore.currentUser.userType : null;

        if (sessionStore.isLoggedIn) sessionStore.logout();

        navigate(userType ? getLoginPageRoute(userType) : getSiteHomePath());
    }, [sessionStore, navigate]);
}
