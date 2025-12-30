import { useEffect, useMemo } from "react";
import { FamilyHistoryContext } from "./context";
import { FamilyHistoryStore } from "./store";

export default function FamilyHistoryView() {
    const store = useMemo(() => new FamilyHistoryStore(), []);

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    return (
        <FamilyHistoryContext.Provider value={store}>
            <div className="p-4">
                <h1 className="text-xl font-bold">Family History</h1>
                <p className="text-gray-500 mt-2">Family history content will be displayed here.</p>
            </div>
        </FamilyHistoryContext.Provider>
    );
}
