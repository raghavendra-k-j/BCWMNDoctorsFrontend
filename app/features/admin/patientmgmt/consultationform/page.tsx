import React, { useState, useRef, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { Observer } from "mobx-react-lite";

// Import your actual components
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { SelectFormField } from "@/ui/components/select-field/select-form-field";
import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
import { DateFormField } from "@/ui/components/date-field/date-form-field";
import { DataTable, DataTableFooter } from "@/features/shared/components/datatable";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import {
  AdminPageHeaderBar,
  AdminTitleGroup,
  AdminActionsGroup
} from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminFixedContainer, AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { SaveButton } from "@/features/shared/components/button/save-button";
import { Button } from "@/ui/components/button";
import { FormCard, FormCardSection, FormSectionContent, FormSectionHeader, FormSectionTitle } from "@/features/shared/components/card/form-card";
import { cn } from "@/ui/utils/cn";
import { Checkbox } from "@/ui/components/checkbox";
import { Label } from "@/ui/components/label";
import { toAppError } from "@/core/error/app-error-factory";
import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
import { DataTableError, DataTableEmpty } from "@/features/shared/components/datatable/data-table-state-views";
import { Calendar, FileText, Pill, TestTube } from "lucide-react";
import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/ui/components/dialog";
import { SearchInput } from "@/ui/components/search-input";
import { UnsavedChangesGuard } from "@/features/shared/components/unsaved";
import { ConsultationFormStore } from "./store";
import { useSessionStore } from "@/features/session/context";
import { ConsultationFormContext, useConsultationFormStore } from "./context";
import { GenericFilterPopover } from "./fliter";
import { useConsultationColumns } from "./columtable";
import { PrescriptionSection } from "./presciptiontab/presciption";
import AppointmentDetails from "./appdetails/appointment";
import LastVisitStatus from "./lastvisit/lastvisit";
import { DetailPanelCard } from "@/features/shared/components/card/detail-panel-card";
import { Input } from "@/ui/components/input";
import { generateConsultationFormPrompt, handleConsultationTranscriptionResult, useConsultationTranscription } from "./transcription";
import { RecordButton } from "@/features/transcribe";
import VisitFormTab from "./visitform/page";
import TestsScansSection from "./labsscans/page";
import FollowUpSection from "./nextappointment/page";



// Helper functions to build routes
const buildConsultationFormRoute = (patientId: string | number) => {
  return `/admin/patients/${patientId}/consultation-form`;
};

const buildConsultationFormAddRoute = (patientId: string | number) => {
  return `/admin/patients/${patientId}/consultation-form/add`;
};

// Main component
export default function ConsultationFormPage() {
  const { patientId } = useParams<{ patientId: string }>();
  const location = useLocation();
  const storeRef = useRef<ConsultationFormStore | null>(null);
  const sessionStore = useSessionStore();

  if (!storeRef.current) {
    storeRef.current = new ConsultationFormStore(sessionStore);
  }

  useEffect(() => {
    if (!patientId || !storeRef.current) return;

    const store = storeRef.current;
    const isAddRoute = location.pathname.endsWith('/add');
    const isBaseRoute = location.pathname === buildConsultationFormRoute(patientId);

    console.log("Route changed:", {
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
        console.log("Exiting form mode due to navigation to base route");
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
    console.log("handleEdit called with consultationId:", consultationId);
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
      console.log("Navigating to list view:", buildConsultationFormRoute(patientId));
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

                      title="Visit History"
                      variant="active"
                      icon={FileText}
                    />
                  )}

                  {/* ---------- ADD MODE ---------- */}
                  {store.isAddMode && (
                    <>
                      <AdminPageCrumb
                        title="Visit History"
                        variant="inactive"
                        icon={FileText}
                        onClick={handleCancel}   // 👈 Click behaves like Cancel button

                      />
                      <AdminPageCrumbSeparator />

                      <AdminPageCrumb
                        title="Add Visit "
                        variant="active"
                        icon={FileText}
                      />
                    </>
                  )}

                  {/* ---------- EDIT MODE ---------- */}
                  {store.isEditMode && (
                    <>
                      <AdminPageCrumb
                        title="Visit History"
                        variant="inactive"
                        icon={FileText}
                        onClick={handleCancel}   // 👈 Click behaves like Cancel button

                      />
                      <AdminPageCrumbSeparator />

                      <AdminPageCrumb
                        title="Edit Visit"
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
                      Cancel
                    </Button>

                    <SaveButton
                      text={
                        store.submitState.isLoading
                          ? "Saving..."
                          : store.isEditMode
                            ? "Update Visit"
                            : "Save Visit"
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
                    placeholder="Search by  VisitCategory ..."
                    onTextChanged={(text) => store.changeSearchQuery(text)}
                  />
                  <GenericFilterPopover
                    store={store}
                    filterConfig={{
                      enableDate: true,
                    }}
                  />

                  <Button
                    variant="default"
                    onClick={handleAddNew}
                  >
                    Add Visit
                  </Button>
                </AdminActionsGroup>
              );
            }}
          </Observer>
        </AdminPageHeaderBar>

        <AdminScrollableContainer>
          <Observer>
            {() =>
              store.loadState.isLoading ? (
                <div className="flex justify-center items-center h-64">
                  <p className="text-slate-500">Loading...</p>
                </div>
              ) : store.isFormOpen ? (
                <UnsavedChangesGuard hasUnsavedChanges={() => store.hasUnsavedChanges}>
                  <ConsultationFormContent />
                </UnsavedChangesGuard>
              ) : (
                <ConsultationTableContent
                  handleEdit={handleEdit}
                  handleRetry={handleRetry}
                  handleViewMore={handleViewMore}
                />
              )
            }
          </Observer>
        </AdminScrollableContainer>

        <ConfirmationDialog
          open={showUnsavedChangesDialog}
          onOpenChange={setShowUnsavedChangesDialog}
          title="Leave without saving?"
          description="Your unsaved changes will be lost. Are you sure you want to leave?"
          confirmLabel="Leave without Saving"
          cancelLabel="Stay on Page"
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
                    (Visit #{viewMoreData.visitNumber})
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
                Close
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
  handleViewMore
}: {
  handleEdit: (consultationId: string) => void;
  handleRetry: () => void;
  handleViewMore: (data: {
    title: string;
    content: string;
    visitNumber: string;
  }) => void;
}) {
  const store = useConsultationFormStore();

  const columns = useConsultationColumns({
    onEdit: handleEdit,
    store,
    onViewMore: handleViewMore,
    isPatientContext: false
  });

  return (
    <AdminDataTableContainer>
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
              <DataTableEmpty description="No consultation records found. Click 'Add Consultation' to create a new record." />
            )}
          />
        )}
      </Observer>

      <Observer>
        {() => store.loadState.isLoaded ? (
          <DataTableFooter
            currentPage={store.currentPage}
            pageSize={store.pageSize}
            totalItems={store.totalItems}
            onPageChange={(page) => store.changePage(page)}
            onPageSizeChange={(size) => store.changePageSize(size)}
          />
        ) : null}
      </Observer>
    </AdminDataTableContainer>
  );
}

export function ConsultationFormContent() {
  const store = useConsultationFormStore();
  const [activeTab, setActiveTab] = useState<'form' | 'prescriptions' | 'TestsScansSection' | 'Nextappointment'>('form');


  return (
    <AdminFixedContainer>
      {/* Fixed Tabs Navigation */}
      <div className="bg-white shadow-sm mb-4">
        <nav className="flex">
          <button
            type="button"
            onClick={() => setActiveTab('form')}
            className={cn(
              "flex items-center gap-2 px-6 py-3 border-b-2 font-medium text-sm transition-colors",
              activeTab === 'form'
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
            )}
          >
            <FileText className="w-4 h-4" />
            Visit Form
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('TestsScansSection')}
            className={cn(
              "flex items-center gap-2 px-6 py-3 border-b-2 font-medium text-sm transition-colors",
              activeTab === 'TestsScansSection'
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
            )}
          >
            <TestTube className="w-4 h-4" />
            Labs/Scans
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('prescriptions')}
            className={cn(
              "flex items-center gap-2 px-6 py-3 border-b-2 font-medium text-sm transition-colors",
              activeTab === 'prescriptions'
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
            )}
          >
            <Pill className="w-4 h-4" />
            Prescriptions
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('Nextappointment')}
            className={cn(
              "flex items-center gap-2 px-6 py-3 border-b-2 font-medium text-sm transition-colors",
              activeTab === 'Nextappointment'
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
            )}
          >
            <Calendar className="w-4 h-4" />
            Next Appointment
          </button>
        </nav>
      </div>

      {/* Tab Content - Visit Form with Fixed Height Scrollable Panels */}
      {activeTab === 'form' && (
        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2">
              <FormCard className="h-[calc(100vh-280px)] overflow-y-auto scrollbar-hide">
                <VisitFormTab />
              </FormCard>
            </div>

            <div className="lg:col-span-1">
              <FormCard className="h-[calc(100vh-280px)] overflow-y-auto">
                <AppointmentDetails patientId={store.currentPatientId || undefined} />
                <Observer>
                  {() => {
                    const patientId = store.currentPatientId;
                    const visitId = store.lastVisitId;
                    const currentVisitNumber = store.visitForm.visitNumber.value;

                    // For the first visit (visit number = 1), show no previous data message
                    if (currentVisitNumber === "1") {
                      return (
                        <div className="text-xs text-gray-500 p-3">
                          No previous visit data available (First Visit)
                        </div>
                      );
                    }

                    // Only render if both IDs are available and it's not the first visit
                    if (!patientId || !visitId) {
                      return (
                        <div className="text-xs text-gray-500 p-3">
                          No previous visit data available
                        </div>
                      );
                    }

                    return (
                      <LastVisitStatus
                        patientId={patientId}
                        visitId={visitId}
                      />
                    );
                  }}
                </Observer>
              </FormCard>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'TestsScansSection' && (
        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* LEFT SIDE FORM — Fixed Height with Scrollbar */}
            <div className="lg:col-span-2">
              <FormCard className="h-[calc(100vh-280px)] overflow-y-auto scrollbar-hide">
                <TestsScansSection />
              </FormCard>
            </div>

            {/* RIGHT SIDE FIXED PANEL — Fixed Height with Scrollbar */}
            <div className="lg:col-span-1">
              <FormCard className="h-[calc(100vh-280px)] overflow-y-auto">
                <AppointmentDetails patientId={store.currentPatientId || undefined} />
                <Observer>
                  {() => {
                    const patientId = store.currentPatientId;
                    const visitId = store.lastVisitId;
                    const currentVisitNumber = store.visitForm.visitNumber.value;

                    if (currentVisitNumber === "1") {
                      return (
                        <div className="text-xs text-gray-500 p-3">
                          No previous visit data available (First Visit)
                        </div>
                      );
                    }

                    if (!patientId || !visitId) {
                      return (
                        <div className="text-xs text-gray-500 p-3">
                          No previous visit data available
                        </div>
                      );
                    }

                    return (
                      <LastVisitStatus
                        patientId={patientId}
                        visitId={visitId}
                      />
                    );
                  }}
                </Observer>
              </FormCard>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'prescriptions' && (
        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* LEFT SIDE FORM — Fixed Height with Scrollbar */}
            <div className="lg:col-span-2">
              <FormCard className="h-[calc(100vh-280px)] overflow-y-auto scrollbar-hide">
                <PrescriptionSection />
              </FormCard>
            </div>

            {/* RIGHT SIDE FIXED PANEL — Fixed Height with Scrollbar */}
            <div className="lg:col-span-1">
              <FormCard className="h-[calc(100vh-280px)] overflow-y-auto">
                <AppointmentDetails patientId={store.currentPatientId || undefined} />
                <Observer>
                  {() => {
                    const patientId = store.currentPatientId;
                    const visitId = store.lastVisitId;
                    const currentVisitNumber = store.visitForm.visitNumber.value;

                    if (currentVisitNumber === "1") {
                      return (
                        <div className="text-xs text-gray-500 p-3">
                          No previous visit data available (First Visit)
                        </div>
                      );
                    }

                    if (!patientId || !visitId) {
                      return (
                        <div className="text-xs text-gray-500 p-3">
                          No previous visit data available
                        </div>
                      );
                    }

                    return (
                      <LastVisitStatus
                        patientId={patientId}
                        visitId={visitId}
                      />
                    );
                  }}
                </Observer>
              </FormCard>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'Nextappointment' && (
        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* LEFT SIDE FORM — Fixed Height with Scrollbar */}
            <div className="lg:col-span-2">
              <FormCard className="h-[calc(100vh-280px)] overflow-y-auto scrollbar-hide">
                <FollowUpSection />
              </FormCard>
            </div>

            {/* RIGHT SIDE FIXED PANEL — Fixed Height with Scrollbar */}
            <div className="lg:col-span-1">
              <FormCard className="h-[calc(100vh-280px)] overflow-y-auto">
                <AppointmentDetails patientId={store.currentPatientId || undefined} />
                <Observer>
                  {() => {
                    const patientId = store.currentPatientId;
                    const visitId = store.lastVisitId;
                    const currentVisitNumber = store.visitForm.visitNumber.value;

                    if (currentVisitNumber === "1") {
                      return (
                        <div className="text-xs text-gray-500 p-3">
                          No previous visit data available (First Visit)
                        </div>
                      );
                    }

                    if (!patientId || !visitId) {
                      return (
                        <div className="text-xs text-gray-500 p-3">
                          No previous visit data available
                        </div>
                      );
                    }

                    return (
                      <LastVisitStatus
                        patientId={patientId}
                        visitId={visitId}
                      />
                    );
                  }}
                </Observer>
              </FormCard>
            </div>
          </div>
        </div>
      )}
    </AdminFixedContainer>
  );
}
