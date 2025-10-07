import { type ReactNode } from "react";
import { DesignContext } from "./context";
import { DesignStore } from "./store";

interface DesignProviderProps {
    children: ReactNode;
}

export function DesignProvider({ children }: DesignProviderProps) {
    const store = new DesignStore();

    return (
        <DesignContext.Provider value={store}>
            {children}
        </DesignContext.Provider>
    );
}