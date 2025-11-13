import { logger } from "@/core/utils/logger";
import { Center } from "@/ui/components/center";
import { Spinner } from "@/ui/components/spinner";
import { useEffect, useRef, useState } from "react";
import { SessionContext } from "./context";
import { SessionStore } from "./store";
import { getSavedAuthDetails } from "@/domain/auth/services/auth-service";

export function SessionProvider({ children }: { children: React.ReactNode }) {
    const [isLoading, setIsLoading] = useState(true);
    const storeRef = useRef<SessionStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new SessionStore();
    }
    const store = storeRef.current;
    useEffect(() => {
        const initializeSession = async () => {
            try {
                const savedAuthDetails = await getSavedAuthDetails();
                if (savedAuthDetails) {
                    store.updateSession({
                        currentUser: savedAuthDetails.currentUser,
                        authToken: savedAuthDetails.authToken
                    });
                }
                else {
                    logger.info("No saved auth details found.");
                }
            } catch (error) {
                logger.error("Failed to initialize session:", error);
            } finally {
                setIsLoading(false);
            }
        };
        initializeSession();
    }, [store]);

    if (isLoading) {
        return (<Center><Spinner /></Center>);
    }

    return (
        <SessionContext.Provider value={store}>
            {children}
        </SessionContext.Provider>
    );
}