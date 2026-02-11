import type { ApptVisitInfo } from "@/domain/appt/models/appt-visit-info";
import { VisitDetails } from "@/features/common/apptmgmt/components/visit-details";
import { apptMgmtNamespace, baseNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { ActionDialog, ActionDialogBody, ActionDialogCloseButton, ActionDialogContent, ActionDialogFooter, ActionDialogHeader, ActionDialogTitle } from "@/ui/components/dialog/action-dialog";
import { Observer } from "mobx-react-lite";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { CompleteApptStore } from "./store";

export function CompleteAppointmentDialog(props: {
    apptId: string;
    visitInfo: ApptVisitInfo | null;
    onApptCompleted: () => void;
    onClose: () => void;
}) {
    const { t } = useTranslation([apptMgmtNamespace, baseNamespace]);

    if (!props.visitInfo) {
        return null;
    }

    const store = useMemo(() => new CompleteApptStore({
        t,
        apptId: props.apptId,
        visitInfo: props.visitInfo,
        onClose: props.onClose,
        onApptCompleted: props.onApptCompleted,
    }), [props.apptId, props.visitInfo, t]);

    const visitInfo = props.visitInfo;

    return (
        <ActionDialog open={true} onOpenChange={(open) => !open && store.onClose()}>
            <ActionDialogContent className="max-w-md">
                <ActionDialogHeader>
                    <ActionDialogTitle>{t("completeAppt.confirmation.title")}</ActionDialogTitle>
                    <ActionDialogCloseButton onClose={store.onClose} />
                </ActionDialogHeader>

                <ActionDialogBody className="space-y-4 p-6">
                    <p className="text-sm text-secondary">{t("completeAppt.confirmation.description")}</p>

                    <div className="mt-4 p-4 bg-neutral-50 rounded border border-default">
                        <div className="font-semibold text-sm mb-3">{t("completeAppt.confirmation.detailsLabel")}</div>
                        <VisitDetails visitInfo={visitInfo} />
                    </div>
                </ActionDialogBody>

                <ActionDialogFooter>
                    <Button variant="outline" onClick={() => store.onClose()}>
                        {t("actions.cancel", { ns: baseNamespace })}
                    </Button>
                    <Observer>
                        {() => (
                            <Button
                                onClick={() => store.submitCompleteAppt()}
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