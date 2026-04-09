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

    // Initialize Store
    const store = useMemo(() => new SessionStore(), []);

    // Auth revalidation — periodically checks if session is still valid
    const { SessionExpiredDialogComponent } = useAuthMonitor(store);

    // Store Lifecycle
    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    // Initialize Session
    useEffect(() => {
        const controller = new AbortController();
        (async () => {
            try {
                // Get saved auth token
                const savedAuth = await getSavedAuthToken();
                if (controller.signal.aborted) return;

                // No Auth Token, Nothing to do
                if (!savedAuth) {
                    setIsLoading(false);
                    return;
                }

                // Update the Auth Token to Session
                store.updateSession({ authToken: savedAuth.authToken });

                // Fetch User From Server
                const currentUser = (await me({ signal: controller.signal })).getOrThrow();
                if (controller.signal.aborted) return;

                // Update the User to Session
                store.updateSession({ currentUser });
            }
            catch (error) {
                // Error in session initialization, only logout on 401 errors
                if (!controller.signal.aborted) {
                    if (error instanceof ApiError && error.statusCode === 401) {
                        logger.warn("Unauthorized (401), clearing session");
                        store.logout();
                    } else {
                        logger.error("Session initialization error (non-401), keeping session:", error);
                    }
                }
            }
            finally {
                // Set loading to false
                if (!controller.signal.aborted) {
                    setIsLoading(false);
                }
            }
        })();

        return () => controller.abort();
    }, [store]);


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