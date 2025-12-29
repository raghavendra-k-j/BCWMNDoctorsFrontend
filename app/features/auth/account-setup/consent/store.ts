import { facilityConfig } from "@/core/config/facility-config";
import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { acceptConsent } from "@/domain/auth/services/account-setup-service";
import type { WebPageDetails } from "@/domain/site/models/webpage-details";
import { getConsentDocument } from "@/domain/site/services/webpage-service";
import { errorToast, successToast } from "@/ui/components/toast";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { AccountSetupStore } from "../store";
import type { TFunction } from "i18next";

//#region Context, Hooks
export const ConsentContext = createContext<ConsentStore | null>(null);
export const useConsentStore = () => {
    const store = useContext(ConsentContext);
    if (!store) {
        throw new Error("ConsentStore not found");
    }
    return store;
}
//#endregion


export interface ConsentStoreProps {
    accountSetupStore: AccountSetupStore;
    t: TFunction;
}

export class ConsentStore {
    accountSetupStore: AccountSetupStore;
    t: TFunction;

    initDataState: DataState<WebPageDetails> = DataState.init();
    isSubmitting: boolean = false;

    constructor({ accountSetupStore, t }: ConsentStoreProps) {
        this.accountSetupStore = accountSetupStore;
        this.t = t;
        makeObservable(this, {
            initDataState: observable.ref,
            isSubmitting: observable,
        });
    }

    //#region Lifecycle
    mount() {
        if (this.initDataState.isInit) {
            this.loadConsentDocument();
        }
    }

    unmount() {
        // Cleanup if needed
    }
    //#endregion

    //#region Getters
    get consentDocument(): WebPageDetails {
        return this.initDataState.value;
    }

    get userType() {
        return this.accountSetupStore.sessionStore.currentUser.userType;
    }
    //#endregion

    //#region Load Consent Document
    async loadConsentDocument() {
        try {
            runInAction(() => {
                this.initDataState = DataState.loading();
            });
            const res = (await getConsentDocument(facilityConfig.facilityId, this.userType)).getOrThrow();
            runInAction(() => {
                this.initDataState = DataState.data(res);
            });
        }
        catch (error) {
            logger.error("Failed to load consent document", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.initDataState = DataState.error(appError);
            });
        }
    }
    //#endregion

    //#region Submit Consent
    async submitConsent() {
        try {
            runInAction(() => {
                this.isSubmitting = true;
            });
            const acceptResult = await acceptConsent();
            if (acceptResult.isError()) {
                throw acceptResult.error;
            }
            successToast(this.t("messages.consentAccepted"));
            await this.accountSetupStore.loadInitData();
        }
        catch (error) {
            logger.error("Failed to accept consent", error);
            const appError = toAppError(error);
            errorToast(appError.message, { description: appError.description });
        }
        finally {
            runInAction(() => {
                this.isSubmitting = false;
            });
        }
    }
    //#endregion
}
