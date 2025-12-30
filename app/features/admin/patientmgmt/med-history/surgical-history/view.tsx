import { useEffect, useMemo } from "react";
import { SurgicalHistoryContext } from "./context";
import { SurgicalHistoryStore } from "./store";

export default function SurgicalHistoryView() {
    const store = useMemo(() => new SurgicalHistoryStore(), []);

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    return (
        <SurgicalHistoryContext.Provider value={store}>
            <div className="p-4">
                <h1 className="text-xl font-bold">Surgical History</h1>
                <p className="text-gray-500 mt-2">Surgical history content will be displayed here.</p>
            </div>
        </SurgicalHistoryContext.Provider>
    );
}
