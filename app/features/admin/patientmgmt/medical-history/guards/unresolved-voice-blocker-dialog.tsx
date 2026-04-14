import * as React from "react";
import { useTranslation } from "react-i18next";
import { medHistoryNamespace } from "@/i18n/namespaces";
import { StandardizedAlertDialog } from "@/ui/components/alert-dialog/standardized-alert-dialog";
import { CalloutCard } from "@/ui/components/alert-dialog/callout-card";
import { AlertTriangle } from "lucide-react";
import type { MedicalHistoryEditable } from "../medical-history-editable";

export interface UnresolvedVoiceBlockerDialogProps {
    items: MedicalHistoryEditable[];
    onClose: () => void;
}

export function UnresolvedVoiceBlockerDialog({
    items,
    onClose,
}: UnresolvedVoiceBlockerDialogProps) {
    const { t } = useTranslation(medHistoryNamespace);

    return (
        <StandardizedAlertDialog
            open={items.length > 0}
            onOpenChange={(open) => !open && onClose()}
            variant="warning"
            icon={AlertTriangle}
            title={t("unresolvedDialog.title")}
            subtitle={t("unresolvedDialog.description")}
            actions={[
                {
                    label: t("unresolvedDialog.action"),
                    priority: "primary",
                    onClick: onClose,
                },
            ]}
        >
            <div className="space-y-px">
                {items.map((item) => (
                    <CalloutCard
                        key={item.medicalHistoryMasterId}
                        intent="warning"
                        message={item.name}
                        detail={
                            item.unresolvedVoiceIssue
                                ? renderHighlightedIssue(item.unresolvedVoiceIssue)
                                : undefined
                        }
                    />
                ))}
            </div>
        </StandardizedAlertDialog>
    );
}

function renderHighlightedIssue(issue: string): React.ReactNode {
    const parts = issue.split(/(\"[^\"]*\")/);
    if (parts.length === 1) return issue;

    return (
        <>
            {parts.map((part, i) =>
                part.startsWith('"') && part.endsWith('"') ? (
                    <strong key={i} className="font-medium">
                        {part}
                    </strong>
                ) : (
                    part
                ),
            )}
        </>
    );
}
