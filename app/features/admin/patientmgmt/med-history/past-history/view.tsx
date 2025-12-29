import { useEffect, useMemo } from "react";
import { PastHistoryContext } from "./context";
import { PastHistoryStore } from "./store";

export default function PastHistoryView() {
    const store = useMemo(() => new PastHistoryStore(), []);

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    return (
        <PastHistoryContext.Provider value={store}>
            <div className="p-4">
                <h1 className="text-xl font-bold">Past History</h1>
                <p className="text-gray-500 mt-2">Past history content will be displayed here.</p>
            </div>
        </PastHistoryContext.Provider>
    );
}
