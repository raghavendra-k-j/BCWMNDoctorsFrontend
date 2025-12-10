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

export default function PatientConsultationPage() {
  // HARDCODED PATIENT ID FOR TESTING
  const HARDCODED_PATIENT_ID = 10012025121011;
  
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
                      title={`Visit #${store.currentVisitId}`}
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
      id: "consultationMode",
      headerRenderFn: () => "Category",
      cellRenderFn: (row: ConsultationRecord) =>
        renderTruncatedCell(
          row.consultationMode || "",
          "Category",
          row.visitId.toString(),
          18
        )
    },
    {
      id: "doctorName",
      headerRenderFn: () => "Doctor",
      cellRenderFn: (row: ConsultationRecord) =>
        renderTruncatedCell(
          row.doctorName || "",
          "Doctor",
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
        {/* SECTION 1: Visit Information - Card */}
        <div className="bg-white rounded-lg border border-slate-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
          <div className="bg-gradient-to-r from-slate-100 to-slate-50 px-3 py-2 border-b border-slate-200">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Visit Information
            </h3>
          </div>
          
          <div className="p-3">
            <div className="grid grid-cols-3 gap-4 mb-3">
              <div>
                <p className="text-[11px] font-bold text-slate-600 uppercase tracking-wide mb-1">Visit Number</p>
                <p className="text-sm text-gray-800">{consultation.visitId}</p>
              </div>
              <div>
                <p className="text-[11px] font-bold text-slate-600 uppercase tracking-wide mb-1">Visit Type</p>
                <p className="text-sm text-gray-800">{consultation.consultationMode}</p>
              </div>
              <div>
                <p className="text-[11px] font-bold text-slate-600 uppercase tracking-wide mb-1">Seen By (Doctor)</p>
                <p className="text-sm text-gray-800">{consultation.doctorName || "-"}</p>
              </div>
            </div>
            <div className="pt-2 border-t border-slate-100">
              <p className="text-[11px] font-bold text-slate-600 uppercase tracking-wide mb-1">Visit Date</p>
              <p className="text-sm text-gray-800">{formatDate(new Date(consultation.visitDate))}</p>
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
            <div className="bg-white rounded-lg border border-purple-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
              <div className="bg-gradient-to-r from-purple-100 to-purple-50 px-3 py-2 border-b border-purple-200">
                <div className="flex items-center gap-2">
                  <div className="p-1 bg-purple-100 rounded">
                    <AlertCircle className="h-3 w-3 text-purple-600" />
                  </div>
                  <h4 className="text-[11px] font-bold text-purple-700 uppercase tracking-wide">Chief Complaints</h4>
                </div>
              </div>
              <div className="p-3">
                <div className="flex items-start gap-2">
                  <p
                    className={cn(
                      "text-gray-700 text-xs leading-relaxed flex-1",
                      !expandedSections.complaints && "line-clamp-3"
                    )}
                  >
                    {consultation.complaints || "No complaints recorded"}
                  </p>
                  {consultation.complaints && consultation.complaints.length > 80 && (
                    <button
                      type="button"
                      onClick={() => toggleSection("complaints")}
                      className="p-1 text-purple-600 hover:text-white hover:bg-purple-600 rounded-full transition-all flex-shrink-0"
                    >
                      <MoreHorizontal className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Symptoms Card */}
            <div className="bg-white rounded-lg border border-purple-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
              <div className="bg-gradient-to-r from-purple-100 to-purple-50 px-3 py-2 border-b border-purple-200">
                <div className="flex items-center gap-2">
                  <div className="p-1 bg-purple-100 rounded">
                    <Activity className="h-3 w-3 text-purple-600" />
                  </div>
                  <h4 className="text-[11px] font-bold text-purple-700 uppercase tracking-wide">Symptoms</h4>
                </div>
              </div>
              <div className="p-3">
                <div className="flex items-start gap-2">
                  <p
                    className={cn(
                      "text-gray-700 text-xs leading-relaxed flex-1",
                      !expandedSections.symptoms && "line-clamp-3"
                    )}
                  >
                    {consultation.symptoms || "No symptoms recorded"}
                  </p>
                  {consultation.symptoms && consultation.symptoms.length > 80 && (
                    <button
                      type="button"
                      onClick={() => toggleSection("symptoms")}
                      className="p-1 text-purple-600 hover:text-white hover:bg-purple-600 rounded-full transition-all flex-shrink-0"
                    >
                      <MoreHorizontal className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Diagnosis Card */}
            <div className="bg-white rounded-lg border border-purple-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
              <div className="bg-gradient-to-r from-purple-100 to-purple-50 px-3 py-2 border-b border-purple-200">
                <div className="flex items-center gap-2">
                  <div className="p-1 bg-purple-100 rounded">
                    <Stethoscope className="h-3 w-3 text-purple-600" />
                  </div>
                  <h4 className="text-[11px] font-bold text-purple-700 uppercase tracking-wide">Diagnosis</h4>
                </div>
              </div>
              <div className="p-3">
                <div className="flex items-start gap-2">
                  <p
                    className={cn(
                      "text-gray-700 text-xs leading-relaxed flex-1",
                      !expandedSections.diagnosis && "line-clamp-3"
                    )}
                  >
                    {consultation.diagnosis || "No diagnosis recorded"}
                  </p>
                  {consultation.diagnosis && consultation.diagnosis.length > 80 && (
                    <button
                      type="button"
                      onClick={() => toggleSection("diagnosis")}
                      className="p-1 text-purple-600 hover:text-white hover:bg-purple-600 rounded-full transition-all flex-shrink-0"
                    >
                      <MoreHorizontal className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Risks & Warnings Card */}
            <div className="bg-white rounded-lg border border-red-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
              <div className="bg-gradient-to-r from-red-100 to-red-50 px-3 py-2 border-b border-red-200">
                <div className="flex items-center gap-2">
                  <div className="p-1 bg-red-100 rounded">
                    <AlertCircle className="h-3 w-3 text-red-600" />
                  </div>
                  <h4 className="text-[11px] font-bold text-red-700 uppercase tracking-wide">Risks & Warnings</h4>
                </div>
              </div>
              <div className="p-3">
                <div className="flex items-start gap-2">
                  <p
                    className={cn(
                      "text-gray-700 text-xs leading-relaxed flex-1",
                      !expandedSections.risks && "line-clamp-3"
                    )}
                  >
                    {consultation.risks || "No risks identified"}
                  </p>
                  {consultation.risks && consultation.risks.length > 80 && (
                    <button
                      type="button"
                      onClick={() => toggleSection("risks")}
                      className="p-1 text-red-600 hover:text-white hover:bg-red-600 rounded-full transition-all flex-shrink-0"
                    >
                      <MoreHorizontal className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 3: Treatment Plan - Card */}
        <div className="bg-white rounded-lg border border-blue-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
          <div className="bg-gradient-to-r from-blue-100 to-blue-50 px-3 py-2 border-b border-blue-200">
            <h3 className="text-sm font-bold text-blue-800 uppercase tracking-wide flex items-center gap-2">
              <ClipboardList className="h-4 w-4" />
              Treatment Plan
            </h3>
          </div>
          
          <div className="p-3">
            <div className="group">
              <div className="flex items-center gap-2 mb-1.5">
                <div className="p-1 bg-blue-100 rounded group-hover:bg-blue-200 transition-colors">
                  <ClipboardList className="h-3 w-3 text-blue-600" />
                </div>
                <label className="text-[11px] font-bold text-blue-700 uppercase tracking-wide">Plan of Management</label>
              </div>
              <div className="flex items-start gap-2 pl-7">
                <p
                  className={cn(
                    "text-gray-700 text-xs leading-relaxed flex-1",
                    !expandedSections.planOfManagement && "line-clamp-2"
                  )}
                >
                  {consultation.planOfManagement || "No treatment plan specified"}
                </p>
                {consultation.planOfManagement && consultation.planOfManagement.length > 60 && (
                  <button
                    type="button"
                    onClick={() => toggleSection("planOfManagement")}
                    className="p-1 text-blue-600 hover:text-white hover:bg-blue-600 rounded-full transition-all flex-shrink-0"
                  >
                    <MoreHorizontal className="h-3.5 w-3.5" />
                  </button>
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
    <div className="space-y-4">
      {/* Tests & Scans Card - Light Green */}
      <div className="bg-green-50 border border-green-200 rounded-lg p-5">
        <div className="flex items-start gap-2 mb-3">
          <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 mt-0.5">
            <span className="text-green-600 text-xs">🧪</span>
          </div>
          <h3 className="text-sm font-semibold text-green-700 uppercase">Tests & Scans</h3>
        </div>
        <div className="ml-7 text-green-800">
          <div className="grid grid-cols-2 gap-4">
            <div className="mb-3">
              <p className="text-xs font-medium text-green-600 mb-1">Lab Tests Prescribed</p>
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{tests || "-"}</p>
            </div>
            <div className="mb-3">
              <p className="text-xs font-medium text-green-600 mb-1">Scans/Imaging Prescribed</p>
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{scans || "-"}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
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
    <div className="space-y-4">
      {consultation.prescriptions.map((prescription, index) => (
        <div key={index} className="bg-blue-50 border border-blue-200 rounded-lg p-5">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-start gap-2">
              <div className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-blue-600 text-xs">💊</span>
              </div>
              <h3 className="text-base font-semibold text-blue-900">
                {prescription.medName || "Unnamed Medicine"}
              </h3>
            </div>
            <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
              #{index + 1}
            </span>
          </div>
          
          <div className="ml-7 text-blue-800">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
              <div>
                <p className="text-xs font-medium text-blue-600 mb-1">Dose</p>
                <p className="text-sm">{prescription.dose || "-"}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-blue-600 mb-1">Meal Time</p>
                <p className="text-sm">{prescription.mealTime || "-"}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-blue-600 mb-1">Frequency</p>
                <p className="text-sm">{prescription.frequency || "-"}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-blue-600 mb-1">Duration</p>
                <p className="text-sm">{prescription.duration || "-"}</p>
              </div>
            </div>
            
            {prescription.instructions && (
              <div className="pt-3 border-t border-blue-200">
                <p className="text-xs font-medium text-blue-600 mb-1">Instructions</p>
                <p className="text-sm">{prescription.instructions}</p>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

// Follow-Up View Component
function FollowUpView({ consultation }: { consultation: ConsultationRecord }) {
  const InfoCard = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <div className="bg-white border rounded-lg p-6 shadow-sm">
      <h3 className="text-sm font-semibold text-slate-700 mb-4 border-b pb-2">{title}</h3>
      {children}
    </div>
  );

  return (
    <div className="space-y-6">
      <InfoCard title="Follow-Up Appointment">
        <div>
          <p className="text-xs font-medium text-slate-500 mb-1">Follow-up Date</p>
          <p className="text-sm text-slate-900">
            {consultation.followUpDate ? formatDate(new Date(consultation.followUpDate)) : "No follow-up scheduled"}
          </p>
        </div>
      </InfoCard>
    </div>
  );
}