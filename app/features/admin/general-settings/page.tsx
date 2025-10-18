import { useRef } from "react";
import { GeneralSettingsContext } from "./context";
import { GeneralSettingsStore } from "./store";

export default function GeneralSettingsPage() {
    const storeRef = useRef<GeneralSettingsStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new GeneralSettingsStore();
    }

    return (
        <GeneralSettingsContext.Provider value={storeRef.current}>
            <PageInner />
        </GeneralSettingsContext.Provider>
    );
}

function PageInner() {
    return (
        <div>
            Main Content of the page
        </div>
    );
}