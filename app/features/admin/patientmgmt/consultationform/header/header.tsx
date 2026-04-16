import { Observer } from "mobx-react-lite";
import React from "react";
import { useTranslation } from "react-i18next";
import { Calendar, FileText, Hash, Pill, Printer, TestTube } from "lucide-react";
import { Button } from "@/ui/components/button";
import { cn } from "@/ui/utils/cn";
import { SearchInput } from "@/ui/components/search-input";
import {
    AdminActionsGroup,
    AdminPageHeaderBar,
    AdminTitleGroup
} from "@/features/shared/components/admin-containers/admin-page-header-container";
import { PageCrumb, PageCrumbSeparator } from "@/features/common/app-layout";
import { SaveButton } from "@/features/shared/components/button/save-button";
import { canCreateAncPncVisit, canPrintAncPncVisit } from "@/features/shared/permissions";
import { useSessionStore } from "@/features/session/context";
import { RecordButton } from "@/features/transcribe";

import { useConsultationFormStore } from "../context";
import { GenericFilterPopover } from "../fliter";
import { PregnancyDataInline } from "./pregnancy-data-inline";
import { generateConsultationFormPrompt, handleConsultationTranscriptionResult } from "../transcription";

export interface ConsultationHeaderProps {
    onCancel: (e?: React.MouseEvent) => void;
    onAddNew: () => void;
}

export function ConsultationHeader({ onCancel, onAddNew }: ConsultationHeaderProps) {
    const store = useConsultationFormStore();
    const sessionStore = useSessionStore();
    const { t } = useTranslation("visithistory");

    return (
        <>
            <AdminPageHeaderBar className="flex-wrap gap-y-3 py-3">
                <AdminTitleGroup className="flex-wrap gap-y-2 max-w-full">
                    <Observer>
                        {() => (
                            <>
                                {/* ---------- VIEW MODE ---------- */}
                                {store.isViewMode && (
                                    <div className="flex items-center gap-3">
                                        <PageCrumb
                                            title={t("visit.history")}
                                            variant="active"
                                            icon={FileText}
                                        />

                                        <span className="text-tiny ">
                                            {t("v.stands.for.visit")}
                                        </span>
                                    </div>
                                )}

                                {/* ---------- ADD MODE ---------- */}
                                {store.isAddMode && (
                                    <>
                                        <PageCrumb
                                            title={t("visit.history")}
                                            variant="inactive"
                                            icon={FileText}
                                            onClick={onCancel}
                                        />
                                        <PageCrumbSeparator />

                                        <PageCrumb
                                            title={t("add.visit")}
                                            variant="active"
                                            icon={FileText}
                                        />
                                    </>
                                )}

                                {/* ---------- EDIT MODE ---------- */}
                                {store.isEditMode && (
                                    <>
                                        <PageCrumb
                                            title={t("visit.history")}
                                            variant="inactive"
                                            icon={FileText}
                                            onClick={onCancel}
                                        />
                                        <PageCrumbSeparator />

                                        <PageCrumb
                                            title={store.isReadOnly ? t("view.visit") : t("edit.visit")}
                                            variant="active"
                                            icon={FileText}
                                        />
                                    </>
                                )}
                            </>
                        )}
                    </Observer>
                </AdminTitleGroup>

                <Observer>
                    {() => (
                        store.isFormOpen ? <PregnancyDataInline data={store.pregnancyData} visitCategory={store.visitForm.visitCategory.value} /> : null
                    )}
                </Observer>

                <Observer>
                    {() => {
                        if (store.isFormOpen) {
                            return (
                                <AdminActionsGroup className="flex-wrap w-full sm:w-auto gap-2">
                                    {!store.isReadOnly && (
                                        <RecordButton
                                            prompt={generateConsultationFormPrompt}
                                            onResult={(result) => handleConsultationTranscriptionResult(result, store)}
                                        />
                                    )}
                                    <Button
                                        variant="outline"
                                        type="button"
                                        onClick={onCancel}
                                        disabled={store.submitState.isLoading}
                                    >
                                        {t("cancel")}
                                    </Button>

                                    {!store.isReadOnly && (
                                        <SaveButton
                                            text={
                                                store.submitState.isLoading
                                                    ? t("saving")
                                                    : store.isEditMode
                                                        ? t("update.visit")
                                                        : t("save.visit")
                                            }
                                            type="submit"
                                            loading={store.submitState.isLoading}
                                            disabled={store.submitState.isLoading}
                                        />
                                    )}
                                </AdminActionsGroup>
                            );
                        }

                        return (
                            <div className="flex flex-row flex-wrap w-full sm:w-auto justify-end gap-2 items-center">
                                <SearchInput
                                    className="flex-1 min-w-[200px]"
                                    placeholder={t("search.by.category")}
                                    onTextChanged={(text) => store.changeSearchQuery(text)}
                                />
                                <GenericFilterPopover
                                    store={store}
                                    filterConfig={{
                                        enableDate: true,
                                    }}
                                />

                                <Observer>
                                    {() => {
                                        const hasPrintPermission = sessionStore.currentUser.isStaff ? canPrintAncPncVisit(sessionStore.adminUser.sessionRole) : true;
                                        return (store.selectedItems.size > 0 && hasPrintPermission) ? (
                                            <Button variant="outline" type="button" onClick={() => store.printSelectedConsultations()}>
                                                <Printer className="h-4 w-4 mr-2" />
                                                {t("print.selected", { count: store.selectedItems.size })}
                                            </Button>
                                        ) : null;
                                    }}
                                </Observer>

                                {sessionStore.currentUser.isStaff && canCreateAncPncVisit(sessionStore.adminUser.sessionRole) && (
                                    <Button
                                        variant="default"
                                        type="button"
                                        onClick={onAddNew}
                                    >
                                        {t("add.visit")}
                                    </Button>
                                )}
                            </div>
                        );
                    }}
                </Observer>
            </AdminPageHeaderBar>
            {/* TABS */}
            <Observer>
                {() => store.isFormOpen ? (
                    <div className="bg-white shadow-sm overflow-x-auto scrollbar-hide">
                        <nav className="flex whitespace-nowrap min-w-max">
                            {[
                                { key: "form", label: t("visit.form"), icon: FileText },
                                { key: "TestsScansSection", label: t("labs.scans"), icon: TestTube },
                                { key: "prescriptions", label: t("prescriptions"), icon: Pill },
                                { key: "Nextappointment", label: t("next.appointment"), icon: Calendar },
                            ].map(({ key, label, icon: Icon }) => (
                                <button
                                    key={key}
                                    type="button"
                                    onClick={() => store.setActiveTab(key as any)}
                                    className={cn(
                                        "flex items-center gap-2 px-6 py-3 border-b-2 text-sm font-medium cursor-pointer",
                                        store.activeTab === key
                                            ? "border-primary text-primary"
                                            : "border-transparent text-muted-foreground hover:text-foreground"
                                    )}
                                >
                                    <Icon className="w-4 h-4" />
                                    {label}
                                </button>
                            ))}
                        </nav>
                    </div>
                ) : null}
            </Observer>
        </>
    );
}

