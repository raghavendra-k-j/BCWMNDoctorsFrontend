import React from "react";
import { SiteServicesContext } from "./context";
import { SiteServicesStore } from "./store";

export default function SiteServicesPage() {
    const storeRef = React.useRef<SiteServicesStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new SiteServicesStore();
    }

    return (
        <SiteServicesContext.Provider value={storeRef.current}>
            <div>Site Services Page</div>
        </SiteServicesContext.Provider>
    );
}