import { Observer, observer } from "mobx-react-lite";
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate, useParams } from "react-router-dom";
// Import your actual components
import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { VisitInternalCategory } from "@/domain/appt/models/visit-internal-category";
import { useAppStore } from "@/features/app-shell/context";
import { PageForbidden } from "@/features/common/shared/components/page-forbidden";
import { useSessionStore } from "@/features/session/context";
import { AdminFixedMain, AdminMain } from "@/features/shared/components/admin-containers/admin-main";
import {
  AdminActionsGroup,
  AdminPageHeaderBar,
  AdminTitleGroup
} from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminFixedContainer, AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { SaveButton } from "@/features/shared/components/button/save-button";
import { DataTableContainer } from "@/features/shared/components/containers/data-table-container";
import { DataTable, DataTableFooter } from "@/features/shared/components/datatable";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/components";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageForbidden } from "@/features/shared/components/states/admin-page-forbidden";
import { UnsavedChangesGuard } from "@/features/shared/components/unsaved";
import { canViewAncPncVisit, canCreateAncPncVisit, canPrintAncPncVisit } from "@/features/shared/permissions";
import { RecordButton } from "@/features/transcribe";
import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
import { Button } from "@/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/ui/components/dialog";
import { SearchInput } from "@/ui/components/search-input";
import { cn } from "@/ui/utils/cn";
import { Calendar, FileText, Pill, Printer, TestTube } from "lucide-react";
import { useVisitApptStore } from "../components/visit-appt/store";
import VisitApptContextProvider from "../components/visit-appt/view";
import { useConsultationColumns } from "./columtable";
import { ConsultationSidebar } from "./consultation-sidebar";
import { ConsultationFormContext, useConsultationFormStore } from "./context";
import { GenericFilterPopover } from "./fliter";
import TestsScansSection from "./labsscans/page";
import FollowUpSection from "./nextappointment/page";
import { PregnancyDataInline } from "./pregnancy-data-inline";
import { PrescriptionSection } from "./presciptiontab/presciption";
import { ConsultationFormStore } from "./store";
import { generateConsultationFormPrompt, handleConsultationTranscriptionResult, useConsultationTranscription } from "./transcription";
import { TwoColumnScrollableLayout } from "./twocolumn";
import VisitFormTab from "./visitform/page";
// Helper functions to build routes
const buildConsultationFormRoute = (patientId: string | number) => {
  return `/admin/patients/${patientId}/consultation-form`;
};

const buildConsultationFormAddRoute = (patientId: string | number) => {
  return `/admin/patients/${patientId}/consultation-form/add`;
};

// Main component - wraps with VisitApptContextProvider
export default function ConsultationFormPage() {
  const { patientId } = useParams<{ patientId: string }>();
  if (!patientId) {
    throw new Error("Patient ID is required");
  }

  // Check Permission
  // Either User must be patient or staff with view permission
  const sessionStore = useSessionStore();
  const hasViewPermission = (sessionStore.currentUser.isStaff && canViewAncPncVisit(sessionStore.adminUser.sessionRole)) || sessionStore.currentUser.isPatient; 
  if (!hasViewPermission) {
    return (<AdminMain centered scrollable>
      <PageForbidden />
    </AdminMain>);
  }

  return (
    <VisitApptContextProvider
      patientId={patientId}
      visitInternalCategory={VisitInternalCategory.OBSTETRICS}
      visitId={null}
    >
      <ConsultationFormPageInner patientId={patientId} />
    </VisitApptContextProvider>
  );
}

// Inner component - creates store where visitApptStore is available
function ConsultationFormPageInner({ patientId }: { patientId: string }) {
  const location = useLocation();
  const storeRef = useRef<ConsultationFormStore | null>(null);
  const sessionStore = useSessionStore();
  const appStore = useAppStore();
  const visitApptStore = useVisitApptStore();

  // Initialize store only once - prevents store recreation on re-renders
  if (!storeRef.current) {
    storeRef.current = new ConsultationFormStore(sessionStore, appStore, visitApptStore);
  }

  useEffect(() => {
    if (!storeRef.current) return;

    const store = storeRef.current;
    const isAddRoute = location.pathname.endsWith('/add');
    const isBaseRoute = location.pathname === buildConsultationFormRoute(patientId);

    logger.info("Route changed:", {
      pathname: location.pathname,
      isAddRoute,
      isBaseRoute,
      currentMode: store.mode
    });

    // Load consultations data on initial mount
    if (store.loadState.isInit) {
      store.loadConsultations(patientId);
    }

    // Handle route-based mode changes
    if (isAddRoute) {
      if (!store.isAddMode) {
        store.enterAddMode();
      }
    } else if (isBaseRoute) {
      // View mode - exit form if it's open
      if (store.isFormOpen) {
        logger.info("Exiting form mode due to navigation to base route");
        store.exitFormMode();
      }
    }
  }, [patientId, location.pathname]);

  return (
    <ConsultationFormContext.Provider value={storeRef.current}>
      <PageInner />
    </ConsultationFormContext.Provider>
  );
}

function PageInner() {
  const store = useConsultationFormStore();
  const sessionStore = useSessionStore();
  const { t } = useTranslation("visithistory");
  const navigate = useNavigate();
  const location = useLocation();
  const { patientId } = useParams<{ patientId: string }>();
  const [showUnsavedChangesDialog, setShowUnsavedChangesDialog] = useState(false);
  const [viewMoreData, setViewMoreData] = useState<{
    title: string;
    content: string;
    visitNumber: string;
  } | null>(null);

  // Enable voice transcription
  useConsultationTranscription(store);

  const handleEdit = (consultationId: string) => {
    logger.info("handleEdit called with consultationId:", consultationId);
    // Just call the store method directly, no navigation
    store.enterEditMode(consultationId);
  };

  const handleAddNew = () => {
    if (patientId) {
      navigate(buildConsultationFormAddRoute(patientId));
    }
  };

  const handleCancel = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
    }

    if (store.hasUnsavedChanges) {
      setShowUnsavedChangesDialog(true);
    } else {
      // Exit form mode and navigate
      store.exitFormMode();
      navigateToList();
    }
  };

  const handleDiscardChanges = () => {
    setShowUnsavedChangesDialog(false);
    store.exitFormMode();
    store.resetForm();
    navigateToList();
  };

  const navigateToList = () => {
    if (patientId) {
      logger.info("Navigating to list view:", buildConsultationFormRoute(patientId));
      // Always navigate to base consultation form route
      navigate(buildConsultationFormRoute(patientId));
    }
  };
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await store.saveConsultation();

    // Only navigate back on add mode, stay on form in edit mode
    if (success && store.isAddMode) {
      store.exitFormMode();
      navigateToList();
    }
  };
  // const handleSubmit = async (e: React.FormEvent) => {
  //   e.preventDefault();
  //   const success = await store.saveConsultation();

  //   if (success !== false) {
  //     store.exitFormMode();
  //     navigateToList();
  //   }
  // };

  const handleRetry = () => {
    if (store.currentPatientId) {
      store.loadConsultations(store.currentPatientId);
    }
  };

  const handleViewMore = (data: {
    title: string;
    content: string;
    visitNumber: string;
  }) => {
    setViewMoreData(data);
  };

  const handlePrint = (visitId: number) => {
    store.printSingleConsultation(visitId);
  };

  return (
    <AdminFixedMain asChild>
      <form onSubmit={handleSubmit} autoComplete="off" className="h-full">
        <AdminPageHeaderBar>
          <AdminTitleGroup>
            <Observer>
              {() => (
                <>
                  {/* ---------- VIEW MODE ---------- */}
                  {store.isViewMode && (
                    <AdminPageCrumb

                      title={t("visit.history")}
                      variant="active"
                      icon={FileText}
                    />
                  )}

                  {/* ---------- ADD MODE ---------- */}
                  {store.isAddMode && (
                    <>
                      <AdminPageCrumb
                        title={t("visit.history")}
                        variant="inactive"
                        icon={FileText}
                        onClick={handleCancel}   // 👈 Click behaves like Cancel button

                      />
                      <AdminPageCrumbSeparator />

                      <AdminPageCrumb
                        title={t("add.visit")}
                        variant="active"
                        icon={FileText}
                      />
                    </>
                  )}

                  {/* ---------- EDIT MODE ---------- */}
                  {store.isEditMode && (
                    <>
                      <AdminPageCrumb
                        title={t("visit.history")}
                        variant="inactive"
                        icon={FileText}
                        onClick={handleCancel}   // 👈 Click behaves like Cancel button

                      />
                      <AdminPageCrumbSeparator />

                      <AdminPageCrumb
                        title={t("edit.visit")}
                        variant="active"
                        icon={FileText}
                      />
                    </>
                  )}
                </>
              )}
            </Observer>
          </AdminTitleGroup>

          {/* Pregnancy Data Display - Only show when form is open */}
          <Observer>
            {() => (
              store.isFormOpen ? <PregnancyDataInline data={store.pregnancyData} /> : null
            )}
          </Observer>




          <Observer>
            {() => {
              if (store.isFormOpen) {
                return (
                  <AdminActionsGroup>
                    <RecordButton
                      prompt={generateConsultationFormPrompt}
                      onResult={(result) => handleConsultationTranscriptionResult(result, store)}
                    />
                    <Button
                      variant="outline"
                      type="button"
                      onClick={handleCancel}
                      disabled={store.submitState.isLoading}
                    >
                      {t("cancel")}
                    </Button>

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
                  </AdminActionsGroup>
                );
              }

              return (
                <AdminActionsGroup className="flex-1 justify-end">
                  <SearchInput
                    className="w-full max-w-sm"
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
                    {() =>
                      {
                        const hasPrintPermission = sessionStore.currentUser.isStaff ? canPrintAncPncVisit(sessionStore.adminUser.sessionRole) : true;
                        return (store.selectedItems.size > 0 && hasPrintPermission) ? (
                          <Button variant="outline" onClick={() => store.printSelectedConsultations()}>
                            <Printer className="h-4 w-4 mr-2" />
                            {t("print.selected", { count: store.selectedItems.size })}
                          </Button>
                        ) : null;
                      }
                    }
                  </Observer>

                  {sessionStore.currentUser.isStaff && canCreateAncPncVisit(sessionStore.adminUser.sessionRole) && (
                    <Button
                      variant="default"
                      onClick={handleAddNew}
                    >
                      {t("add.visit")}
                    </Button>
                  )}
                </AdminActionsGroup>
              );
            }}
          </Observer>
        </AdminPageHeaderBar>

        <AdminScrollableContainer>
          <Observer>
            {() => {
              if (store.loadState.isLoading || store.visitNumberLoadState.isLoading) {
                return (
                  <div className="flex justify-center items-center h-64">
                    <p className="text-slate-500">{t("loading")}</p>
                  </div>
                );
              }

              if (store.isFormOpen) {
                const formError = store.loadState.isError ? store.loadState.error : store.visitNumberLoadState.isError ? store.visitNumberLoadState.error : null;

                if (formError) {
                  if ((formError as any).statusCode === 403 || formError.code === "403") {
                    return <AdminPageForbidden />;
                  }
                  return (
                    <AdminPageError
                      appError={formError}
                      onRetry={() => {
                        if (store.loadState.isError && store.editingConsultationId && store.currentPatientId) {
                          store.loadConsultationByVisitHistoryId(store.currentPatientId, parseInt(store.editingConsultationId));
                        } else if (store.visitNumberLoadState.isError && store.currentPatientId) {
                          store.fetchVisitNumberForPatient(store.currentPatientId);
                        }
                      }}
                    />
                  );
                }

                return (
                  <UnsavedChangesGuard hasUnsavedChanges={() => store.hasUnsavedChanges}>
                    <VisitApptContextProvider
                      patientId={store.currentPatientId || ""}
                      visitInternalCategory={VisitInternalCategory.OBSTETRICS}
                      visitId={store.editingConsultationId || null}
                    >
                      <ConsultationFormContent />
                    </VisitApptContextProvider>
                  </UnsavedChangesGuard>
                );
              }

              return (
                <ConsultationTableContent
                  handleEdit={handleEdit}
                  handleRetry={handleRetry}
                  handleViewMore={handleViewMore}
                  handlePrint={handlePrint}
                />
              );
            }}
          </Observer>
        </AdminScrollableContainer>

        <ConfirmationDialog
          open={showUnsavedChangesDialog}
          onOpenChange={setShowUnsavedChangesDialog}
          title={t("leave.without.saving")}
          description={t("unsaved.changes.warning")}
          confirmLabel={t("leave.without.saving.button")}
          cancelLabel={t("stay.on.page")}
          onConfirm={handleDiscardChanges}
          variant="destructive"
        />

        <Dialog open={!!viewMoreData} onOpenChange={() => setViewMoreData(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {viewMoreData?.title}
                {viewMoreData?.visitNumber && (
                  <span className="text-sm text-muted-foreground ml-2">
                    ({t("visit")} #{viewMoreData.visitNumber})
                  </span>
                )}
              </DialogTitle>
            </DialogHeader>
            <div className="mt-4 p-4 bg-muted/50 rounded-md max-h-[60vh] overflow-y-auto">
              <p className="whitespace-pre-wrap">{viewMoreData?.content}</p>
            </div>
            <div className="flex justify-end mt-4">
              <Button
                variant="outline"
                onClick={() => setViewMoreData(null)}
              >
                {t("close")}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </form>
    </AdminFixedMain>
  );
}

// Table component
function ConsultationTableContent({
  handleEdit,
  handleRetry,
  handleViewMore,
  handlePrint
}: {
  handleEdit: (consultationId: string) => void;
  handleRetry: () => void;
  handleViewMore: (data: {
    title: string;
    content: string;
    visitNumber: string;
  }) => void;
  handlePrint: (visitId: number) => void;
}) {
  const store = useConsultationFormStore();
  const { t } = useTranslation("visithistory");

  const columns = useConsultationColumns({
    onEdit: handleEdit,
    store,
    onViewMore: handleViewMore,
    onPrint: handlePrint,
    isPatientContext: false
  });

  return (
    <DataTableContainer>
      <Observer>
        {() => (
          <DataTable
            columns={columns}
            isInit={() => false}
            isLoading={() => store.loadState.isLoading}
            isError={() => store.loadState.isError}
            isLoaded={() => store.loadState.isLoaded}
            getError={() => store.loadState.error ?? new Error("Unknown Error")}
            getData={() => store.consultations}
            errorRenderFn={(error) => {
              const appError = toAppError(error);
              return (
                <DataTableError
                  message={appError.message}
                  description={appError.description}
                  retryOptions={{ onRetry: handleRetry }}
                />
              );
            }}
            emptyRenderFn={() => (
              <DataTableEmpty description={t("no.consultation.records")} />
            )}
          />
        )}
      </Observer>

      <Observer>
        {() => store.loadState.isLoaded ? (
          <DataTableFooter
            currentPage={store.currentPage - 1}
            pageSize={store.pageSize}
            totalItems={store.totalItems}
            onPageChange={(page) => store.changePage(page + 1)}
            onPageSizeChange={(size) => store.changePageSize(size)}
          />
        ) : null}
      </Observer>
    </DataTableContainer>
  );
}

export const ConsultationFormContent = observer(function ConsultationFormContent() {
  const store = useConsultationFormStore();
  const { t } = useTranslation("visithistory");
  const [activeTab, setActiveTab] = useState<'form' | 'prescriptions' | 'TestsScansSection' | 'Nextappointment'>('form');


  return (
    <AdminFixedContainer>
      {/* TABS */}
      <div className="bg-white shadow-sm mb-4">
        <nav className="flex">
          {[
            { key: "form", label: t("visit.form"), icon: FileText },
            { key: "TestsScansSection", label: t("labs.scans"), icon: TestTube },
            { key: "prescriptions", label: t("prescriptions"), icon: Pill },
            { key: "Nextappointment", label: t("next.appointment"), icon: Calendar },
          ].map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveTab(key as any)}
              className={cn(
                "flex items-center gap-2 px-6 py-3 border-b-2 text-sm font-medium",
                activeTab === key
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

      {/* CONTENT */}
      <div className="p-6">
        {activeTab === "form" && (
          <TwoColumnScrollableLayout
            left={<VisitFormTab />}
            right={<ConsultationSidebar />}
          />
        )}

        {activeTab === "TestsScansSection" && (
          <TwoColumnScrollableLayout
            left={<TestsScansSection />}
            right={<ConsultationSidebar />}
          />
        )}

        {activeTab === "prescriptions" && (
          <TwoColumnScrollableLayout
            left={<PrescriptionSection />}
            right={<ConsultationSidebar />}
          />
        )}

        {activeTab === "Nextappointment" && (
          <TwoColumnScrollableLayout
            left={<FollowUpSection />}
            right={<ConsultationSidebar />}
          />
        )}
      </div>
    </AdminFixedContainer>
  );
});

