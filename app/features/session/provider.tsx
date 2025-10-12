import { useEffect, useRef, useState } from "react";
import { SessionContext } from "./context";
import { SessionStore } from "./store";
import { getSavedAuthRes } from "@/domain/auth/services/auth-service";
import { Center } from "@/ui/components/center";
import { Spinner } from "@/ui/components/spinner";

export function SessionProvider({ children }: { children: React.ReactNode }) {
    const [isLoading, setIsLoading] = useState(true);
    const storeRef = useRef<SessionStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new SessionStore();
    }
    useEffect(() => {
        const initializeSession = async () => {
            try {
                const savedAuthRes = await getSavedAuthRes();
                if (savedAuthRes && storeRef.current) {
                    storeRef.current.updateSession({
                        currentUser: savedAuthRes.currentUser,
                        authToken: savedAuthRes.authToken
                    });
                }
                else {
                    console.log("No saved auth response found.");
                }
            } catch (error) {
                console.error("Failed to initialize session:", error);
            } finally {
                setIsLoading(false);
            }
        };
        initializeSession();
    }, []);

    if (isLoading) {
        return (<Center><Spinner /></Center>);
    }

    return (
        <SessionContext.Provider value={storeRef.current}>
            {children}
        </SessionContext.Provider>
    );
}