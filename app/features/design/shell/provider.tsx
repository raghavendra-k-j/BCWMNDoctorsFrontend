import { type ReactNode, useRef } from "react";
import { DesignContext } from "./context";
import { DesignStore } from "./store";

interface DesignProviderProps {
    children: ReactNode;
}

export function DesignProvider({ children }: DesignProviderProps) {
    const storeRef = useRef<DesignStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new DesignStore();
    }

    return (
        <DesignContext.Provider value={storeRef.current}>
            {children}
        </DesignContext.Provider>
    );
}

export { useDesignStore } from "./context";