import { useEffect, useMemo } from "react";
import { MedHistoryOverviewContext } from "./context";
import { MedHistoryOverviewStore } from "./store";

export default function MedHistoryOverviewView() {
    const store = useMemo(() => new MedHistoryOverviewStore(), []);

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    return (
        <MedHistoryOverviewContext.Provider value={store}>
            <div className="p-4">
                <h1 className="text-xl font-bold">Medical History Overview</h1>
                <p className="text-gray-500 mt-2">Overview content will be displayed here.</p>
            </div>
        </MedHistoryOverviewContext.Provider>
    );
}
