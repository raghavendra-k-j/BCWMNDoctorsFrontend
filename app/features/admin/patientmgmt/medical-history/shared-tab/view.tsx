import type { AppError } from "@/core/error/app-error";
import { MedicalHistoryInputType } from "@/domain/medical-history/models/med-history-input-type";
import type { MedHistoryMasterOptionItem } from "@/domain/medical-history/models/med-history-master";
import { PageError } from "@/features/common/shared/components/page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { RecordButton, type RecordButtonCompletion, type RecordButtonRef, type RecordButtonStatus } from "@/features/transcribe";
import { medHistoryNamespace } from "@/i18n/namespaces";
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
import { Center } from "@/ui/components/center";
import { AlertTriangle } from "lucide-react";
import { DataStatus } from "@/ui/utils/data-state";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef, useState, type MutableRefObject } from "react";
import { useTranslation } from "react-i18next";
import { MedHistoryTitleBar, type NavTabItemConfig } from "../components";
import type { MedicalHistoryEditable } from "../medical-history-editable";
import type { MedicalHistoryTab } from "../menu";
import { Checkbox, Select, TextArea, TextInput } from "./components";
import { NoDataAnswer, SharedMedicalHistoryContext, SharedMedicalHistoryStore, useSharedMedicalHistoryStore } from "./store";
import { MhTable, MhTbody, MhTd, MhTh, MhThead, MhTr } from "./table";
import { TableFooter } from "./table-footer";

export function SharedMedicalHistoryView({
    store,
    tabConfig,
    showHeader = true,
    recordButtonRef,
    onRecordingStatusChange,
    onRecordingCompletionChange,
    onRecordingErrorChange,
}: {
    store: SharedMedicalHistoryStore;
    tabConfig: NavTabItemConfig<MedicalHistoryTab>;
    showHeader?: boolean;
    recordButtonRef?: MutableRefObject<RecordButtonRef | null>;
    onRecordingStatusChange?: (status: RecordButtonStatus) => void;
    onRecordingCompletionChange?: (completion: RecordButtonCompletion) => void;
    onRecordingErrorChange?: (error: AppError | null) => void;
}) {
    
    useEffect(() => {
        store.mount();
        return () => {
            store.unmount();
        };
    }, [store]);
    
    return (
        <SharedMedicalHistoryContext.Provider value={store}>
            <Observer>
                {() => {
                    if (!store.isDataProviderReady) {
                        return <LoaderView />;
                    }
                    const state = store.initDataState;
                    switch (state.state) {
                        case DataStatus.INIT: {
                            return <LoaderView />;
                        }
                        case DataStatus.LOADING: {
                            return <LoaderView />;
                        }
                        case DataStatus.ERROR: {
                            const appError = state.error;
                            return <ErrorView appError={appError!} />;
                        }
                        case DataStatus.LOADED: {
                            return (
                                <TableContainer
                                    tabConfig={tabConfig}
                                    showHeader={showHeader}
                                    recordButtonRef={recordButtonRef}
                                    onRecordingStatusChange={onRecordingStatusChange}
                                    onRecordingCompletionChange={onRecordingCompletionChange}
                                    onRecordingErrorChange={onRecordingErrorChange}
                                />
                            );
                        }
                        default:
                            return null;
                    }
                }}
            </Observer>
        </SharedMedicalHistoryContext.Provider>
    );
}

function LoaderView() {
    return (<div className="w-full h-full flex flex-1 flex-col p-8">
        <Center><AdminPageLoader /></Center>
    </div>);
}

function ErrorView({ appError }: { appError: AppError }) {
    const store = useSharedMedicalHistoryStore();
    return (
        <div className="w-full h-full flex">
            <Center className="w-full h-full p-8">
                <PageError
                    error={appError}
                    onRetry={() => store.loadInitData()}
                />
            </Center>
        </div>
    );
}


function ToggleButton({
    label,
    isActive,
    activeClassName,
    position,
    onClick,
    disabled = false,
}: {
    label: string,
    isActive: boolean,
    activeClassName: string,
    position: "left" | "right",
    onClick: () => void,
    disabled?: boolean
}) {
    const defaultClassName = "bg-white text-gray-700 border-gray-300 hover:bg-gray-50";
    const borderClass = position === "left" ? "border" : "border-t border-b border-r";
    const radiusClass = position === "left" ? "rounded-l-md" : "rounded-r-md";

    return (
        <button
            type="button"
            className={`px-3 py-1 text-sm font-semibold cursor-pointer transition-colors ${borderClass} ${radiusClass} ${isActive ? activeClassName : defaultClassName} ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
            onClick={onClick}
            disabled={disabled}
        >
            {label}
        </button>
    );
}

function NoDataToggle() {
    const store = useSharedMedicalHistoryStore();
    const { t } = useTranslation(medHistoryNamespace);
    const [showConfirm, setShowConfirm] = useState(false);

    const handleNoClick = () => {
        if (store.readOnly) return;
        if (store.noDataAnswer === NoDataAnswer.YES && store.selectedCount > 0) {
            setShowConfirm(true);
            return;
        }
        store.setNoDataAnswer(NoDataAnswer.NO);
    };

    return (
        <>
            <Observer>
                {() => (
                    <div className="flex flex-row">
                        <ToggleButton
                            label="Yes"
                            isActive={store.noDataAnswer === NoDataAnswer.YES}
                            activeClassName="bg-green-600 text-white border-green-600"
                            position="left"
                            onClick={() => !store.readOnly && store.setNoDataAnswer(NoDataAnswer.YES)}
                            disabled={store.readOnly}
                        />
                        <ToggleButton
                            label="No"
                            isActive={store.noDataAnswer === NoDataAnswer.NO}
                            activeClassName="bg-red-600 text-white border-red-600"
                            position="right"
                            onClick={handleNoClick}
                            disabled={store.readOnly}
                        />
                    </div>
                )}
            </Observer>

            <AlertDialog open={showConfirm} onOpenChange={(open) => !open && setShowConfirm(false)}>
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
                                    {t("clearDataDialog.title")}
                                </AlertDialogTitle>

                                <AlertDialogDescription
                                    className="text-secondary"
                                    style={{
                                        fontSize: "var(--dialog-body-font-size)",
                                        lineHeight: "var(--dialog-body-line-height)",
                                    }}
                                >
                                    {t("clearDataDialog.description", { count: store.selectedCount })}
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                        </div>
                    </div>

                    <AlertDialogFooter
                        className="flex-row justify-end gap-2 px-5 py-3.5 border-t border-neutral-100 sm:space-x-0 shrink-0"
                        style={{ backgroundColor: "var(--dialog-footer-bg)" }}
                    >
                        <Button variant="outline" onClick={() => setShowConfirm(false)}>
                            {t("clearDataDialog.cancel")}
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={() => {
                                store.setNoDataAnswer(NoDataAnswer.NO);
                                setShowConfirm(false);
                            }}
                        >
                            {t("clearDataDialog.confirm")}
                        </Button>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}

function QuestionRow() {
    const store = useSharedMedicalHistoryStore();
    return (
        <Observer>
            {() => (
                <div className="min-h-11 bg-surface border-b border-default py-2 px-4 flex flex-row items-center justify-between">
                    <div className="flex flex-row items-center gap-3">
                        <span className="text-sm text-secondary">{store.category.confirmationQuestion}</span>
                        <NoDataToggle />
                    </div>
                    {store.showTable && (
                        <div className="flex items-center gap-3 select-none">
                            <label className="flex items-center gap-1.5 cursor-pointer" style={{ fontSize: "var(--font-size-secondary)" }}>
                                <input
                                    type="checkbox"
                                    checked={store.showOnlySelected}
                                    onChange={() => store.setShowOnlySelected(!store.showOnlySelected)}
                                    className="w-3.5 h-3.5 rounded border-(--color-border-default) accent-primary-600 cursor-pointer"
                                />
                                <span className="text-secondary">Filled ({store.selectedCount})</span>
                            </label>
                            {store.hasBlockingUnresolvedVoice && (
                                <label className="flex items-center gap-1.5 cursor-pointer" style={{ fontSize: "var(--font-size-secondary)" }}>
                                    <input
                                        type="checkbox"
                                        checked={store.showOnlyWarnings}
                                        onChange={() => store.setShowOnlyWarnings(!store.showOnlyWarnings)}
                                        className="w-3.5 h-3.5 rounded border-(--color-border-default) accent-red-600 cursor-pointer"
                                    />
                                    <span className="text-secondary">Warnings ({store.unresolvedVoiceItems.length})</span>
                                </label>
                            )}
                        </div>
                    )}
                </div>
            )}
        </Observer>
    );
}

function TableContainer({
    tabConfig,
    showHeader,
    recordButtonRef,
    onRecordingStatusChange,
    onRecordingCompletionChange,
    onRecordingErrorChange,
}: {
    tabConfig: NavTabItemConfig<MedicalHistoryTab>,
    showHeader: boolean,
    recordButtonRef?: MutableRefObject<RecordButtonRef | null>,
    onRecordingStatusChange?: (status: RecordButtonStatus) => void,
    onRecordingCompletionChange?: (completion: RecordButtonCompletion) => void,
    onRecordingErrorChange?: (error: AppError | null) => void,
}) {
    const store = useSharedMedicalHistoryStore();
    const scrollContainerRef = useRef<HTMLDivElement>(null);

    return (
        <div className="flex flex-col flex-1 h-full">
            <Observer>
                {() => {
                    const badgeText = store.selectedCount > 0 ? `${store.selectedCount}` : undefined;

                    if (!showHeader) {
                        return null;
                    }

                    return (
                        <MedHistoryTitleBar
                            icon={tabConfig.icon}
                            iconFg={tabConfig.iconFg}
                            label={tabConfig.label}
                            badge={badgeText}
                            badgeBg={tabConfig.badgeBg}
                            badgeFg={tabConfig.badgeFg}
                            rightContent={
                                (store.showTable && !store.readOnly) ? (
                                    <RecordButton
                                        key={store.category.value}
                                        ref={recordButtonRef}
                                    prompt={() => store.getTranscriptionPrompt()}
                                    onResult={(e) => store.handleTranscriptionResult(e)}
                                    onStatusChange={onRecordingStatusChange}
                                    onCompletionChange={onRecordingCompletionChange}
                                    onTranscriptionError={({ error }) => onRecordingErrorChange?.(error)}
                                />
                            ) : null
                    }
                        />
                    );
                }}
            </Observer>
            <QuestionRow />
            <Observer>
                {() => store.showTable ? (
                    <div ref={scrollContainerRef} className="flex flex-col flex-1 overflow-y-auto">
                        <Table scrollContainerRef={scrollContainerRef} />
                    </div>
                ) : null}
            </Observer>
        </div>
    );
}

function Table({ scrollContainerRef }: { scrollContainerRef: React.RefObject<HTMLDivElement | null> }) {
    const store = useSharedMedicalHistoryStore();

    const handleItemAdded = () => {
        // Scroll to bottom of the table container when a new item is added
        // Use double requestAnimationFrame to ensure:
        // 1. First RAF: React has committed changes to DOM
        // 2. Second RAF: Browser has painted, scrollHeight is accurate
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                if (scrollContainerRef.current) {
                    scrollContainerRef.current.scrollTo({
                        top: scrollContainerRef.current.scrollHeight,
                        behavior: 'smooth'
                    });
                }
            });
        });
    };

    return (
        <MhTable>
            <TableHeader />
            <Observer>
                {() => (<MhTbody>
                    {store.visibleEditableData.map((item) => {
                        return (
                            <TableRow key={item.medicalHistoryMasterId} item={item} />
                        );
                    })}
                </MhTbody>)}
            </Observer>
            {!store.readOnly && <TableFooter store={store} onItemAdded={handleItemAdded} />}
        </MhTable>
    );
}


function TableHeader() {
    const store = useSharedMedicalHistoryStore();
    return (
        <Observer>
            {() => (
                <MhThead>
                    <MhTr className="bg-gray-100">
                        <MhTh style={{ minWidth: "200px", maxWidth: "240px" }}>{store.columnConfig.nameColumnLabel}</MhTh>
                        <MhTh>{store.columnConfig.optionsLabel || "Options"}</MhTh>
                        {store.columnConfig.showSinceColumn && <MhTh>{store.columnConfig.sinceLabel || "Since"}</MhTh>}
                        {store.columnConfig.showNotesColumn && <MhTh>Notes</MhTh>}
                        {store.columnConfig.showRiskColumn && <MhTh>Risk</MhTh>}
                        {store.columnConfig.showPlanOfManagementColumn && <MhTh>Plan of Management</MhTh>}
                    </MhTr>
                </MhThead>
            )}
        </Observer>
    );
}

function TableRow({ item }: { item: MedicalHistoryEditable }) {
    const store = useSharedMedicalHistoryStore();
    return (
        <Observer>
            {() => (
                <MhTr 
                    key={item.medicalHistoryMasterId} 
                    className={item.isRisk.isTrue ? "bg-red-50" : item.isSelected ? "bg-yellow-50/80" : ""}
                >
                    <NameCell item={item} />
                    <OptionsCell item={item} />
                    {store.columnConfig.showSinceColumn && <SinceCell item={item} />}
                    {store.columnConfig.showNotesColumn && <NotesCell item={item} />}
                    {store.columnConfig.showRiskColumn && <RiskCell item={item} />}
                    {store.columnConfig.showPlanOfManagementColumn && <PlanOfManagementCell item={item} />}
                </MhTr>
            )}
        </Observer>
    );
}

function NameCell({ item }: { item: MedicalHistoryEditable }) {
    return (
        <MhTd 
            style={{ minWidth: "200px", maxWidth: "240px" }} 
            className="text-sm font-medium break-words"
        >
            {item.name}
        </MhTd>
    );
}

function OptionsCell({ item }: { item: MedicalHistoryEditable }) {
    const store = useSharedMedicalHistoryStore();
    return (
        <MhTd>
            <Observer>
                {() => {
                    if (item.inputType === MedicalHistoryInputType.FREE_TEXT) {
                        return (
                            <TextArea
                                value={item.textValue}
                                onChange={(value) => {
                                    if (store.readOnly) {
                                        return;
                                    }

                                    item.setValue(value);
                                }}
                                placeholder="Enter text"
                                minRows={1}
                                disabled={store.readOnly}
                            />
                        );
                    }
                    const isMultiSelect = item.inputType === MedicalHistoryInputType.MULTI_SELECT;
                    return (
                        <Select<MedHistoryMasterOptionItem>
                            options={item.visibleOptions}
                            value={isMultiSelect ? item.selectedOptionIds : (item.selectedOptionIds[0] ?? "")}
                            onChange={(value) => {
                                if (store.readOnly) {
                                    return;
                                }

                                item.setValue(value);
                            }}
                            getLabel={(opt) => opt.name}
                            getValue={(opt) => opt.medHistoryMasterOptionId}
                            placeholder={item.noOptionLabel ?? "Select Option"}
                            multiple={isMultiSelect}
                            clearOptionLabel={item.noOptionLabel ?? "Select Option"}
                            clearOptionPosition={item.noOptionPosition ?? "TOP"}
                            disabled={store.readOnly}
                            warningMessage={item.unresolvedVoiceMessage}
                            onDismissWarning={() => item.dismissUnresolvedVoiceOption()}
                        />
                    );
                }}
            </Observer>
        </MhTd>
    );
}

function SinceCell({ item }: { item: MedicalHistoryEditable }) {
    const store = useSharedMedicalHistoryStore();
    return (
        <MhTd>
            <Observer>
                {() => (<TextInput
                    value={item.since}
                    onChange={(value) => {
                        if (store.readOnly) {
                            return;
                        }

                        item.setSince(value);
                    }}
                    placeholder={store.columnConfig.sinceLabel || "Since"}
                    disabled={!item.isSelected || store.readOnly}
                />)}
            </Observer>
        </MhTd>
    );
}

function NotesCell({ item }: { item: MedicalHistoryEditable }) {
    const store = useSharedMedicalHistoryStore();
    return (
        <MhTd>
            <Observer>
                {() => (<TextArea
                    value={item.notes}
                    onChange={(value) => {
                        if (store.readOnly) {
                            return;
                        }

                        item.setNotes(value);
                    }}
                    placeholder="Notes"
                    minRows={1}
                    maxRows={4}
                    disabled={!item.isSelected || store.readOnly}
                />)}
            </Observer>
        </MhTd>
    );
}

function RiskCell({ item }: { item: MedicalHistoryEditable }) {
    const store = useSharedMedicalHistoryStore();
    return (
        <MhTd>
            <Observer>
                {() => (
                    <div className="flex items-center justify-center h-full w-full">
                        <Checkbox
                            checked={item.isRisk.isTrue}
                            onChange={() => {
                                if (store.readOnly) {
                                    return;
                                }

                                item.toggleRisk();
                            }}
                            disabled={!item.isSelected || store.readOnly}
                        />
                    </div>
                )}
            </Observer>
        </MhTd>
    );
}

function PlanOfManagementCell({ item }: { item: MedicalHistoryEditable }) {
    const store = useSharedMedicalHistoryStore();
    return (
        <MhTd>
            <Observer>
                {() => (<TextArea
                    value={item.planOfManagement}
                    onChange={(value) => {
                        if (store.readOnly) {
                            return;
                        }

                        item.setPlanOfManagement(value);
                    }}
                    placeholder="Plan of management"
                    minRows={1}
                    maxRows={4}
                    disabled={!item.isSelected || store.readOnly}
                />)}
            </Observer>
        </MhTd>
    );
}
