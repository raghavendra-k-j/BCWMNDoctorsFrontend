import { logger } from "@/core/utils/logger";
import { getSavedAuthToken, me } from "@/domain/auth/services/auth-service";
import { Center } from "@/ui/components/center";
import { Spinner } from "@/ui/components/spinner";
import { useEffect, useRef, useState } from "react";
import { SessionContext } from "./context";
import { SessionStore } from "./store";

export function SessionProvider({ children }: { children: React.ReactNode }) {
    logger.debug("SessionProvider: Rendering");

    const [isLoading, setIsLoading] = useState(true);

    // Create store instance once
    const storeRef = useRef<SessionStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new SessionStore();
    }
    const store = storeRef.current;

    // Mount/unmount store
    useEffect(() => {
        logger.debug("SessionProvider: Mounting store");
        store.mount();

        return () => {
            logger.debug("SessionProvider: Unmounting store");
            store.unmount();
        };
    }, [store]);

    // Initialize session
    useEffect(() => {
        const controller = new AbortController();

        (async () => {
            try {
                const savedAuth = await getSavedAuthToken();
                if (controller.signal.aborted) return;

                if (!savedAuth) {
                    setIsLoading(false);
                    return;
                }

                store.updateSession({ authToken: savedAuth.authToken });

                const userResult = await me({ userType: savedAuth.userType });
                if (controller.signal.aborted) return;

                if (userResult.isData()) {
                    store.updateSession({ currentUser: userResult.getData() });
                } else {
                    logger.warn("Failed to fetch user, clearing session");
                    store.logout();
                }
            } catch (error) {
                if (!controller.signal.aborted) {
                    logger.error("Session initialization error:", error);
                    store.logout();
                }
            } finally {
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
            {children}
        </SessionContext.Provider>
    );
}