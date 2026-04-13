import { logger } from "@/core/utils/logger";
import { getSavedAuthToken, me } from "@/domain/auth/services/auth-service";
import { ApiError } from "@/infra/api/api-error";
import { Center } from "@/ui/components/center";
import { Spinner } from "@/ui/components/spinner";
import { useEffect, useMemo, useState } from "react";
import { SessionContext } from "./context";
import { SessionStore } from "./store";
import { useAuthMonitor } from "./use-auth-monitor";

export function SessionProvider({ children }: { children: React.ReactNode }) {
    const [isLoading, setIsLoading] = useState(true);

    const store = useMemo(() => new SessionStore(), []);
    const { SessionExpiredDialogComponent, showSessionExpired } = useAuthMonitor(store);

    // Mount / unmount the store
    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    // Bootstrap session from saved auth token
    useEffect(() => {
        const controller = new AbortController();

        (async () => {
            let savedAuth: Awaited<ReturnType<typeof getSavedAuthToken>> = null;
            try {
                savedAuth = await getSavedAuthToken();
                if (controller.signal.aborted) return;

                // No saved token — nothing to restore
                if (!savedAuth) return;

                store.updateSession({ authToken: savedAuth.authToken });

                const currentUser = (await me({ signal: controller.signal })).getOrThrow();
                if (controller.signal.aborted) return;

                store.updateSession({ currentUser });
            } catch (error) {
                if (controller.signal.aborted) return;

                if (error instanceof ApiError && error.statusCode === 401) {
                    logger.warn("Unauthorized (401) during session init — showing expiry dialog");
                    showSessionExpired(savedAuth?.userType ?? null, error);
                } else {
                    logger.error("Session init error (non-401), keeping shell:", error);
                }
            } finally {
                if (!controller.signal.aborted) setIsLoading(false);
            }
        })();

        return () => controller.abort();
    }, [store, showSessionExpired]);

    if (isLoading) {
        return (
            <Center className="h-full w-full">
                <Spinner />
            </Center>
        );
    }

    return (
        <SessionContext.Provider value={store}>
            <SessionExpiredDialogComponent />
            {children}
        </SessionContext.Provider>
    );
}
