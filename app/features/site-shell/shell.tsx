/* 
A Wrapper for website(Branding/Landing) related pages
*/

import { getContactInfo } from "@/domain/site/services/site-service";
import { useRef } from "react";
import { Outlet, useLoaderData } from "react-router";
import { ScrollToTop } from "../site/shared/components/scroll-to-top";
import { SiteFooter } from "../site/shared/components/site-footer";
import { SiteHeader } from "../site/shared/components/site-header";
import type { SiteLoaderData } from "../site/shared/models/site-loader-data";
import { SiteContext } from "./context";
import { SiteStore } from "./store";


export async function loader(): Promise<SiteLoaderData> {
    const [contactInfoResult] = await Promise.all([
        getContactInfo(),
    ]);
    const contactInfo = contactInfoResult.getOrThrow();
    return {
        contactInfo: contactInfo
    };
}


export default function SiteShell() {
    const loaderData = useLoaderData<SiteLoaderData>();
    const storeRef = useRef<SiteStore | null>(null);

    if (storeRef.current === null) {
        storeRef.current = new SiteStore({
            siteLoaderData: loaderData
        });
    }
    const store = storeRef.current;

    // Layout: Full height flex column
    // - Fixed header (position:fixed, so it doesn't take space in flex)
    // - Scrollable content area with flex-1 (includes page + footer)
    return (
        <SiteContext.Provider value={store}>
            <div className="h-full flex flex-col">
                {/* Fixed header - positioned absolutely, doesn't take flex space */}
                <SiteHeader />
                
                {/* Scrollable content area */}
                <div className="flex-1 overflow-y-auto" style={{ scrollBehavior: 'smooth' }}>
                    {/* Main content with top padding for fixed header */}
                    <main>
                        <Outlet />
                    </main>
                    
                    {/* Footer at the end of scrollable content */}
                    <SiteFooter />
                </div>
                
                <ScrollToTop />
            </div>
        </SiteContext.Provider>
    );
}