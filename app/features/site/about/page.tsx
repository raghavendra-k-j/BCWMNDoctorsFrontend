import React from "react";
import { SiteAboutContext } from "./context";
import { SiteAboutStore } from "./store";

export default function SiteAboutPage() {
    const storeRef = React.useRef<SiteAboutStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new SiteAboutStore();
    }

    return (
        <SiteAboutContext.Provider value={storeRef.current}>
            <div>Site About Page</div>
        </SiteAboutContext.Provider>
    );
}