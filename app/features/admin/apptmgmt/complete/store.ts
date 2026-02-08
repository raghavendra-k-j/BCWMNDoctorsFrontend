import { DataState } from "@/ui/utils/data-state";
import { makeAutoObservable, runInAction } from "mobx";
import type { TFunction } from "i18next";
import { completeAppt } from "@/domain/appt/services/apptmgmt-service";
import type { ApptVisitInfo } from "@/domain/appt/models/appt-visit-info";
import { errorToast, successToast } from "@/ui/components/toast";
import { toAppError } from "@/core/error/app-error-factory";

export class CompleteApptStore {
    t: TFunction;
    apptId: string;
    visitInfo: ApptVisitInfo;
    onClose: () => void;
    onAppointmentCompleted: () => void;
    completeState: DataState<void> = DataState.init();

    constructor(props: {
        t: TFunction;
        apptId: string;
        visitInfo: ApptVisitInfo;
        onClose: () => void;
        onAppointmentCompleted: () => void;
    }) {
        this.t = props.t;
        this.apptId = props.apptId;
        this.visitInfo = props.visitInfo;
        this.onClose = props.onClose;
        this.onAppointmentCompleted = props.onAppointmentCompleted;
        makeAutoObservable(this);
    }

    async submitComplete() {
        try {
            runInAction(() => {
                this.completeState = DataState.loading();
            });
            const res = await completeAppt(this.apptId);
            
            if (res.isData()) {
                runInAction(() => {
                    this.completeState = DataState.data(undefined);
                });
                successToast(this.t("completeAppt.success"));
                this.onAppointmentCompleted();
                this.onClose();
            } else {
                runInAction(() => {
                    this.completeState = DataState.error(res.error!);
                });
                errorToast(res.error!.message);
            }
        } catch (error) {
            const appError = toAppError(error);
            runInAction(() => {
                this.completeState = DataState.error(appError);
            });
            errorToast(appError.message);
        }
    }
}
