/**
 * Reschedule History Dialog Component
 * Code Review: COMPLETED
 */

import { toAppError } from "@/core/error/app-error-factory";
import type { RescheduleHistoryItem } from "@/domain/appt/models/reschedule-history";
import { getRescheduleHistory } from "@/domain/appt/services/apptmgmt-service";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { apptBaseNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { Center } from "@/ui/components/center";
import {
    ActionDialog,
    ActionDialogBody,
    ActionDialogCloseButton,
    ActionDialogContent,
    ActionDialogFooter,
    ActionDialogHeader,
    ActionDialogTitle,
} from "@/ui/components/dialog/action-dialog";
import {
    Empty,
    EmptyDescription,
    EmptyHeader,
    EmptyMedia,
    EmptyTitle
} from "@/ui/components/empty";
import { Spinner } from "@/ui/components/spinner";
import { DataState } from "@/ui/utils/data-state";
import { History } from "lucide-react";
import { makeObservable, observable, runInAction } from "mobx";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { RescheduleHistoryItemView } from "./reschedule-history-item";

//#region Store
export class RescheduleHistoryDialogStore {
    apptId: string;
    dataState: DataState<RescheduleHistoryItem[]> = DataState.init();

    constructor(apptId: string) {
        this.apptId = apptId;
        makeObservable(this, {
            dataState: observable.ref,
        });
    }

    async loadRescheduleHistory() {
        runInAction(() => {
            this.dataState = DataState.loading();
        });
        try {
            const result = await getRescheduleHistory(this.apptId);
            if (result.isData()) {
                runInAction(() => {
                    this.dataState = DataState.data(result.data);
                });
            } else {
                runInAction(() => {
                    this.dataState = DataState.error(result.getError());
                });
            }
        } catch (error) {
            runInAction(() => {
                this.dataState = DataState.error(toAppError(error));
            });
        }
    }
}
//#endregion

//#region Props
interface RescheduleHistoryDialogProps {
    apptId: string;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}
//#endregion

//#region Main Component
export function RescheduleHistoryDialog({ apptId, open, onOpenChange }: RescheduleHistoryDialogProps) {
    const { t } = useTranslation(apptBaseNamespace);

    const store = useMemo(
        () => new RescheduleHistoryDialogStore(apptId),
        [apptId]
    );

    useEffect(() => {
        if (open) {
            store.loadRescheduleHistory();
        }
    }, [store, open]);

    return (
        <ActionDialog open={open} onOpenChange={onOpenChange}>
            <ActionDialogContent className="max-w-xl min-h-60 max-h-[min(700px,90vh)]">
                {/* Header */}
                <ActionDialogHeader>
                    <ActionDialogTitle className="flex items-center gap-2">
                        <History className="size-5" />
                        {t("rescheduleHistory.title", { ns: apptBaseNamespace })}
                    </ActionDialogTitle>
                    <ActionDialogCloseButton onClose={() => onOpenChange(false)} />
                </ActionDialogHeader>

                {/* Body */}
                <ActionDialogBody className="p-4">
                    <Observer>
                        {() => {
                            const state = store.dataState;
                            if (state.isLoading) return <HistoryLoader />;
                            if (state.isError) return (
                                <AdminPageError
                                    appError={state.error}
                                    onRetry={() => store.loadRescheduleHistory()}
                                />
                            );
                            if (state.isLoaded) {
                                if (state.value.length === 0) {
                                    return <HistoryEmpty />;
                                }
                                return <HistoryList items={state.value} />;
                            }
                            return null;
                        }}
                    </Observer>
                </ActionDialogBody>

                {/* Footer */}
                <ActionDialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                        {t("actions.close", { ns: apptBaseNamespace })}
                    </Button>
                </ActionDialogFooter>
            </ActionDialogContent>
        </ActionDialog>
    );
}
//#endregion

//#region Sub Components
function HistoryList({ items }: { items: RescheduleHistoryItem[] }) {
    return (
        <div className="space-y-3">
            {items.map((item) => (
                <RescheduleHistoryItemView key={item.apptRescheduleId} item={item} />
            ))}
        </div>
    );
}

function HistoryLoader() {
    return (
        <Center className="h-40">
            <Spinner className="size-8" />
        </Center>
    );
}

function HistoryEmpty() {
    const { t } = useTranslation(apptBaseNamespace);
    return (
        <Empty className="border-0 min-h-40">
            <EmptyHeader>
                <EmptyMedia variant="icon">
                    <History className="size-10 text-tertiary" />
                </EmptyMedia>
                <EmptyTitle className="text-base">
                    {t("rescheduleHistory.empty", { ns: apptBaseNamespace })}
                </EmptyTitle>
                <EmptyDescription>
                    {t("rescheduleHistory.emptyDescription", { ns: apptBaseNamespace })}
                </EmptyDescription>
            </EmptyHeader>
        </Empty>
    );
}
//#endregion
