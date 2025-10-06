import React from "react";
import { UsersContext } from "./context";
import { UsersStore } from "./store";

export default function UsersPage() {
    const storeRef = React.useRef<UsersStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new UsersStore();
    }

    return (
        <UsersContext.Provider value={storeRef.current}>
            <div>Users Page</div>
        </UsersContext.Provider>
    );
}