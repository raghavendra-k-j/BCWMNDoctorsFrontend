import { useRef } from "react";
import { SessionContext } from "./context";
import { SessionStore } from "./store";

export function SessionProvider({ children }: { children: React.ReactNode }) {
    const storeRef = useRef<SessionStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new SessionStore();
    }

    return (
        <SessionContext.Provider value={storeRef.current}>
            {children}
        </SessionContext.Provider>
    );
}