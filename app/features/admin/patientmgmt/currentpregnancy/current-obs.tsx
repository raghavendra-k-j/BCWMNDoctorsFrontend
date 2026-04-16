import { observer, Observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { pregnancyNamespace } from "@/i18n/namespaces";
import { Info } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/ui/components/radio/radio-group";
import { useCurrentPregnancyStore } from "./context";
import { cn } from "@/ui/utils/cn";
import { TooltipView } from "@/ui/components/tooltip";
import {
    PregnantFields,
    PostPregnancyFields,
} from "./form";
import type { PregnancyStatus } from "./const";
import { STATUS_OPTIONS } from "./const";
interface PregnancyStatusFormProps {
    idPrefix?: string;
    disabled?: boolean;
}

export const PregnancyStatusForm = observer(({
    idPrefix = "preg-status",
    disabled = false,
}: PregnancyStatusFormProps) => {
    const store = useCurrentPregnancyStore();
    const { t } = useTranslation([pregnancyNamespace]);
    return (
        <div className="space-y-6">
            {/* ── Status selector (Radio Group) ── */}
            <div className="space-y-3">
                <Observer>
                    {() => {
                        const radioContent = (
                            <div className="flex items-center gap-6">
                                <div className="flex items-center gap-2 shrink-0">
                                    <span className="text-sm text-black">{t("currentObs.womansStatus")}</span>
                                    <span className="text-destructive font-bold">*</span>
                                </div>
                                <RadioGroup
                                    value={store.statusField.value || ""}
                                    onValueChange={(val: string) => store.setStatus(val as PregnancyStatus)}
                                    disabled={disabled || store.isEditing}
                                    className="flex flex-wrap gap-x-6 gap-y-2"
                                >
                                    {STATUS_OPTIONS.map((opt) => (
                                        <div key={opt.value} className="flex items-center space-x-2">
                                            <RadioGroupItem
                                                value={opt.value}
                                                id={`${idPrefix}-${opt.value}`}
                                                onClick={(e) => {
                                                    if (disabled || store.isEditing) return;
                                                    if (store.statusField.value === opt.value) {
                                                        store.setStatus(null);
                                                        e.preventDefault();
                                                    }
                                                }}
                                            />
                                            <label
                                                htmlFor={`${idPrefix}-${opt.value}`}
                                                className={cn(
                                                    "text-sm",
                                                    (disabled || store.isEditing) ? "cursor-default text-slate-500" : "cursor-pointer text-black"
                                                )}
                                                onClick={(e) => {
                                                    if (disabled || store.isEditing) return;
                                                    if (store.statusField.value === opt.value) {
                                                        store.setStatus(null);
                                                        e.preventDefault();
                                                    }
                                                }}
                                            >
                                                {opt.label}
                                            </label>
                                        </div>
                                    ))}
                                </RadioGroup>
                            </div>
                        );

                        if (disabled || store.isEditing) {
                            return (
                                <TooltipView
                                    trigger={<div className="w-fit">{radioContent}</div>}
                                    content={t("currentObs.statusDisabledTooltip")}
                                />
                            );
                        }

                        return radioContent;
                    }}
                </Observer>
            </div>

            {/* ── Conditional field sections ── */}
            <Observer>
                {() => {
                    const status = typeof store.status === 'string'
                        ? store.status
                        : (store.status as any)?.value || "";

                    return (
                        <>
                            {status === "Pregnant" && (

                                <PregnantFields
                                    idPrefix={idPrefix}
                                    disabled={disabled}
                                />

                            )}

                            {(status === "Mother (PNC)" || status === "Post-Termination" || status === "Miscarriage") && (

                                <PostPregnancyFields
                                    idPrefix={idPrefix}
                                    disabled={disabled}
                                    status={status as any}
                                />

                            )}

                            {/* ── No status selected placeholder ── */}
                            {!status && (
                                <div className="flex items-center gap-2 text-sm text-black py-4 px-3 rounded-lg border border-dashed border-slate-200 bg-warning-50">
                                    <Info className="size-4 flex-shrink-0 text-warning-500" />
                                    <span>{t("currentObs.noStatus")}</span>
                                </div>
                            )}
                        </>
                    );
                }}
            </Observer >
        </div >
    );
});

