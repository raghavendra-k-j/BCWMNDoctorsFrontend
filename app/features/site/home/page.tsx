import React from "react";
import { SiteHomeContext } from "./context";
import { SiteHomeStore } from "./store";

export default function SiteHomePage() {
    const storeRef = React.useRef<SiteHomeStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new SiteHomeStore();
    }

    return (
        <SiteHomeContext.Provider value={storeRef.current}>
            <div>Site Home Page</div>
        </SiteHomeContext.Provider>
    );
}