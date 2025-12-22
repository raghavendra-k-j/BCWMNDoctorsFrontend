import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { UserOnboardingStatus } from "@/domain/auth/models/verification-models";
import { getUserOnboardingStatus } from "@/domain/auth/services/auth-service";
import { SessionStore } from "@/features/session/store";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { makeObservable, observable, runInAction } from "mobx";
import { type NavigateFunction } from "react-router";

export type OnboardingStoreProps = {
    sessionStore: SessionStore;
    navigate: NavigateFunction;
    t: TFunction;
}

export class OnboardingStore {

    sessionStore: SessionStore;
    navigate: NavigateFunction;
    t: TFunction;

    _onboardingStatus: UserOnboardingStatus | null = null;
    initDataState: DataState<void> = DataState.init();

    constructor({ sessionStore, navigate, t }: OnboardingStoreProps) {
        this.sessionStore = sessionStore;
        this.navigate = navigate;
        this.t = t;

        makeObservable(this, {
            initDataState: observable.ref,
        });
    }

    get onboardingStatus() {
        return this._onboardingStatus!;
    }



    mount() {
        if (this.initDataState.isInit) {
            this.loadInitData();
        }
    }

    unmount() {
        
    }

    async loadInitData() {
        try {
            this.initDataState = DataState.loading();
            const response = (await getUserOnboardingStatus()).getOrThrow();
            this._onboardingStatus = response;
            runInAction(() => {
                this.initDataState = DataState.data(undefined);
            })
        }
        catch (error) {
            logger.error(`loadInitData error:`, error);
            const appError = toAppError(error);
            this.initDataState = DataState.error(appError);
        }
    }

}
