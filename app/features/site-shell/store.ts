import { makeObservable } from "mobx";
import type { SiteLoaderData } from "../site/shared/models/site-loader-data";

type SiteStoreProps = {
    siteLoaderData: SiteLoaderData;
}

export class SiteStore {

    siteLoaderData: SiteLoaderData;

    constructor({ siteLoaderData }: SiteStoreProps) {
        this.siteLoaderData = siteLoaderData;
        makeObservable(this, {});
    }

    get contactInfo() {
        return this.siteLoaderData.contactInfo;
    }

}