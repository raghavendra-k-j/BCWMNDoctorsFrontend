import React from "react";
import { FacilitiesContext } from "./context";
import { FacilitiesStore } from "./store";

export default function FacilitiesPage() {
    const storeRef = React.useRef<FacilitiesStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new FacilitiesStore();
    }

    return (
        <FacilitiesContext.Provider value={storeRef.current}>
            <div>Facilities Page</div>
        </FacilitiesContext.Provider>
    );
}