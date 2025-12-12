import React, { useState, useRef, useEffect } from "react";
import { Observer } from "mobx-react-lite";
import { FileText, Eye, Calendar, Pill, TestTube } from "lucide-react";

// Import components
import { DataTable, DataTableFooter } from "@/features/shared/components/datatable";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import {
  AdminPageHeaderBar,
  AdminTitleGroup,
  AdminActionsGroup
} from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
import { DataTableError, DataTableEmpty } from "@/features/shared/components/datatable/data-table-state-views";
import { SearchInput } from "@/ui/components/search-input";
import { Button } from "@/ui/components/button";
import { Input } from "@/ui/components/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/ui/components/dialog";
import { Popover, PopoverTrigger, PopoverContent } from "@/ui/components/popover";
import { Filter } from "lucide-react";

// Import store
import { PatientConsultationStore } from "./store";
import type { ConsultationRecord } from "./model";
import { toAppError } from "@/core/error/app-error-factory";
import { formatDate } from "@/core/utils/date-fmt";
import type { ColumnDef } from "@/features/shared/components/datatable";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { cn } from "@/ui/utils/cn";
import { FormCard, FormCardSection, FormSectionContent, FormSectionHeader, FormSectionTitle } from "@/features/shared/components/card/form-card";
import { FormDataItem } from "@/features/shared/components/form/form-data-item";

export default function PatientConsultationPage() {
  // HARDCODED PATIENT ID FOR TESTING
  const HARDCODED_PATIENT_ID = 1001202512112;
  
  const storeRef = useRef<PatientConsultationStore | null>(null);
  const [viewMoreData, setViewMoreData] = useState<{
    title: string;
    content: string;
    visitNumber: string;
  } | null>(null);

  if (!storeRef.current) {
    storeRef.current = new PatientConsultationStore();
  }

  const store = storeRef.current;

  useEffect(() => {
    if (store.loadState.isInit) {
      store.loadConsultations(HARDCODED_PATIENT_ID);
    }
  }, []);

  const handleViewMore = (data: {
    title: string;
    content: string;
    visitNumber: string;
  }) => {
    setViewMoreData(data);
  };

  const handleRetry = () => {
    store.loadConsultations(HARDCODED_PATIENT_ID);
  };

  const handleViewDetail = async (visitId: number) => {
    await store.viewConsultation(HARDCODED_PATIENT_ID, visitId);
    store.enterDetailMode(visitId);
  };

  const handleBackToList = () => {
    store.exitDetailMode();
  };

  return (
    <AdminFixedMain>
      <Observer>
        {() => (
          <>
            {store.isListMode && (
              <>
                <AdminPageHeaderBar>
                  <AdminTitleGroup>
                    <AdminPageCrumb 
                      title="My Visit History" 
                      variant="active" 
                      icon={FileText} 
                    />
                  </AdminTitleGroup>

                  <AdminActionsGroup className="flex-1 justify-end">
                    <SearchInput
                      className="w-full max-w-sm"
                      placeholder="Search consultations..."
                      onTextChanged={(text) => store.changeSearchQuery(text)}
                    />
                    <FilterPopover store={store} />
                  </AdminActionsGroup>
                </AdminPageHeaderBar>

                <AdminScrollableContainer>
                  <Observer>
                    {() =>
                      store.loadState.isLoading ? (
                        <div className="flex justify-center items-center h-64">
                          <p className="text-slate-500">Loading your consultation history...</p>
                        </div>
                      ) : (
                        <ConsultationTableContent 
                          store={store}
                          handleRetry={handleRetry}
                          handleViewMore={handleViewMore}
                          handleViewDetail={handleViewDetail}
                        />
                      )
                    }
                  </Observer>
                </AdminScrollableContainer>
              </>
            )}

            {store.isDetailMode && (
              <>
                <AdminPageHeaderBar>
                  <AdminTitleGroup>
                    <AdminPageCrumb 
                      title="My Visit History" 
                      variant="inactive"
                      icon={FileText}
                      onClick={handleBackToList}
                    />
                    <span className="text-slate-400 mx-2">/</span>
                    <AdminPageCrumb 
                      title={`Visit (${store.currentVisitId})`}
                      variant="active" 
                      icon={Eye} 
                    />
                  </AdminTitleGroup>
                </AdminPageHeaderBar>

                <AdminScrollableContainer>
                  <ConsultationDetailContent store={store} />
                </AdminScrollableContainer>
              </>
            )}
          </>
        )}
      </Observer>

      {/* View More Dialog */}
      <Dialog open={!!viewMoreData} onOpenChange={() => setViewMoreData(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {viewMoreData?.title}
              {viewMoreData?.visitNumber && (
                <span className="text-sm text-muted-foreground ml-2">
                  (Visit ({viewMoreData.visitNumber}))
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
    </AdminFixedMain>
  );
}

// Filter Popover Component
function FilterPopover({ store }: { store: PatientConsultationStore }) {
  const [open, setOpen] = useState(false);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  useEffect(() => {
    if (open) {
      setFromDate(store.fromDate || "");
      setToDate(store.toDate || "");
    }
  }, [open]);

  const apply = () => {
    store.setDateFilters(fromDate, toDate);
    setOpen(false);
  };

  const clear = () => {
    setFromDate("");
    setToDate("");
    store.setDateFilters("", "");
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" className="flex items-center gap-2">
          <Filter size={16} /> Filters
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-80 p-4 space-y-6">
        <div>
          <h3 className="text-sm font-semibold mb-2">Date Range</h3>
          <div className="grid grid-cols-2 gap-3">
            <Input 
              type="date" 
              value={fromDate} 
              onChange={(e) => setFromDate(e.target.value)} 
            />
            <Input 
              type="date" 
              value={toDate} 
              onChange={(e) => setToDate(e.target.value)} 
            />
          </div>
        </div>

        <div className="flex justify-between border-t pt-3">
          <Button variant="ghost" size="sm" onClick={clear}>Clear</Button>
          <Button size="sm" onClick={apply}>Apply</Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

// Table Component
function ConsultationTableContent({ 
  store,
  handleRetry,
  handleViewMore,
  handleViewDetail
}: {
  store: PatientConsultationStore;
  handleRetry: () => void;
  handleViewMore: (data: {
    title: string;
    content: string;
    visitNumber: string;
  }) => void;
  handleViewDetail: (visitId: number) => void;
}) {
  const truncateText = (text: string, maxLength: number = 18) => {
    if (!text) return "";
    const trimmed = text.trim();
    if (trimmed.length <= maxLength) return trimmed;
    return { text: trimmed.substring(0, maxLength), isTruncated: true };
  };

  const renderTruncatedCell = (
    value: string,
    columnTitle: string,
    visitNumber: string,
    maxLength: number = 18,
    emptyText: string = "-"
  ) => {
    const truncated = truncateText(value, maxLength);

    if (typeof truncated === "string") {
      return truncated || emptyText;
    }

    return (
      <span>
        {truncated.text}
        <span
          className="cursor-pointer text-blue-600 hover:text-blue-800 ml-1 text-sm font-medium"
          onClick={(e) => {
            e.stopPropagation();
            handleViewMore({
              title: columnTitle,
              content: value || emptyText,
              visitNumber
            });
          }}
        >
          ...
        </span>
      </span>
    );
  };

  const columns: ColumnDef<ConsultationRecord>[] = [
    {
      id: "visitId",
      headerRenderFn: () => "Visit Number",
      cellRenderFn: (row: ConsultationRecord) =>
        renderTruncatedCell(
          `${row.visitId}`,
          "Visit Number",
          row.visitId.toString(),
          18
        )
    },
    {
      id: "visitDate",
        width:{kind:"flex",min:160},
      headerRenderFn: () => "Visit Date",
      cellRenderFn: (row: ConsultationRecord) => {
        const dateStr = formatDate(new Date(row.visitDate));
        return renderTruncatedCell(
          dateStr,
          "Visit Date",
          row.visitId.toString(),
          18
        );
      }
    },
    {
      id: "visitCategory",
      headerRenderFn: () => "Visit Category",
      cellRenderFn: (row: ConsultationRecord) =>
        renderTruncatedCell(
          row.visitCategory || "",
          "Category",
          row.visitId.toString(),
          18
        )
    },
    {
      id: "risks",
      headerRenderFn: () => "Risks",
      cellRenderFn: (row: ConsultationRecord) =>
        renderTruncatedCell(
          row.risks || "",
          "Risks",
          row.visitId.toString(),
          18
        )
    },
    {
      id: "complaints",
      headerRenderFn: () => "Chief Complaints",
      cellRenderFn: (row: ConsultationRecord) =>
        renderTruncatedCell(
          row.complaints || "",
          "Chief Complaints",
          row.visitId.toString(),
          18
        )
    },
    {
      id: "diagnosis",
      headerRenderFn: () => "Diagnosis",
      cellRenderFn: (row: ConsultationRecord) =>
        renderTruncatedCell(
          row.diagnosis || "",
          "Diagnosis",
          row.visitId.toString(),
          18
        )
    },
    {
      id: "followUpDate",
        width:{kind:"flex",min:160},
      headerRenderFn: () => "Follow-up Date",
      cellRenderFn: (row: ConsultationRecord) => {
        if (!row.followUpDate) return "-";
        const dateStr = formatDate(new Date(row.followUpDate));
        return renderTruncatedCell(
          dateStr,
          "Follow-up Date",
          row.visitId.toString(),
          18
        );
      }
    },
    {
      id: "actions",
      headerRenderFn: () => "Actions",
      cellRenderFn: (row: ConsultationRecord) => {
        return (
          <ActionCell
            actions={[
              {
                label: "View Details",
                icon: Eye,
                onClick: () => {
                  handleViewDetail(row.visitId);
                }
              }
            ]}
          />
        );
      }
    }
  ];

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
            getError={() => store.loadState.error}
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
              <DataTableEmpty description="No consultation records found." />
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

// Consultation Detail Content Component (Full Page with Tabs)
function ConsultationDetailContent({ store }: { store: PatientConsultationStore }) {
  const [activeTab, setActiveTab] = useState<'form' | 'prescriptions' | 'TestsScansSection' | 'Nextappointment'>('form');

  return (
    <Observer>
      {() => {
        if (store.detailLoadState.isLoading) {
          return (
            <div className="flex justify-center items-center h-64">
              <p className="text-slate-500">Loading consultation details...</p>
            </div>
          );
        }

        if (store.detailLoadState.isError) {
          return (
            <div className="flex justify-center items-center h-64">
              <div className="text-center">
                <p className="text-red-600 font-semibold mb-2">Error loading details</p>
                <p className="text-sm text-slate-500">
                  {store.detailLoadState.error?.message || "Unknown error"}
                </p>
              </div>
            </div>
          );
        }

        if (!store.selectedConsultation) {
          return null;
        }

        return (
          <div className="flex flex-col h-full">
            {/* Tabs Navigation */}
            <div className="bg-white shadow-sm mb-4">
              <nav className="flex px-6">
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
                {/* <button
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
                </button> */}
              </nav>
            </div>

            {/* Tab Content */}
            <div className="flex-1 px-6 pb-6">
              {activeTab === 'form' && <VisitFormView consultation={store.selectedConsultation} />}
              {activeTab === 'TestsScansSection' && <TestsScansView consultation={store.selectedConsultation} />}
              {activeTab === 'prescriptions' && <PrescriptionsView consultation={store.selectedConsultation} />}
              {/* {activeTab === 'Nextappointment' && <FollowUpView consultation={store.selectedConsultation} />} */}
            </div>
          </div>
        );
      }}
    </Observer>
  );
}

// Visit Form View Component
function VisitFormView({ consultation }: { consultation: ConsultationRecord }) {
  return (
    <FormCard className="h-[calc(100vh-280px)] overflow-y-auto divide-y divide-default">
      {/* Visit Information */}
      <FormCardSection>
        <FormSectionHeader>
          <FormSectionTitle>Visit Information</FormSectionTitle>
        </FormSectionHeader>
        <FormSectionContent className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 lg:p-6">
          <FormDataItem 
            label="Visit Number" 
            value={consultation.visitId} 
            className="lg:col-span-4" 
          />
          <FormDataItem 
            label="Visit Category" 
            value={consultation.visitCategory} 
            className="lg:col-span-4" 
          />
          <FormDataItem 
            label="Seen By (Doctor)" 
            value={consultation.doctorName || "-"} 
            className="lg:col-span-4" 
          />
          {/* Keeping Visit Date as it's essential data, usually fits well or wraps */}
          <FormDataItem 
            label="Visit Date" 
            value={formatDate(new Date(consultation.visitDate))} 
            className="lg:col-span-4" 
          />
          <FormDataItem 
            label="Next Appointment Date" 
            value={consultation.followUpDate ? formatDate(new Date(consultation.followUpDate)) : "-"} 
            className="lg:col-span-4" 
          />
        </FormSectionContent>
      </FormCardSection>

      {/* Patient Complaints & Symptoms */}
      <FormCardSection>
        <FormSectionHeader>
          <FormSectionTitle>Patient Complaints & Symptoms</FormSectionTitle>
        </FormSectionHeader>
        <FormSectionContent className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 lg:p-6">
          <FormDataItem 
            label="Chief Complaints" 
            value={consultation.complaints || "No complaints recorded"} 
            className="lg:col-span-6" 
          />
          <FormDataItem 
            label="Symptoms" 
            value={consultation.symptoms || "No symptoms recorded"} 
            className="lg:col-span-6" 
          />
        </FormSectionContent>
      </FormCardSection>

      {/* Clinical Assessment */}
      <FormCardSection>
        <FormSectionHeader>
          <FormSectionTitle>Clinical Assessment</FormSectionTitle>
        </FormSectionHeader>
        <FormSectionContent className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 lg:p-6">
          <FormDataItem 
            label="Diagnosis" 
            value={consultation.diagnosis || "No diagnosis recorded"} 
            className="lg:col-span-6" 
          />
          <FormDataItem 
            label="Risks" 
            value={consultation.risks || "No risks identified"} 
            className="lg:col-span-6" 
          />
          <FormDataItem 
            label="Plan of Management" 
            value={consultation.planOfManagement || "No treatment plan specified"} 
            className="lg:col-span-12" 
          />
        </FormSectionContent>
      </FormCardSection>
    </FormCard>
  );
}

// Tests & Scans View Component
function TestsScansView({ consultation }: { consultation: ConsultationRecord }) {
  const hasInvestigations = consultation.investigations && consultation.investigations.length > 0;
  const tests = hasInvestigations ? consultation.investigations.map(inv => inv.test).filter(Boolean).join(', ') : "";
  const scans = hasInvestigations ? consultation.investigations.map(inv => inv.scans).filter(Boolean).join(', ') : "";

  if (!hasInvestigations) {
    return (
      <div className="text-center py-12">
        <TestTube className="w-12 h-12 text-slate-300 mx-auto mb-4" />
        <p className="text-slate-500">No tests or scans prescribed for this visit</p>
      </div>
    );
  }

  return (
    <FormCard className="h-[calc(100vh-280px)] overflow-y-auto divide-y divide-default">
      {/* Tests & Scans Section */}
      <FormCardSection>
        <FormSectionHeader>
          <FormSectionTitle>Tests & Scans</FormSectionTitle>
        </FormSectionHeader>
        <FormSectionContent className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 lg:p-6">
          <FormDataItem 
            label="Lab Tests Prescribed" 
            value={tests || "No lab tests prescribed"} 
            className="lg:col-span-6" 
          />
          <FormDataItem 
            label="Scans/Imaging Prescribed" 
            value={scans || "No scans/imaging prescribed"} 
            className="lg:col-span-6" 
          />
        </FormSectionContent>
      </FormCardSection>
    </FormCard>
  );
}

// Prescriptions View Component
function PrescriptionsView({ consultation }: { consultation: ConsultationRecord }) {
  if (!consultation.prescriptions || consultation.prescriptions.length === 0) {
    return (
      <div className="text-center py-12">
        <Pill className="w-12 h-12 text-slate-300 mx-auto mb-4" />
        <p className="text-slate-500">No prescriptions for this visit</p>
      </div>
    );
  }

  return (
    <FormCard className="h-[calc(100vh-280px)] overflow-y-auto">
      <div className="p-4">
        <div className="bg-white rounded-xl shadow-md overflow-hidden border-2 border-blue-200">
          <div className="bg-gradient-to-r from-blue-100 to-blue-50 px-4 py-3 border-b border-blue-200">
            <h3 className="text-sm font-bold text-blue-700 uppercase tracking-wide flex items-center gap-2">
              <Pill className="h-4 w-4" />
              PRESCRIPTIONS ({consultation.prescriptions.length})
            </h3>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-blue-50 border-b border-blue-200">
                  <th className="px-4 py-3 text-left text-xs font-bold text-blue-700 uppercase tracking-wide">#</th>
                  <th className="px-4 py-3 text-left text-xs font-bold text-blue-700 uppercase tracking-wide">Medicine Name</th>
                  <th className="px-4 py-3 text-left text-xs font-bold text-blue-700 uppercase tracking-wide">Dose</th>
                  <th className="px-4 py-3 text-left text-xs font-bold text-blue-700 uppercase tracking-wide">Meal Time</th>
                  <th className="px-4 py-3 text-left text-xs font-bold text-blue-700 uppercase tracking-wide">Frequency</th>
                  <th className="px-4 py-3 text-left text-xs font-bold text-blue-700 uppercase tracking-wide">Duration</th>
                  <th className="px-4 py-3 text-left text-xs font-bold text-blue-700 uppercase tracking-wide">Instructions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-100">
                {consultation.prescriptions.map((prescription, index) => (
                  <tr key={index} className="hover:bg-blue-50 transition-colors">
                    <td className="px-4 py-3 text-sm font-medium text-blue-600">
                      {index + 1}
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-gray-900">
                      {prescription.medName || "Unnamed Medicine"}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {prescription.dose || "-"}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {prescription.mealTime || "-"}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {prescription.frequency || "-"}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {prescription.duration || "-"}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700 max-w-xs">
                      {prescription.instructions || "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </FormCard>
  );
}

// Follow-Up View Component
function FollowUpView({ consultation }: { consultation: ConsultationRecord }) {
  const hasFollowUp = consultation.followUpDate;

  return (
    <FormCard className="h-[calc(100vh-280px)] overflow-y-auto">
      <div className="p-4">
        <div className="w-full max-w-2xl">
          <div className="bg-white rounded-xl shadow-md overflow-hidden border-2 border-amber-200">
            <div className="bg-gradient-to-r from-amber-100 to-amber-50 px-4 py-3 border-b border-amber-200">
              <h3 className="text-sm font-bold text-amber-700 uppercase tracking-wide flex items-center gap-2">
                <Calendar className="h-4 w-4" />
              FOLLOW-UP
              </h3>
            </div>
            
            <div className="p-6">
              {hasFollowUp ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 p-4 bg-amber-50 rounded-lg border border-amber-200">
                    <div className="p-3 bg-amber-100 rounded-full">
                      <Calendar className="h-6 w-6 text-amber-600" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-amber-600 uppercase tracking-wide mb-1">
                        Follow-up Scheduled
                      </p>
                      <p className="text-lg font-bold text-amber-900">
                        {formatDate(new Date(consultation.followUpDate))}
                      </p>
                    </div>
                  </div>

                 
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="p-4 bg-gray-100 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                    <Calendar className="h-8 w-8 text-gray-400" />
                  </div>
                  <p className="text-gray-500 font-medium">No follow-up appointment scheduled</p>
                  <p className="text-sm text-gray-400 mt-1">Patient can schedule a follow-up if needed</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </FormCard>
  );
}
