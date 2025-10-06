import React from "react";
import { RolesContext } from "./context";
import { RolesStore } from "./store";

export default function RolesPage() {
    const storeRef = React.useRef<RolesStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new RolesStore();
    }

    return (
        <RolesContext.Provider value={storeRef.current}>
            <div>Roles Page</div>
        </RolesContext.Provider>
    );
}