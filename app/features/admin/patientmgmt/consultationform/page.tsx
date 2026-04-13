import { Observer, observer } from "mobx-react-lite";
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { VisitInternalCategory } from "@/domain/appt/models/visit-internal-category";
import type { SortDirection } from "@/domain/common/models/sort-criteria";
import { useAppStore } from "@/features/app-shell/context";
import { PageForbidden } from "@/features/common/shared/components/page-forbidden";
import { useSessionStore } from "@/features/session/context";
import { AdminFixedMain, AdminMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { DataTableContainer } from "@/features/shared/components/containers/data-table-container";
import { DataTable, DataTableFooter } from "@/features/shared/components/datatable";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/components";
import { PageError } from "@/features/common/shared/components/page-error";
import { UnsavedChangesGuard } from "@/features/shared/components/unsaved";
import { canViewAncPncVisit } from "@/features/shared/permissions";
import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
import { useVisitApptStore } from "../components/visit-appt/store";
import VisitApptContextProvider from "../components/visit-appt/view";
import { useConsultationColumns, type ConsultationSortField } from "./columtable";
import { ConsultationSidebar } from "./consultation-sidebar";
import { ConsultationFormContext, useConsultationFormStore } from "./context";
import TestsScansSection from "./labsscans/page";
import FollowUpSection from "./nextappointment/page";
import { PrescriptionSection } from "./presciptiontab/presciption";
import { ConsultationFormStore } from "./store";
import { TwoColumnScrollableLayout } from "./twocolumn";
import VisitFormTab from "./visitform/page";
import { TableModalProvider } from "@/features/shared/components/datatable/tablemodal";
import { ConsultationHeader } from "./header/header";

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

    // Load consultations data on initial mount
    if (store.loadState.isInit) {
      store.loadConsultations(patientId);
    }

    // Handle route-based mode changes
    if (isAddRoute) {
      if (!store.isAddMode) {
        const searchParams = new URLSearchParams(location.search);
        const visitCategory = searchParams.get("visitCategory") || undefined;
        const parentVisitId = searchParams.get("parentVisitId") || undefined;

        store.enterAddMode({ visitCategory, parentVisitId });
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

  const handleRetry = () => {
    if (store.currentPatientId) {
      store.loadConsultations(store.currentPatientId);
    }
  };
  const handlePrint = (visitId: number) => {
    store.printSingleConsultation(visitId);
  };

  const handleFollowUp = (row: any) => {
    navigate(`${buildConsultationFormAddRoute(patientId!)}?visitCategory=Follow-up&parentVisitId=${row.parentVisitId || row.visitId}`);
  };

  const handleTriage = (row: any) => {
    navigate(`${buildConsultationFormAddRoute(patientId!)}?visitCategory=Triage&parentVisitId=${row.parentVisitId || row.visitId}`);
  };

  const handleReportsReview = (row: any) => {
    navigate(`${buildConsultationFormAddRoute(patientId!)}?visitCategory=Reports review&parentVisitId=${row.parentVisitId || row.visitId}`);
  };

  return (
    <TableModalProvider>
      <AdminFixedMain asChild>
        <form onSubmit={handleSubmit} autoComplete="off" className="h-full">
          <ConsultationHeader onCancel={handleCancel} onAddNew={handleAddNew} />

          <AdminContainer scrollable={true}>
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
                      return <PageForbidden />;
                    }
                    return (
                      <PageError
                        error={formError}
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
                    handlePrint={handlePrint}
                    handleFollowUp={handleFollowUp}
                    handleTriage={handleTriage}
                    handleReportsReview={handleReportsReview}
                  />

                );
              }}
            </Observer>
          </AdminContainer>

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

        </form>
      </AdminFixedMain>
    </TableModalProvider>
  );
}
// Table component
function ConsultationTableContent({
  handleEdit,
  handleRetry,
  handlePrint,
  handleFollowUp,
  handleTriage,
  handleReportsReview
}: {
  handleEdit: (consultationId: string) => void;
  handleRetry: () => void;
  handlePrint: (visitId: number) => void;
  handleFollowUp: (row: any) => void;
  handleTriage: (row: any) => void;
  handleReportsReview: (row: any) => void;
}) {

  const store = useConsultationFormStore();
  const { t } = useTranslation("visithistory");

  // Client-side sort state — single-sort model. Sorts the currently-loaded
  // page of consultations in-memory.
  const [sortField, setSortField] = useState<ConsultationSortField | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection | null>(null);

  const handleSortChange = (field: ConsultationSortField, dir: SortDirection | null) => {
    if (dir === null) {
      setSortField(null);
      setSortDirection(null);
    } else {
      setSortField(field);
      setSortDirection(dir);
    }
  };

  const columns = useConsultationColumns({
    onEdit: handleEdit,
    store,
    onPrint: handlePrint,
    onFollowUp: handleFollowUp,
    onTriage: handleTriage,
    onReportsReview: handleReportsReview,
    isPatientContext: false,
    sortField,
    sortDirection,
    onSortChange: handleSortChange,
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
            getData={() => {
              const items = store.consultations;
              if (!sortField || !sortDirection) return items;
              const mult = sortDirection === "ASC" ? 1 : -1;
              const toTime = (v?: string | null) => (v ? new Date(v).getTime() : 0);
              return [...items].sort((a: any, b: any) => {
                switch (sortField) {
                  case "visitId":
                    return mult * ((a.visitId ?? 0) - (b.visitId ?? 0));
                  case "visitDate":
                    return mult * (toTime(a.visitDate) - toTime(b.visitDate));
                  case "followUpDate":
                    return mult * (toTime(a.followUpDate) - toTime(b.followUpDate));
                  case "doctorName":
                    return mult * (a.doctorName ?? "").localeCompare(b.doctorName ?? "");
                  default:
                    return 0;
                }
              });
            }}
            errorRenderFn={(error) => {
              const appError = toAppError(error);
              return (
                <DataTableError
                  message={appError.message}
                  description={appError.description}
                  appError={appError}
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

  return (
    <AdminContainer scrollable={false}>
      {/* CONTENT */}
      <div className="p-6">
        {store.activeTab === "form" && (
          <TwoColumnScrollableLayout
            left={<VisitFormTab />}
            right={<ConsultationSidebar />}
          />
        )}

        {store.activeTab === "TestsScansSection" && (
          <TwoColumnScrollableLayout
            left={<TestsScansSection />}
            right={<ConsultationSidebar />}
          />
        )}

        {store.activeTab === "prescriptions" && (
          <TwoColumnScrollableLayout
            left={<PrescriptionSection />}
            right={<ConsultationSidebar />}
          />
        )}

        {store.activeTab === "Nextappointment" && (
          <TwoColumnScrollableLayout
            left={<FollowUpSection />}
            right={<ConsultationSidebar />}
          />
        )}
      </div>
    </AdminContainer>
  );
});

