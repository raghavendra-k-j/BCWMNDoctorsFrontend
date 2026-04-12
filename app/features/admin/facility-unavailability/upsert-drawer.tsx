import { toAppError } from "@/core/error/app-error-factory";
import { QuickDrawerBody, QuickDrawerFooter, QuickDrawerHeader } from "@/features/shared/components/admin-containers/quick-drawer";
import { PageError } from "@/features/common/shared/components/page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { Button } from "@/ui/components/button";
import { DateField } from "@/ui/components/date-field";
import { Drawer, DrawerContent } from "@/ui/components/drawer";
import { RadioField } from "@/ui/components/radio-field";
import { RadioGroup } from "@/ui/components/radio/radio-group";
import { TextField } from "@/ui/components/text-field";
import { TextAreaField } from "@/ui/components/textarea-field";
import { TimeField } from "@/ui/components/time-field";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useFacilityUnavailabilityStore } from "./context";
import { UpsertFacilityUnavailabilityContext, useUpsertFacilityUnavailabilityStore } from "./upsert-context";
import { UpsertFacilityUnavailabilityStore } from "./upsert-store";
import { logger } from "@/core/utils/logger";
import { facilityAvailabilityNamespace } from "@/i18n/namespaces";
import { useTranslation } from "react-i18next";

export type UpsertFacilityUnavailabilityViewProps = {
    id: number | null;
    onClose: () => void;
    onSave: (id: number) => void;
}

export function UpsertFacilityUnavailabilityView(props: UpsertFacilityUnavailabilityViewProps) {
    const { t } = useTranslation(facilityAvailabilityNamespace);
    const store = useRef<UpsertFacilityUnavailabilityStore | null>(null);
    logger.debug("Rendering UpsertFacilityUnavailabilityView", { id: props.id });
    if (!store.current) {
        store.current = new UpsertFacilityUnavailabilityStore({
            id: props.id,
            onClose: props.onClose,
            onSave: props.onSave,
            t
        });
    }
    return (<UpsertFacilityUnavailabilityContext.Provider value={store.current}>
        <ViewInner />
    </UpsertFacilityUnavailabilityContext.Provider>);
}


function ViewInner() {
    const { t } = useTranslation(facilityAvailabilityNamespace);
    const store = useUpsertFacilityUnavailabilityStore();

    useEffect(() => {
        if (store.initialLoadState.isInit) {
            store.loadInitialData();
        }
    }, []);

    return (<>
        <QuickDrawerHeader
            title={store.id ? t("facilityHolidayUpsert.editTitle") : t("facilityHolidayUpsert.addTitle")}
            description={t("facilityHolidayUpsert.description")}
        />
        <Main />
        <QuickDrawerFooter>
            <Button variant="outline" onClick={() => store.onClose()}>{t("facilityHolidayUpsert.cancel")}</Button>
            <Observer>
                {() => (<Button
                    disabled={store.submissionState.isLoading}
                    loading={store.submissionState.isLoading}
                    onClick={() => store.submitForm()}>
                    {store.id ? t("facilityHolidayUpsert.save") : t("facilityHolidayUpsert.add")}
                </Button>)}
            </Observer>
        </QuickDrawerFooter>
    </>);
}


export function FacilityUnavailabilityUpsertDrawer() {
    const store = useFacilityUnavailabilityStore();
    return (
        <Observer>
            {() => (
                <Drawer
                    direction="right"
                    open={store.isUpsertDrawerOpen}
                    onOpenChange={(isOpen) => {
                        if (!isOpen) {
                            store.closeUpsertDrawer();
                        }
                    }}
                >
                    <DrawerContent className="!max-w-lg">
                        {store.isUpsertDrawerOpen && (
                            <UpsertFacilityUnavailabilityView
                                id={store.unavailabilityTransId}
                                onClose={() => store.closeUpsertDrawer()}
                                onSave={(id: number) => {
                                    store.closeUpsertDrawer();
                                    store.loadUnavailabilityList();
                                }}
                            />
                        )}
                    </DrawerContent>
                </Drawer>
            )}
        </Observer>
    );
}

function Main() {
    const store = useUpsertFacilityUnavailabilityStore();
    return (
        <QuickDrawerBody>
            <Observer>
                {() => {
                    if (store.initialLoadState.isLoaded) {
                        return <UpsertForm />;
                    }
                    else if (store.initialLoadState.isError) {
                        const appError = toAppError(store.initialLoadState.error);
                        return (
                            <PageError
                                error={appError}
                                onRetry={() => store.loadInitialData()}
                            />
                        );
                    }
                    return (<AdminPageLoader />);
                }}
            </Observer>
        </QuickDrawerBody>
    );
}

function UpsertForm() {
    const { t } = useTranslation(facilityAvailabilityNamespace);
    const store = useUpsertFacilityUnavailabilityStore();
    return (
        <div className="space-y-6">
            <TextField
                label={t("facilityHolidayFields.reason.label")}
                required
                field={store.reason}
                placeholder={t("facilityHolidayFields.reason.placeholder")}
            />
            <div className="grid grid-cols-2 gap-4">
                <DateField
                    label={t("facilityHolidayFields.fromDate.label")}
                    required
                    field={store.fromDate}
                    placeholder={t("facilityHolidayFields.fromDate.placeholder")}
                />
                <DateField
                    label={t("facilityHolidayFields.toDate.label")}
                    required
                    field={store.toDate}
                    placeholder={t("facilityHolidayFields.toDate.placeholder")}
                />
            </div>

            <Observer>
                {() => {
                    if (!store.fromDate.value || !store.toDate.value) {
                        return null;
                    }
                    return (
                        <div className="space-y-3">
                            <RadioGroup
                                value={store.isFullDate ? 'full' : 'custom'}
                                onValueChange={(value) => store.setFullDate(value === 'full')}
                                className="space-y-2"
                            >
                                <RadioField
                                    id="radio-full"
                                    value="full"
                                    label={store.isSameLocalDay ? t("facilityHolidayFields.dateType.fullDay") : t("facilityHolidayFields.dateType.allDays")}
                                />
                                <RadioField
                                    id="radio-custom"
                                    value="custom"
                                    label={t("facilityHolidayFields.dateType.custom")}
                                />
                            </RadioGroup>

                            <Observer>
                                {() => (!store.isFullDate ? (
                                    <div className="grid grid-cols-2 gap-4 pt-2">
                                        <TimeField
                                            label={t("facilityHolidayFields.startTime.label")}
                                            required
                                            field={store.startTime}
                                        />
                                        <TimeField
                                            label={t("facilityHolidayFields.endTime.label")}
                                            required
                                            field={store.endTime}
                                        />
                                    </div>
                                ) : null)}
                            </Observer>
                        </div>
                    );
                }}
            </Observer>

            <TextAreaField
                label={t("facilityHolidayFields.notes.label")}
                field={store.description}
                placeholder={t("facilityHolidayFields.notes.placeholder")}
                rows={2}
            />
        </div>
    );
}
