import { facilityConfig } from "@/core/config/facility-config";
import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { WebPageDetails } from "@/domain/site/models/webpage-details";
import { getWebPageBySlug } from "@/domain/site/services/webpage-service";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";

//region Context and Hook
export const WebpageContext = createContext<WebpageStore | null>(null);
export const useWebpageStore = () => {
    const store = useContext(WebpageContext);
    if (!store) {
        throw new Error("useWebpageStore must be used within a WebpageContext.Provider");
    }
    return store;
};
//endregion


//region Type
export type WebpageStoreProps = {
    slug: string;
}
//endregion


//region Store
export class WebpageStore {

    slug: string;
    webPageState: DataState<WebPageDetails> = DataState.init();

    constructor({ slug }: WebpageStoreProps) {
        this.slug = slug;
        makeObservable(this, {
            webPageState: observable.ref,
        });
    }

    //region Webpage Loading
    async loadWebpage() {
        try {
            runInAction(() => {
                this.webPageState = DataState.loading();
            });
            const result = (await getWebPageBySlug(facilityConfig.facilityId.toString(), this.slug)).getOrThrow();
            runInAction(() => {
                this.webPageState = DataState.data(result);
            });
        }
        catch (error) {
            logger.error('Webpage loading error:', error);
            const appError = toAppError(error);
            runInAction(() => {
                this.webPageState = DataState.error(appError);
            });
        }
    }
    //endregion
}
//endregion