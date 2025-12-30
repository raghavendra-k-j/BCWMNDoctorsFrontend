import { useEffect, useMemo } from "react";
import { PersonalHistoryContext } from "./context";
import { PersonalHistoryStore } from "./store";

export default function PersonalHistoryView() {
    const store = useMemo(() => new PersonalHistoryStore(), []);

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    return (
        <PersonalHistoryContext.Provider value={store}>
            <div className="p-4">
                <h1 className="text-xl font-bold">Personal History</h1>
                <p className="text-gray-500 mt-2">Personal history content will be displayed here.</p>
            </div>
        </PersonalHistoryContext.Provider>
    );
}
