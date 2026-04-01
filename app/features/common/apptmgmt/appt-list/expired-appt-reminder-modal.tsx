import { apptMgmtNamespace } from "@/i18n/namespaces";
import { ConfirmationDialog } from "@/ui/components/alert-dialog";
import { useTranslation } from "react-i18next";

export interface ExpiredApptReminderModalProps {
    open: boolean;
    count: number;
    onViewExpired: () => void;
    onLater: () => void;
}

export function ExpiredApptReminderModal({
    open,
    count,
    onViewExpired,
    onLater,
}: ExpiredApptReminderModalProps) {
    const { t } = useTranslation(apptMgmtNamespace);

    return (
        <ConfirmationDialog
            open={open}
            onOpenChange={(isOpen) => {
                if (!isOpen) onLater();
            }}
            title={t("apptsList.expiredReminder.title", { count })}
            description={t("apptsList.expiredReminder.description", { count })}
            confirmLabel={t("apptsList.expiredReminder.viewAction")}
            cancelLabel={t("apptsList.expiredReminder.laterAction")}
            onConfirm={onViewExpired}
            onCancel={onLater}
        />
    );
}
