import React, { useState, useRef, useEffect } from "react";
import { Observer } from "mobx-react-lite";
import { FileText, Eye, Calendar, Pill, TestTube, Stethoscope, AlertCircle, Activity, ClipboardList, MoreHorizontal } from "lucide-react";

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
import { useSessionStore } from "@/features/session/context";

export default function PatientConsultationPage() {
  // HARDCODED PATIENT ID FOR TESTING
  const sessionStore = useSessionStore();
  const HARDCODED_PATIENT_ID = sessionStore.patientUser.userId;
  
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

            {/* Tab Content */}
            <div className="flex-1 px-6 pb-6">
              {activeTab === 'form' && <VisitFormView consultation={store.selectedConsultation} />}
              {activeTab === 'TestsScansSection' && <TestsScansView consultation={store.selectedConsultation} />}
              {activeTab === 'prescriptions' && <PrescriptionsView consultation={store.selectedConsultation} />}
              {activeTab === 'Nextappointment' && <FollowUpView consultation={store.selectedConsultation} />}
            </div>
          </div>
        );
      }}
    </Observer>
  );
}

// Visit Form View Component
function VisitFormView({ consultation }: { consultation: ConsultationRecord }) {
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  return (
    <FormCard className="h-[calc(100vh-280px)] overflow-y-auto">
      <div className="space-y-4 p-4">
        {/* SECTION 1: Top Row - Visit Information & Treatment Plan */}
        <div className="grid grid-cols-2 gap-4">
          {/* Visit Information Card */}
          <div className="bg-white rounded-xl shadow-md overflow-hidden border-2 border-slate-200">
            <div className="bg-gradient-to-r from-slate-100 to-slate-50 px-4 py-3 border-b border-slate-200">
              <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide flex items-center gap-2">
                <FileText className="h-4 w-4" />
                VISIT INFORMATION
              </h3>
            </div>
            
            <div className="p-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">VISIT NUMBER</p>
                  <p className="text-sm font-medium text-slate-900">{consultation.visitId}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">VISIT TYPE</p>
                  <p className="text-sm font-medium text-slate-900">{consultation.visitCategory}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">SEEN BY</p>
                  <p className="text-sm font-medium text-slate-900">{consultation.doctorName || "-"}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">VISIT DATE</p>
                  <p className="text-sm font-medium text-slate-900 flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {formatDate(new Date(consultation.visitDate))}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Treatment Plan Card */}
          <div className="bg-white rounded-xl shadow-md overflow-hidden border-2 border-emerald-200">
            <div className="bg-gradient-to-r from-emerald-100 to-emerald-50 px-4 py-3 border-b border-emerald-200">
              <h3 className="text-sm font-bold text-emerald-700 uppercase tracking-wide flex items-center gap-2">
                <ClipboardList className="h-4 w-4" />
                TREATMENT PLAN
              </h3>
            </div>
            
            <div className="p-4">
              <div className="mb-2">
                <div className="flex items-center gap-2 mb-2">
                  <ClipboardList className="h-4 w-4 text-emerald-600" />
                  <h4 className="text-xs font-bold text-emerald-700 uppercase tracking-wide">PLAN OF MANAGEMENT</h4>
                </div>
                <p className={cn(
                  "text-sm text-gray-700 leading-relaxed mb-3",
                  !expandedSections.planOfManagement && "line-clamp-3"
                )}>
                  {consultation.planOfManagement || "No treatment plan specified"}
                </p>
                {consultation.planOfManagement && consultation.planOfManagement.length > 150 && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => toggleSection("planOfManagement")}
                      className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-md transition-colors"
                    >
                      {expandedSections.planOfManagement ? "Show Less" : "Show More"}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 2: Clinical Assessment - Grid of Cards */}
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-purple-800 uppercase tracking-wide flex items-center gap-2 px-1">
            <Stethoscope className="h-4 w-4" />
            Clinical Assessment
          </h3>
          
          <div className="grid grid-cols-2 gap-3">
            {/* Chief Complaints Card */}
            <div className="bg-white rounded-xl shadow-md overflow-hidden border-2 border-purple-200">
              <div className="bg-gradient-to-r from-purple-100 to-purple-50 px-4 py-3 border-b border-purple-200">
                <h4 className="text-sm font-bold text-purple-700 uppercase tracking-wide flex items-center gap-2">
                  <AlertCircle className="h-4 w-4" />
                  CHIEF COMPLAINTS
                </h4>
              </div>
              <div className="p-4">
                <p className={cn(
                  "text-sm text-gray-700 leading-relaxed mb-3",
                  !expandedSections.complaints && "line-clamp-3"
                )}>
                  {consultation.complaints || "No complaints recorded"}
                </p>
                {consultation.complaints && consultation.complaints.length > 100 && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => toggleSection("complaints")}
                      className="px-4 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold rounded-md transition-colors"
                    >
                      {expandedSections.complaints ? "Show Less" : "Show More"}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Symptoms Card */}
            <div className="bg-white rounded-xl shadow-md overflow-hidden border-2 border-indigo-200">
              <div className="bg-gradient-to-r from-indigo-100 to-indigo-50 px-4 py-3 border-b border-indigo-200">
                <h4 className="text-sm font-bold text-indigo-700 uppercase tracking-wide flex items-center gap-2">
                  <Activity className="h-4 w-4" />
                  SYMPTOMS
                </h4>
              </div>
              <div className="p-4">
                <p className={cn(
                  "text-sm text-gray-700 leading-relaxed mb-3",
                  !expandedSections.symptoms && "line-clamp-3"
                )}>
                  {consultation.symptoms || "No symptoms recorded"}
                </p>
                {consultation.symptoms && consultation.symptoms.length > 100 && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => toggleSection("symptoms")}
                      className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-md transition-colors"
                    >
                      {expandedSections.symptoms ? "Show Less" : "Show More"}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Diagnosis Card */}
            <div className="bg-white rounded-xl shadow-md overflow-hidden border-2 border-blue-200">
              <div className="bg-gradient-to-r from-blue-100 to-blue-50 px-4 py-3 border-b border-blue-200">
                <h4 className="text-sm font-bold text-blue-700 uppercase tracking-wide flex items-center gap-2">
                  <Stethoscope className="h-4 w-4" />
                  DIAGNOSIS
                </h4>
              </div>
              <div className="p-4">
                <p className={cn(
                  "text-sm text-gray-700 leading-relaxed mb-3",
                  !expandedSections.diagnosis && "line-clamp-3"
                )}>
                  {consultation.diagnosis || "No diagnosis recorded"}
                </p>
                {consultation.diagnosis && consultation.diagnosis.length > 100 && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => toggleSection("diagnosis")}
                      className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-md transition-colors"
                    >
                      {expandedSections.diagnosis ? "Show Less" : "Show More"}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Risks & Warnings Card */}
            <div className="bg-white rounded-xl shadow-md overflow-hidden border-2 border-red-200">
              <div className="bg-gradient-to-r from-red-100 to-red-50 px-4 py-3 border-b border-red-200">
                <h4 className="text-sm font-bold text-red-700 uppercase tracking-wide flex items-center gap-2">
                  <AlertCircle className="h-4 w-4" />
                  RISKS 
                </h4>
              </div>
              <div className="p-4">
                <p className={cn(
                  "text-sm text-gray-700 leading-relaxed mb-3",
                  !expandedSections.risks && "line-clamp-3"
                )}>
                  {consultation.risks || "No risks identified"}
                </p>
                {consultation.risks && consultation.risks.length > 100 && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => toggleSection("risks")}
                      className="px-4 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-md transition-colors"
                    >
                      {expandedSections.risks ? "Show Less" : "Show More"}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

      </div>
    </FormCard>
  );
}

// Tests & Scans View Component
function TestsScansView({ consultation }: { consultation: ConsultationRecord }) {
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});
  
  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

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
    <FormCard className="h-[calc(100vh-280px)] overflow-y-auto">
      <div className="space-y-4 p-4">
        <div className="grid grid-cols-2 gap-4">
          {/* Lab Tests Card */}
          <div className="bg-white rounded-xl shadow-md overflow-hidden border-2 border-teal-200">
            <div className="bg-gradient-to-r from-teal-100 to-teal-50 px-4 py-3 border-b border-teal-200">
              <h3 className="text-sm font-bold text-teal-700 uppercase tracking-wide flex items-center gap-2">
                <TestTube className="h-4 w-4" />
                LAB TESTS PRESCRIBED
              </h3>
            </div>
            
            <div className="p-4">
              <p className={cn(
                "text-sm text-gray-700 leading-relaxed mb-3",
                !expandedSections.tests && "line-clamp-5"
              )}>
                {tests || "No lab tests prescribed"}
              </p>
              {tests && tests.length > 150 && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => toggleSection("tests")}
                    className="px-4 py-1.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold rounded-md transition-colors"
                  >
                    {expandedSections.tests ? "Show Less" : "Show More"}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Scans/Imaging Card */}
          <div className="bg-white rounded-xl shadow-md overflow-hidden border-2 border-cyan-200">
            <div className="bg-gradient-to-r from-cyan-100 to-cyan-50 px-4 py-3 border-b border-cyan-200">
              <h3 className="text-sm font-bold text-cyan-700 uppercase tracking-wide flex items-center gap-2">
                <FileText className="h-4 w-4" />
                SCANS/IMAGING PRESCRIBED
              </h3>
            </div>
            
            <div className="p-4">
              <p className={cn(
                "text-sm text-gray-700 leading-relaxed mb-3",
                !expandedSections.scans && "line-clamp-5"
              )}>
                {scans || "No scans/imaging prescribed"}
              </p>
              {scans && scans.length > 150 && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => toggleSection("scans")}
                    className="px-4 py-1.5 bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-semibold rounded-md transition-colors"
                  >
                    {expandedSections.scans ? "Show Less" : "Show More"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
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