import React from "react";
import { SiteContactContext } from "./context";
import { SiteContactStore } from "./store";

export default function SiteContactPage() {
    const storeRef = React.useRef<SiteContactStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new SiteContactStore();
    }

    return (
        <SiteContactContext.Provider value={storeRef.current}>
            <div>Site Contact Page</div>
        </SiteContactContext.Provider>
    );
}