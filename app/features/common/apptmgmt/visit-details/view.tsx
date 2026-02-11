import type { ApptVisitInfo } from "@/domain/appt/models/appt-visit-info";
import { apptMgmtNamespace, baseNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import {
    ActionDialog,
    ActionDialogBody,
    ActionDialogCloseButton,
    ActionDialogContent,
    ActionDialogFooter,
    ActionDialogHeader,
    ActionDialogTitle,
} from "@/ui/components/dialog/action-dialog";
import { useTranslation } from "react-i18next";
import { VisitDetails } from "../components/visit-details";

export function VisitDetailsDialog(props: {
    visitInfo: ApptVisitInfo | null;
    onClose: () => void;
}) {
    const { t } = useTranslation([apptMgmtNamespace, baseNamespace]);

    // Guard: Don't render dialog if no visit info
    if (!props.visitInfo) {
        return null;
    }

    return (
        <ActionDialog open={true} onOpenChange={(open) => !open && props.onClose()}>
            <ActionDialogContent className="max-w-md">
                {/* Header */}
                <ActionDialogHeader>
                    <ActionDialogTitle>{t("visitDetails.title")}</ActionDialogTitle>
                    <ActionDialogCloseButton onClose={props.onClose} />
                </ActionDialogHeader>

                {/* Main Content */}
                <ActionDialogBody className="space-y-4 p-6">
                    <VisitDetails visitInfo={props.visitInfo} />
                </ActionDialogBody>

                {/* Footer */}
                <ActionDialogFooter>
                    <Button variant="outline" onClick={props.onClose}>
                        {t("visitDetails.closeBtn")}
                    </Button>
                </ActionDialogFooter>
            </ActionDialogContent>
        </ActionDialog>
    );
}
