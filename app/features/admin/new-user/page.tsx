import React from "react";
import { NewUserContext } from "./context";
import { NewUserStore } from "./store";

export default function NewUserPage() {
    const storeRef = React.useRef<NewUserStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new NewUserStore();
    }

    return (
        <NewUserContext.Provider value={storeRef.current}>
            <div>New User Page</div>
        </NewUserContext.Provider>
    );
}