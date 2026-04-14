import { medHistoryNamespace } from "@/i18n/namespaces";
import { CalloutCard } from "@/ui/components/alert-dialog/callout-card";
import { AlertTriangle } from "lucide-react";
import * as React from "react";
import { useTranslation } from "react-i18next";
import type { MedicalHistoryEditable } from "../medical-history-editable";

import {
    AlertDialog,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogMedia,
    AlertDialogTitle,
} from "@/ui/components/alert-dialog/alert-dialog";
import { Button } from "@/ui/components/button";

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
        <AlertDialog open={items.length > 0} onOpenChange={(open) => !open && onClose()}>
            <AlertDialogContent
                className="max-w-sm overflow-hidden p-0 gap-0 flex flex-col max-h-[85dvh]"
                style={{ borderRadius: "var(--dialog-border-radius)" }}
            >
                <div className="flex-1 min-h-0 overflow-y-auto">
                    <div className="px-5 pt-6 pb-5">
                        <AlertDialogHeader className="items-center gap-2 text-center space-y-0">
                            <AlertDialogMedia
                                className="relative"
                                style={{
                                    width: "var(--dialog-status-icon-size)",
                                    height: "var(--dialog-status-icon-size)",
                                    borderRadius: "var(--dialog-status-icon-radius)",
                                    backgroundColor: "var(--color-warning-100)",
                                }}
                            >
                                <AlertTriangle
                                    className="relative"
                                    style={{
                                        color: "var(--color-warning-600)",
                                        width: "var(--dialog-status-icon-inner-size)",
                                        height: "var(--dialog-status-icon-inner-size)",
                                    }}
                                />
                            </AlertDialogMedia>

                            <AlertDialogTitle
                                style={{
                                    fontSize: "var(--dialog-title-font-size)",
                                    fontWeight: "var(--dialog-title-font-weight)",
                                    lineHeight: "var(--dialog-title-line-height)",
                                }}
                            >
                                {t("unresolvedVoiceEntriesDialog.title")}
                            </AlertDialogTitle>

                            <AlertDialogDescription
                                className="text-secondary"
                                style={{
                                    fontSize: "var(--dialog-body-font-size)",
                                    lineHeight: "var(--dialog-body-line-height)",
                                }}
                            >
                                {t("unresolvedVoiceEntriesDialog.description")}
                            </AlertDialogDescription>
                        </AlertDialogHeader>

                        <div className="mt-5 space-y-px">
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
                    </div>
                </div>

                <AlertDialogFooter
                    className="flex-row justify-end gap-2 px-5 py-3.5 border-t border-neutral-100 sm:space-x-0 shrink-0"
                    style={{ backgroundColor: "var(--dialog-footer-bg)" }}
                >
                    <Button variant="default" onClick={onClose}>
                        {t("unresolvedVoiceEntriesDialog.primaryAction")}
                    </Button>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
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
