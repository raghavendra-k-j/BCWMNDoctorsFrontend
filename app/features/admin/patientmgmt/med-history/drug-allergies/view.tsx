import { useEffect, useMemo } from "react";
import { DrugAllergiesContext } from "./context";
import { DrugAllergiesStore } from "./store";

export default function DrugAllergiesView() {
    const store = useMemo(() => new DrugAllergiesStore(), []);

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    return (
        <DrugAllergiesContext.Provider value={store}>
            <div className="p-4">
                <h1 className="text-xl font-bold">Drug Allergies</h1>
                <p className="text-gray-500 mt-2">Drug allergies content will be displayed here.</p>
            </div>
        </DrugAllergiesContext.Provider>
    );
}
