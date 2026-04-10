import { logger } from "@/core/utils/logger";
import { me } from "@/domain/auth/services/auth-service";
import { UserType } from "@/domain/common/models/user-type";
import { ApiError } from "@/infra/api/api-error";
import { AUTH_REVALIDATE_INTERVAL_MS } from "@/features/shared/const/auth-const";
import { getLoginPageRoute } from "@/features/shared/routes/shared-routes";
import { siteHomeRoute } from "@/features/shared/routes/site-routes";
import { getGlobalInAppMeetingStore } from "@/features/meeting/in-app";
import { SessionExpiredDialog } from "./session-expired-dialog";
import type { SessionStore } from "./store";
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";

interface UseAuthMonitorReturn {
    SessionExpiredDialogComponent: () => React.ReactElement;
}

/**
 * Periodically revalidates the session by calling the `me` API.
 *
 * Behavior:
 * - Only runs when a user is logged in
 * - On 401 (session expired): Shows a dialog and waits for user confirmation
 * - User clicks "Log In Again" → end meeting → logout → redirect to appropriate login page
 * - On non-401 errors: Logs a warning but keeps session active (could be network blip)
 * - Timer auto-stops on logout or component unmount
 *
 * @param store - The SessionStore instance
 * @returns Object containing SessionExpiredDialogComponent to render
 */
export function useAuthMonitor(store: SessionStore): UseAuthMonitorReturn {
    const navigate = useNavigate();
    const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [userTypeToRedirect, setUserTypeToRedirect] = useState<UserType | null>(null);

    /**
     * Handle session expiration - capture user type and show dialog
     */
    const handleSessionExpired = useCallback((userType: UserType | null) => {
        setUserTypeToRedirect(userType);
        setIsDialogOpen(true);

        // Stop the timer - no need to keep checking
        if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
        }
    }, []);

    /**
     * Handle dialog confirm - end meeting, logout and redirect to appropriate login page
     */
    const handleDialogConfirm = useCallback(async () => {
        const inAppStore = getGlobalInAppMeetingStore();

        // End any active meeting before logging out
        if (inAppStore && inAppStore.isOpen) {
            // Close the in-app meeting window first (prevents post-call from showing)
            inAppStore.close();

            try {
                // Leave the active call if one exists (ends meeting for doctor, leaves for patient)
                await inAppStore.leaveActiveCall();
            } catch (error) {
                logger.warn("Failed to leave active call during session expiry:", error);
            }
        }

        // Logout (clears store + cookies)
        store.logout();

        // Redirect to the correct login page based on user type
        const redirectRoute = userTypeToRedirect
            ? getLoginPageRoute(userTypeToRedirect)
            : siteHomeRoute;
        navigate(redirectRoute, { replace: true });

        // Close dialog and reset state
        setIsDialogOpen(false);
        setUserTypeToRedirect(null);
    }, [store, userTypeToRedirect, navigate]);

    /**
     * Close dialog on component unmount (cleanup)
     */
    useEffect(() => {
        return () => {
            if (isDialogOpen) {
                setIsDialogOpen(false);
                setUserTypeToRedirect(null);
            }
        };
    }, [isDialogOpen]);

    /**
     * Set up periodic session revalidation
     */
    useEffect(() => {
        // Only run timer if user is logged in
        if (!store.isLoggedIn) {
            return;
        }

        timerRef.current = setInterval(async () => {
            try {
                const result = await me({});

                if (result.isError()) {
                    const error = result.getError();

                    // Session expired - show dialog
                    if (error instanceof ApiError && error.statusCode === 401) {
                        // Determine user type using public API
                        let userType: UserType | null = null;
                        if (store.isAdminLoggedIn) {
                            userType = UserType.STAFF;
                        } else if (store.isPatientLoggedIn) {
                            userType = UserType.PATIENT;
                        }

                        handleSessionExpired(userType);
                    } else {
                        // Non-401 error - log warning but don't disrupt session
                        logger.warn("Auth revalidation failed (non-401):", error);
                    }
                }
                // Success — session is still valid, do nothing
            } catch (error) {
                // Unexpected error - log warning but don't disrupt session
                logger.warn("Auth revalidation unexpected error:", error);
            }
        }, AUTH_REVALIDATE_INTERVAL_MS);

        // Cleanup: stop timer on unmount or when user logs out
        return () => {
            if (timerRef.current) {
                clearInterval(timerRef.current);
                timerRef.current = null;
            }
        };
    }, [store.isLoggedIn, store.isAdminLoggedIn, store.isPatientLoggedIn, store, handleSessionExpired]);

    /**
     * Memoized dialog component
     */
    const SessionExpiredDialogComponent = useCallback(() => {
        return (
            <SessionExpiredDialog
                open={isDialogOpen}
                onConfirm={handleDialogConfirm}
            />
        );
    }, [isDialogOpen, handleDialogConfirm]);

    return {
        SessionExpiredDialogComponent,
    };
}
