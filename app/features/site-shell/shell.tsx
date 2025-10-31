/* 
A Wrapper for website(Branding/Landing) related pages
*/

import { getContactInfo } from "@/domain/site/services/site-service";
import { useRef } from "react";
import { Outlet, useLoaderData } from "react-router";
import { SiteFooter } from "../site/shared/components/site-footer";
import type { SiteLoaderData } from "../site/shared/models/site-loader-data";
import { SiteContext } from "./context";
import { SiteStore } from "./store";
import { SiteHeader } from "../site/shared/components/site-header";
import { ScrollToTop } from "../site/shared/components/scroll-to-top";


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

    return (<SiteContext.Provider value={store}>
        <SiteHeader />
        <Outlet />
        <SiteFooter />
        <ScrollToTop />
    </SiteContext.Provider>);
}