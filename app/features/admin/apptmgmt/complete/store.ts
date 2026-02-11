import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { ApptVisitInfo } from "@/domain/appt/models/appt-visit-info";
import { completeAppt } from "@/domain/appt/services/apptmgmt-service";
import { apptMgmtNamespace } from "@/i18n/namespaces";
import { errorToast, successToast } from "@/ui/components/toast";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { makeObservable, observable, runInAction } from "mobx";

export class CompleteApptStore {
    t: TFunction;
    apptId: string;
    visitInfo: ApptVisitInfo | null;
    onClose: () => void;
    onApptCompleted: () => void;
    completeState: DataState<void> = DataState.init();

    constructor(props: {
        t: TFunction;
        apptId: string;
        visitInfo: ApptVisitInfo | null;
        onClose: () => void;
        onApptCompleted: () => void;
    }) {
        this.t = props.t;
        this.apptId = props.apptId;
        this.visitInfo = props.visitInfo;
        this.onClose = props.onClose;
        this.onApptCompleted = props.onApptCompleted;
        makeObservable(this, {
            completeState: observable.ref,
        });
    }

    async submitCompleteAppt() {
        try {
            runInAction(() => {
                this.completeState = DataState.loading();
            });
            const res = (await completeAppt(this.apptId)).getOrThrow();
            runInAction(() => {
                this.completeState = DataState.data(undefined);
            });
            successToast(this.t("completeAppt.successMessage", { ns: apptMgmtNamespace }));
            this.onApptCompleted();
        }
        catch (error) {
            logger.error("Failed to complete appointment", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.completeState = DataState.error(appError);
            });
            errorToast(appError.message, { description: appError.description });
        }
    }
}
