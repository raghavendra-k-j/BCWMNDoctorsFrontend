import * as React from "react";
import { useTranslation } from "react-i18next";
import { medHistoryNamespace } from "@/i18n/namespaces";
import { StandardizedAlertDialog } from "@/ui/components/alert-dialog/standardized-alert-dialog";
import { AlertTriangle } from "lucide-react";
import type { MedicalHistoryEditable } from "../medical-history-editable";

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

export interface UnresolvedVoiceBlockerDialogProps {
    /** Items that have unresolved voice transcription conflicts */
    items: MedicalHistoryEditable[];
    /** Callback to close the dialog — the user must resolve items inline */
    onClose: () => void;
}

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Blocking dialog shown when the user attempts to leave a medical history tab
 * that contains items with unresolved voice transcription conflicts.
 *
 * This dialog is intentionally a **blocker**, not a confirmation. There is no
 * "proceed anyway" action — the user must go back and resolve each flagged item
 * by either picking a dropdown option, dismissing the warning, or clearing the
 * item entirely.
 *
 * The dialog lists all conflicting items with their specific issue description
 * so the user knows exactly what needs attention.
 *
 * @remarks
 * This component was extracted from the inline `UnresolvedVoiceDialog` that
 * previously lived in `medical-history/view.tsx`. It now uses the
 * `StandardizedAlertDialog` for consistent Atlassian-style visuals.
 */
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
            {/* List of unresolved items with their specific issue descriptions */}
            <ul className="list-none space-y-2">
                {items.map((item) => (
                    <li
                        key={item.medicalHistoryMasterId}
                        className="flex items-start gap-2 rounded-lg bg-amber-50/70 border border-amber-100 px-3 py-2.5"
                    >
                        <AlertTriangle
                            size={14}
                            className="shrink-0 mt-0.5 text-amber-500"
                            aria-hidden
                        />
                        <div className="min-w-0 text-sm">
                            <span className="font-medium text-amber-900">
                                {item.name}
                            </span>
                            {item.unresolvedVoiceIssue && (
                                <span className="text-amber-700">
                                    {" — "}
                                    {renderHighlightedVoiceIssue(item.unresolvedVoiceIssue)}
                                </span>
                            )}
                        </div>
                    </li>
                ))}
            </ul>
        </StandardizedAlertDialog>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Renders a voice issue string with quoted substrings highlighted in bold.
 *
 * For example, `'Could not match "Hypertension Stage 2"'` renders with
 * `"Hypertension Stage 2"` in a `<strong>` tag for visual emphasis.
 */
function renderHighlightedVoiceIssue(issue: string): React.ReactNode {
    const parts = issue.split(/(\"[^\"]*\")/);
    return parts.map((part, i) => {
        if (part.startsWith('"') && part.endsWith('"')) {
            return (
                <strong key={i} className="font-semibold text-amber-900">
                    {part}
                </strong>
            );
        }
        return part;
    });
}
