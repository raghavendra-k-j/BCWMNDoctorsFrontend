import React from "react";
import { SettingsContext } from "./context";
import { SettingsStore } from "./store";

export default function SettingsPage() {
    const storeRef = React.useRef<SettingsStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new SettingsStore();
    }

    return (
        <SettingsContext.Provider value={storeRef.current}>
            <div>Settings Page</div>
        </SettingsContext.Provider>
    );
}