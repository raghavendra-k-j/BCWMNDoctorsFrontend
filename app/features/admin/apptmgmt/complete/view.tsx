import { formatDateTime } from "@/core/utils/date-fmt";
import type { ApptVisitInfo } from "@/domain/appt/models/appt-visit-info";
import { apptMgmtNamespace, baseNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { ActionDialog, ActionDialogBody, ActionDialogCloseButton, ActionDialogContent, ActionDialogFooter, ActionDialogHeader, ActionDialogTitle } from "@/ui/components/dialog/action-dialog";
import { Observer } from "mobx-react-lite";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { CompleteApptStore } from "./store";

interface CompleteAppointmentDialogProps {
    appointmentId: string;
    visitInfo: ApptVisitInfo;
    onAppointmentCompleted: () => void;
    onClose: () => void;
}

export function CompleteAppointmentDialog(props: CompleteAppointmentDialogProps) {
    const { t } = useTranslation([apptMgmtNamespace, baseNamespace]);

    const store = useMemo(() => new CompleteApptStore({
        t,
        apptId: props.appointmentId,
        visitInfo: props.visitInfo,
        onClose: props.onClose,
        onAppointmentCompleted: props.onAppointmentCompleted,
    }), [props.appointmentId, props.visitInfo]);

    return (
        <ActionDialog open={true} onOpenChange={(open) => !open && props.onClose()}>
            <ActionDialogContent className="max-w-md">
                <ActionDialogHeader>
                    <ActionDialogTitle>{t("completeAppt.title")}</ActionDialogTitle>
                    <ActionDialogCloseButton onClose={props.onClose} />
                </ActionDialogHeader>

                <ActionDialogBody className="space-y-4">
                    <div className="grid gap-2 text-sm">
                        <div className="grid grid-cols-3 items-center">
                            <span className="font-medium text-secondary">{t("completeAppt.visitCategory")}:</span>
                            <span className="col-span-2 font-semibold">
                                {typeof store.visitInfo.visitInternalCategory === 'string' 
                                    ? store.visitInfo.visitInternalCategory 
                                    : (store.visitInfo.visitInternalCategory as any).label ?? store.visitInfo.visitInternalCategory}
                            </span>
                        </div>
                        <div className="grid grid-cols-3 items-start">
                            <span className="font-medium text-secondary">{t("completeAppt.complaints")}:</span>
                            <span className="col-span-2">{store.visitInfo.complaints || t("completeAppt.noComplaints")}</span>
                        </div>
                        <div className="grid grid-cols-3 items-center">
                            <span className="font-medium text-secondary">{t("completeAppt.createdAt")}:</span>
                            <span className="col-span-2">{formatDateTime(store.visitInfo.createdAt)}</span>
                        </div>
                    </div>
                </ActionDialogBody>

                <ActionDialogFooter>
                    <Button variant="outline" onClick={props.onClose}>
                        {t("completeAppt.closeBtn")}
                    </Button>
                    <Observer>
                        {() => (
                            <Button 
                                onClick={() => store.submitComplete()} 
                                loading={store.completeState.isLoading}
                            >
                                {t("completeAppt.confirmBtn")}
                            </Button>
                        )}
                    </Observer>
                </ActionDialogFooter>
            </ActionDialogContent>
        </ActionDialog>
    );
}
