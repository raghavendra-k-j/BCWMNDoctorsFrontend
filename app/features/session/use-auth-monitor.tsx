import { logger } from "@/core/utils/logger";
import { clearSavedAuthDetails, me } from "@/domain/auth/services/auth-service";
import { UserType } from "@/domain/common/models/user-type";
import { ApiError } from "@/infra/api/api-error";
import { AUTH_REVALIDATE_INTERVAL_MS } from "@/features/shared/const/auth-const";
import { getLoginPageRoute } from "@/features/shared/routes/shared-routes";
import { siteHomeRoute } from "@/features/shared/routes/site-routes";
import { getGlobalInAppMeetingStore } from "@/features/meeting/in-app";
import { SessionExpiredDialog } from "./session-expired-dialog";
import { getSessionExpiryDialogData, type SessionExpiryDialogData } from "./session-expiry";
import type { SessionStore } from "./store";
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";

interface UseAuthMonitorReturn {
    SessionExpiredDialogComponent: () => React.ReactElement;
    showSessionExpired: (userType: UserType | null, error: ApiError | null) => void;
}

/**
 * Periodically revalidates the session by calling the `me` API.
 *
 * - Only runs when a user is logged in.
 * - On 401: shows the session-expired dialog and halts further checks.
 * - On non-401 errors: logs a warning but keeps the session active (transient network blip).
 * - Timer stops automatically on logout or unmount.
 *
 * @param store - The SessionStore instance.
 */
export function useAuthMonitor(store: SessionStore): UseAuthMonitorReturn {
    const navigate = useNavigate();
    const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const [dialogData, setDialogData] = useState<SessionExpiryDialogData | null>(null);
    const [userTypeToRedirect, setUserTypeToRedirect] = useState<UserType | null>(null);

    const showSessionExpired = useCallback((userType: UserType | null, error: ApiError | null) => {
        // Clear persisted auth immediately so refresh/reopen skips the stale-session dialog.
        clearSavedAuthDetails();

        setUserTypeToRedirect(userType);
        setDialogData(getSessionExpiryDialogData(error));

        // Stop periodic checks — no longer needed
        if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
        }
    }, []);

    const handleDialogConfirm = useCallback(async () => {
        const inAppStore = getGlobalInAppMeetingStore();

        if (inAppStore?.isOpen) {
            inAppStore.close(); // Close window first (prevents post-call screen)
            try {
                await inAppStore.leaveActiveCall();
            } catch (error) {
                logger.warn("Failed to leave active call during session expiry:", error);
            }
        }

        store.logout();

        const redirectRoute = userTypeToRedirect
            ? getLoginPageRoute(userTypeToRedirect)
            : siteHomeRoute;
        navigate(redirectRoute, { replace: true });

        setDialogData(null);
        setUserTypeToRedirect(null);
    }, [store, userTypeToRedirect, navigate]);

    // Periodic session revalidation — runs only while logged in
    useEffect(() => {
        if (!store.isLoggedIn) return;

        timerRef.current = setInterval(async () => {
            try {
                const result = await me({});
                if (!result.isError()) return; // Still valid — nothing to do

                const error = result.getError();

                if (error instanceof ApiError && error.statusCode === 401) {
                    showSessionExpired(resolveUserType(store), error);
                } else {
                    logger.warn("Auth revalidation failed (non-401):", error);
                }
            } catch (error) {
                logger.warn("Auth revalidation unexpected error:", error);
            }
        }, AUTH_REVALIDATE_INTERVAL_MS);

        return () => {
            if (timerRef.current) {
                clearInterval(timerRef.current);
                timerRef.current = null;
            }
        };
    }, [store.isLoggedIn, store.isAdminLoggedIn, store.isPatientLoggedIn, store, showSessionExpired]);

    const SessionExpiredDialogComponent = useCallback(() => (
        <SessionExpiredDialog
            open={dialogData !== null}
            reason={dialogData?.reason ?? "generic"}
            timeoutMinutes={dialogData?.timeoutMinutes ?? null}
            onConfirm={handleDialogConfirm}
        />
    ), [dialogData, handleDialogConfirm]);

    return { SessionExpiredDialogComponent, showSessionExpired };
}

/** Resolves the logged-in user's type from the store for redirect targeting. */
function resolveUserType(store: SessionStore): UserType | null {
    if (store.isAdminLoggedIn)   return UserType.STAFF;
    if (store.isPatientLoggedIn) return UserType.PATIENT;
    return null;
}
