import { baseNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia } from "@/ui/components/empty/empty";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/ui/components/tooltip/tooltip";
import { cn } from "@/ui/utils/cn";
import { AlertCircle, Pencil, ReceiptText, Trash2 } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { usePrescriptionMetaData } from "../metadata-context";
import type { PrescriptionEditable } from "../models";
import { usePrescriptionUpsertStore } from "./upsert-store";

//#region QueueSidebar
export function QueueSidebar() {
    const { t } = usePrescriptionMetaData();
    const store = usePrescriptionUpsertStore();
    return (
        <Observer>
            {() => (
                <div className="w-1/3 flex flex-col bg-neutral-50 border-r border-default">
                    <div className="p-4 border-b border-default bg-surface">
                        <h3 className="font-semibold text-sm text-strong">
                            {t("queue.title")} <span className="text-secondary">({store.prescriptionQueue.length})</span>
                        </h3>
                    </div>
                    <div className="flex-1 overflow-y-auto">
                        {store.prescriptionQueue.length === 0 ? (
                            <QueueEmptyState />
                        ) : (
                            <QueueList />
                        )}
                    </div>
                </div>
            )}
        </Observer>
    );
}
//#endregion

//#region QueueEmptyState
function QueueEmptyState() {
    const { t } = usePrescriptionMetaData();
    return (
        <Empty>
            <EmptyHeader>
                <EmptyMedia variant="icon">
                    <div className="size-16 rounded-full bg-primary-50 flex items-center justify-center shrink-0">
                        <ReceiptText className="size-7 text-primary" />
                    </div>
                </EmptyMedia>
                <EmptyDescription className="mt-4">
                    {t("queue.emptyStateDescription")}
                </EmptyDescription>
            </EmptyHeader>
        </Empty>
    );
}
//#endregion

//#region QueueList
function QueueList() {
    const store = usePrescriptionUpsertStore();
    return (
        <Observer>
            {() => (
                <div>
                    {store.prescriptionQueue.map((item, index) => (
                        <QueueItem
                            key={index}
                            prescription={item}
                            index={index}
                        />
                    ))}
                </div>
            )}
        </Observer>
    );
}
//#endregion

//#region QueueItemField
function QueueItemField({ label, value }: { label: string; value: string }) {
    return (
        <div className="text-xs leading-tight line-clamp-1">
            <span className="font-medium">{label}: </span>
            <span>{value}</span>
        </div>
    );
}
//#endregion

//#region QueueItem
interface QueueItemProps {
    prescription: PrescriptionEditable;
    index: number;
}

function QueueItem({ prescription, index }: QueueItemProps) {
    const { t } = usePrescriptionMetaData();
    const store = usePrescriptionUpsertStore();
    return (
        <Observer>
            {() => {
                const isActive = store.selectedQueueIndex === index;
                const isInvalid = store.isQueueItemInvalid(index);
                const errors = store.getQueueItemErrors(index);
                const errorList = errors ? Object.values(errors).join(", ") : "";

                return (
                    <div
                        onClick={() => store.editFromQueue(index)}
                        className={cn(
                            "px-3 py-2 cursor-pointer border-b border-default border-l-2 flex items-center gap-2",
                            isActive
                                ? "bg-primary-50 border-l-primary"
                                : isInvalid
                                    ? "border-l-destructive bg-destructive/5"
                                    : "bg-surface border-l-transparent hover:bg-neutral-50"
                        )}
                    >
                        <div className="flex-1 min-w-0 overflow-hidden">
                            <p className={cn(
                                "text-sm font-semibold line-clamp-1 mb-1.5 m-0",
                                isActive ? "text-primary" : isInvalid ? "text-destructive" : "text-foreground"
                            )}>
                                {prescription.medicineName || t("queue.unnamedItem")}
                            </p>
                            <div className={cn("grid gap-y-0.5", isActive ? "text-primary/70" : "text-neutral-500")}>
                                <QueueItemField label={t("dataListLabels.dose")} value={prescription.dose} />
                                <QueueItemField label={t("dataListLabels.whenToTake")} value={prescription.intakeTime?.label ?? ""} />
                                <QueueItemField label={t("dataListLabels.frequency")} value={prescription.frequency} />
                                <QueueItemField
                                    label={t("dataListLabels.duration")}
                                    value={[prescription.duration, prescription.durationUnit?.label].filter(Boolean).join(" ")}
                                />
                                <QueueItemField label={t("dataListLabels.instructions")} value={prescription.instructions} />
                            </div>
                        </div>

                        {isInvalid && (
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <AlertCircle className="size-3.5 text-destructive shrink-0" />
                                </TooltipTrigger>
                                <TooltipContent>{errorList}</TooltipContent>
                            </Tooltip>
                        )}

                        <div className="flex items-center gap-1 shrink-0">
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button
                                        variant="ghost"
                                        size="icon-sm"
                                        onClick={(e) => { e.stopPropagation(); store.editFromQueue(index); }}
                                    >
                                        <Pencil className="size-3.5" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent>{t("actions.edit", { ns: baseNamespace })}</TooltipContent>
                            </Tooltip>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button
                                        variant="ghost"
                                        size="icon-sm"
                                        onClick={(e) => { e.stopPropagation(); store.removeFromQueue(index); }}
                                    >
                                        <Trash2 className="size-3.5 text-destructive" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent>{t("actions.delete", { ns: baseNamespace })}</TooltipContent>
                            </Tooltip>
                        </div>
                    </div>
                );
            }}
        </Observer>
    );
}
//#endregion
