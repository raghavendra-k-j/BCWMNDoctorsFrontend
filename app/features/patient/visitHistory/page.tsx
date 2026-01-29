import React, { useState, useRef, useEffect } from "react";
import { Observer } from "mobx-react-lite";
import { FileText, Eye, Calendar, Pill, TestTube, Filter } from "lucide-react";
import { useTranslation } from "react-i18next";
import { visitHistoryNamespace } from "@/i18n/namespaces";

// Import components
import { DataTable, DataTableFooter } from "@/features/shared/components/datatable";
import { DataTableFooterMobile } from "@/features/shared/components/datatable/data-table-mobile-responsive-footer";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import {
  AdminPageHeaderBar,
  AdminTitleGroup,
  AdminActionsGroup
} from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer, AdminFixedContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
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

// Import store
import { PatientConsultationStore } from "./store";
import { ConsultationTabs } from "./tabs";
import type { ConsultationRecord } from "./model";
import { toAppError } from "@/core/error/app-error-factory";
import { formatDate } from "@/core/utils/date-fmt";
import type { ColumnDef } from "@/features/shared/components/datatable";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { cn } from "@/ui/utils/cn";
import { FormCard, FormCardSection, FormSectionContent, FormSectionHeader, FormSectionTitle } from "@/features/shared/components/card/form-card";
import { FormDataItem } from "@/features/shared/components/form/form-data-item";

import { useSessionStore } from "@/features/session/context";



export default function PatientConsultationPage() {
  const sessionStore = useSessionStore();
  const { t } = useTranslation(visitHistoryNamespace);

  // Ensure patientId is a string as expected by the service
  const patientId = sessionStore.patientUser.userId;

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
    if (store.loadState.isInit && patientId) {
      store.loadConsultations(patientId);
    }
  }, [patientId]);

  const handleViewMore = (data: {
    title: string;
    content: string;
    visitNumber: string;
  }) => {
    setViewMoreData(data);
  };

  const handleRetry = () => {
    if (patientId) {
      store.loadConsultations(patientId);
    }
  };

  const handleViewDetail = async (visitId: number) => {
    if (patientId) {
      await store.viewConsultation(patientId, visitId);
      store.enterDetailMode(visitId);
    }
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
                      title={t("pageTitle")}
                      variant="active"
                      icon={FileText}
                    />
                  </AdminTitleGroup>

                  <AdminActionsGroup className="flex-1 justify-end flex-col sm:flex-row gap-2 sm:gap-4">
                    <SearchInput
                      className="w-full sm:max-w-sm"
                      placeholder={t("searchPlaceholder")}
                      onTextChanged={(text) => store.changeSearchQuery(text)}
                    />
                    <FilterPopover store={store} t={t} />
                  </AdminActionsGroup>
                </AdminPageHeaderBar>

                <AdminScrollableContainer>
                  <Observer>
                    {() =>
                      store.loadState.isLoading ? (
                        <div className="flex justify-center items-center h-64">
                          <p className="text-slate-500">{t("loadingList")}</p>
                        </div>
                      ) : (
                        <ConsultationTableContent
                          store={store}
                          handleRetry={handleRetry}
                          handleViewMore={handleViewMore}
                          handleViewDetail={handleViewDetail}
                          t={t}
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
                  <AdminTitleGroup className="flex-wrap">
                    <div className="flex items-center">
                      <AdminPageCrumb
                        title={t("pageTitle")}
                        variant="inactive"
                        icon={FileText}
                        onClick={handleBackToList}
                      />
                      <span className="text-slate-400 mx-2">/</span>
                      <AdminPageCrumb
                        title={`${t("visit")} (${store.currentVisitId})`}
                        variant="active"
                        icon={Eye}
                      />
                    </div>
                    {store.selectedConsultation && (
                      <div className="flex flex-col sm:flex-row items-start sm:items-center text-sm text-muted-foreground mt-2 sm:mt-0 sm:ml-6 gap-2 sm:gap-6 w-full sm:w-auto">
                        <span className="flex items-center gap-2">
                          <span className="text-xs sm:text-sm">{t("seenBy")}</span>
                          <span className="font-medium text-foreground text-xs sm:text-sm">{store.selectedConsultation.doctorName || '-'}</span>
                        </span>
                        <span className="flex items-center gap-2">
                          <span className="text-xs sm:text-sm">{t("visitDate")}:</span>
                          <span className="font-medium text-foreground text-xs sm:text-sm">{formatDate(new Date(store.selectedConsultation.visitDate))}</span>
                        </span>
                      </div>
                    )}
                  </AdminTitleGroup>
                </AdminPageHeaderBar>

                <AdminScrollableContainer>
                  <ConsultationDetailContent store={store} t={t} />
                </AdminScrollableContainer>
              </>
            )}
          </>
        )}
      </Observer>

      {/* View More Dialog */}
      <Dialog open={!!viewMoreData} onOpenChange={() => setViewMoreData(null)}>
        <DialogContent className="max-w-2xl w-[95vw] sm:w-full">
          <DialogHeader>
            <DialogTitle className="text-base sm:text-lg">
              {viewMoreData?.title}
              {viewMoreData?.visitNumber && (
                <span className="text-xs sm:text-sm text-muted-foreground ml-2">
                  ({t("visit")} ({viewMoreData.visitNumber}))
                </span>
              )}
            </DialogTitle>
          </DialogHeader>
          <div className="mt-4 p-3 sm:p-4 bg-muted/50 rounded-md max-h-[60vh] overflow-y-auto">
            <p className="whitespace-pre-wrap text-sm">{viewMoreData?.content}</p>
          </div>
          <div className="flex justify-end mt-4">
            <Button
              variant="outline"
              onClick={() => setViewMoreData(null)}
              className="text-sm"
            >
              {t("close")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </AdminFixedMain>
  );
}

// Filter Popover Component
function FilterPopover({ store, t }: { store: PatientConsultationStore, t: any }) {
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
        <Button variant="outline" className="flex items-center gap-2 text-sm">
          <Filter size={16} /> {t("filters")}
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-[calc(100vw-2rem)] sm:w-80 p-4 space-y-6">
        <div>
          <h3 className="text-sm font-semibold mb-2">{t("dateRange")}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="text-sm"
            />
            <Input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="text-sm"
            />
          </div>
        </div>

        <div className="flex justify-between border-t pt-3">
          <Button variant="ghost" size="sm" onClick={clear}>{t("clear")}</Button>
          <Button size="sm" onClick={apply}>{t("apply")}</Button>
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
  handleViewDetail,
  t
}: {
  store: PatientConsultationStore;
  handleRetry: () => void;
  handleViewMore: (data: {
    title: string;
    content: string;
    visitNumber: string;
  }) => void;
  handleViewDetail: (visitId: number) => void;
  t: any;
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
      headerRenderFn: () => t("visitNumber"),
      cellRenderFn: (row: ConsultationRecord) =>
        renderTruncatedCell(
          `${row.visitId}`,
          t("visitNumber"),
          row.visitId.toString(),
          18
        )
    },
    {
      id: "visitDate",
      width: { kind: "flex", min: 160 },
      headerRenderFn: () => t("visitDate"),
      cellRenderFn: (row: ConsultationRecord) => {
        const dateStr = formatDate(new Date(row.visitDate));
        return renderTruncatedCell(
          dateStr,
          t("visitDate"),
          row.visitId.toString(),
          18
        );
      }
    },
    {
      id: "visitCategory",
      headerRenderFn: () => t("category"),
      cellRenderFn: (row: ConsultationRecord) =>
        renderTruncatedCell(
          row.visitCategory || "",
          t("category"),
          row.visitId.toString(),
          18
        )
    },
    {
      id: "risks",
      headerRenderFn: () => t("risks"),
      cellRenderFn: (row: ConsultationRecord) =>
        renderTruncatedCell(
          row.risks || "",
          t("risks"),
          row.visitId.toString(),
          18
        )
    },
    {
      id: "complaints",
      headerRenderFn: () => t("chiefComplaints"),
      cellRenderFn: (row: ConsultationRecord) =>
        renderTruncatedCell(
          row.complaints || "",
          t("chiefComplaints"),
          row.visitId.toString(),
          18
        )
    },
    {
      id: "diagnosis",
      headerRenderFn: () => t("diagnosis"),
      cellRenderFn: (row: ConsultationRecord) =>
        renderTruncatedCell(
          row.diagnosis || "",
          t("diagnosis"),
          row.visitId.toString(),
          18
        )
    },
    {
      id: "followUpDate",
      width: { kind: "flex", min: 160 },
      headerRenderFn: () => t("followUpDate"),
      cellRenderFn: (row: ConsultationRecord) => {
        if (!row.followUpDate) return "-";
        const dateStr = formatDate(new Date(row.followUpDate));
        return renderTruncatedCell(
          dateStr,
          t("followUpDate"),
          row.visitId.toString(),
          18
        );
      }
    },
    {
      id: "actions",
      headerRenderFn: () => t("actions"),
      cellRenderFn: (row: ConsultationRecord) => {
        return (
          <ActionCell
            actions={[
              {
                label: t("viewDetails"),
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
      {/* Desktop View */}
      <div className="hidden sm:flex flex-col min-h-0 flex-1">
        <Observer>
          {() => (
            <DataTable
              columns={columns}
              isInit={() => false}
              isLoading={() => store.loadState.isLoading}
              isError={() => store.loadState.isError}
              isLoaded={() => store.loadState.isLoaded}
              getError={() => store.loadState.error ?? new Error(t("unknownError"))}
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
                <DataTableEmpty description={t("noRecords")} />
              )}
            />
          )}
        </Observer>
      </div>

      {/* Mobile View */}
      <div className="block sm:hidden flex-1 overflow-hidden">
        <Observer>
          {() => (
            <div className="h-full flex flex-col">
              <div className="overflow-y-auto flex-1 p-2">
                {store.loadState.isLoading ? (
                  <div className="flex justify-center items-center h-32">
                    <p className="text-slate-500">{t("loading")}</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4">
                    {store.consultations.map((record) => (
                      <div
                        key={record.visitId}
                        className="border rounded-lg p-4 shadow-sm bg-white flex flex-col gap-2"
                      >
                        <div className="flex justify-between items-start">
                          <h3 className="font-semibold text-lg">{t("visit")} #{record.visitId}</h3>
                          <span className="text-sm text-gray-500">{formatDate(new Date(record.visitDate))}</span>
                        </div>

                        <p className="text-gray-600 text-sm">
                          <span className="font-medium">{t("category")}:</span> {record.visitCategory || "-"}
                        </p>

                        <p className="text-gray-600 text-sm">
                          <span className="font-medium">{t("seenBy")}:</span> {record.doctorName || "-"}
                        </p>

                        {record.complaints && (
                          <p className="text-gray-600 text-sm line-clamp-2">
                            <span className="font-medium">{t("chiefComplaints")}:</span> {record.complaints}
                          </p>
                        )}

                        {record.diagnosis && (
                          <p className="text-gray-600 text-sm line-clamp-2">
                            <span className="font-medium">{t("diagnosis")}:</span> {record.diagnosis}
                          </p>
                        )}

                        <Button
                          variant="outline"
                          size="sm"
                          className="mt-2 w-full"
                          onClick={() => handleViewDetail(record.visitId)}
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          {t("viewDetails")}
                        </Button>
                      </div>
                    ))}

                    {store.consultations.length === 0 && (
                      <DataTableEmpty description={t("noRecords")} />
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </Observer>
      </div>

      <Observer>
        {() => store.loadState.isLoaded ? (
          <>
            <div className="hidden sm:block">
              <DataTableFooter
                currentPage={store.currentPage}
                pageSize={store.pageSize}
                totalItems={store.totalItems}
                onPageChange={(page) => store.changePage(page)}
                onPageSizeChange={(size) => store.changePageSize(size)}
              />
            </div>
            <div className="block sm:hidden">
              <DataTableFooterMobile
                currentPage={store.currentPage}
                pageSize={store.pageSize}
                totalItems={store.totalItems}
                onPageChange={(page) => store.changePage(page)}
                onPageSizeChange={(size) => store.changePageSize(size)}
              />
            </div>
          </>
        ) : null}
      </Observer>
    </AdminDataTableContainer>
  );
}

// Consultation Detail Content Component (Full Page with Tabs)
function ConsultationDetailContent({ store, t }: { store: PatientConsultationStore, t: any }) {
  const [activeTab, setActiveTab] = useState<'form' | 'prescriptions' | 'TestsScansSection' | 'Nextappointment'>('form');

  return (
    <Observer>
      {() => {
        if (store.detailLoadState.isLoading) {
          return (
            <div className="flex justify-center items-center h-64">
              <p className="text-slate-500 text-sm">{t("loadingDetails")}</p>
            </div>
          );
        }

        if (store.detailLoadState.isError) {
          return (
            <div className="flex justify-center items-center h-64">
              <div className="text-center">
                <p className="text-red-600 font-semibold mb-2 text-sm">{t("errorLoading")}</p>
                <p className="text-xs text-slate-500">
                  {store.detailLoadState.error?.message || t("unknownError")}
                </p>
              </div>
            </div>
          );
        }

        if (!store.selectedConsultation) {
          return null;
        }

        return (
          <AdminFixedContainer>
            {/* Tabs Navigation - Mobile Responsive */}
            <ConsultationTabs activeTab={activeTab} setActiveTab={setActiveTab} />

            {/* Tab Content */}
            {activeTab === 'form' && (
              <div className="p-3 sm:p-6">
                <FormCard className="h-[calc(100vh-240px)] sm:h-[calc(100vh-280px)] overflow-y-auto scrollbar-hide">
                  <VisitFormView consultation={store.selectedConsultation} t={t} />
                </FormCard>
              </div>
            )}

            {activeTab === 'TestsScansSection' && (
              <div className="p-3 sm:p-6">
                <FormCard className="h-[calc(100vh-240px)] sm:h-[calc(100vh-280px)] overflow-y-auto scrollbar-hide">
                  <TestsScansView consultation={store.selectedConsultation} t={t} />
                </FormCard>
              </div>
            )}

            {activeTab === 'prescriptions' && (
              <div className="p-3 sm:p-6">
                <FormCard className="h-[calc(100vh-240px)] sm:h-[calc(100vh-280px)] overflow-y-auto scrollbar-hide">
                  <PrescriptionsView consultation={store.selectedConsultation} t={t} />
                </FormCard>
              </div>
            )}
          </AdminFixedContainer>
        );
      }}
    </Observer>
  );
}

// Visit Form View Component
function VisitFormView({ consultation, t }: { consultation: ConsultationRecord, t: any }) {
  const renderValue = (text: string | null | undefined) => {
    if (!text) return "-";
    return text.trim() || "-";
  };

  return (
    <>
      {/* Visit Information */}
      <FormCardSection>
        <FormSectionHeader>
          <FormSectionTitle className="text-sm sm:text-base">{t("visitInfo")}</FormSectionTitle>
        </FormSectionHeader>
        <FormSectionContent className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4 p-3 sm:p-4 lg:p-6">
          <FormDataItem
            label={t("category")}
            value={renderValue(consultation.visitCategory)}
            className="text-sm"
          />
          <FormDataItem
            label={t("nextAppointment")}
            value={consultation.followUpDate ? formatDate(new Date(consultation.followUpDate)) : "-"}
            className="text-sm"
          />
        </FormSectionContent>
      </FormCardSection>

      {/* Patient Complaints & Symptoms */}
      <FormCardSection>
        <FormSectionHeader>
          <FormSectionTitle className="text-sm sm:text-base">{t("complaintsAndSymptoms")}</FormSectionTitle>
        </FormSectionHeader>
        <FormSectionContent className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4 p-3 sm:p-4 lg:p-6">
          <FormDataItem
            label={t("chiefComplaints")}
            value={renderValue(consultation.complaints)}
            className="text-sm"
          />
          <FormDataItem
            label={t("symptoms")}
            value={renderValue(consultation.symptoms)}
            className="text-sm"
          />
        </FormSectionContent>
      </FormCardSection>

      {/* Clinical Assessment */}
      <FormCardSection>
        <FormSectionHeader>
          <FormSectionTitle className="text-sm sm:text-base">{t("clinicalAssessment")}</FormSectionTitle>
        </FormSectionHeader>
        <FormSectionContent className="grid grid-cols-1 lg:grid-cols-3 gap-3 sm:gap-4 p-3 sm:p-4 lg:p-6">
          <FormDataItem
            label={t("diagnosis")}
            value={renderValue(consultation.diagnosis)}
            className="text-sm"
          />
          <FormDataItem
            label={t("risks")}
            value={renderValue(consultation.risks)}
            className="text-sm"
          />
          <FormDataItem
            label={t("planOfManagement")}
            value={renderValue(consultation.planOfManagement)}
            className="text-sm"
          />
        </FormSectionContent>
      </FormCardSection>
    </>
  );
}

// Tests & Scans View Component
function TestsScansView({ consultation, t }: { consultation: ConsultationRecord, t: any }) {
  const hasInvestigations = consultation.investigations && consultation.investigations.length > 0;

  const renderValue = (text: string | null | undefined) => {
    if (!text) return "-";
    return text.trim() || "-";
  };

  const testItems = hasInvestigations ? consultation.investigations.map(inv => inv.test).join(', ') : "";
  const scanItems = hasInvestigations ? consultation.investigations.map(inv => inv.scans).join(', ') : "";

  return (
    <FormCardSection>
      <FormSectionHeader>
        <FormSectionTitle className="text-sm sm:text-base">{t("testsScans")}</FormSectionTitle>
      </FormSectionHeader>
      <FormSectionContent className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4 p-3 sm:p-4 lg:p-6">
        <FormDataItem
          label={t("labTests")}
          value={renderValue(testItems)}
          className="text-sm"
        />
        <FormDataItem
          label={t("scansImaging")}
          value={renderValue(scanItems)}
          className="text-sm"
        />
      </FormSectionContent>
    </FormCardSection>
  );
}

// PrescriptionsView Component
function PrescriptionsView({ consultation, t }: { consultation: ConsultationRecord, t: any }) {
  const hasPrescriptions = consultation.prescriptions && consultation.prescriptions.length > 0;

  // Prepare data with index
  const data = hasPrescriptions
    ? consultation.prescriptions.map((p, i) => ({ ...p, index: i }))
    : [];
  type PrescriptionWithIndex = typeof data[0];

  const columns: ColumnDef<PrescriptionWithIndex>[] = [
    {
      id: "index",
      headerRenderFn: () => "#",
      cellRenderFn: (row) => row.index + 1,
    },
    {
      id: "medName",
      headerRenderFn: () => t("medicineName"),
      cellRenderFn: (row) => (
        <span className="font-medium text-foreground text-xs sm:text-sm">
          {row.medName || "Unnamed Medicine"}
        </span>
      ),
      width: { kind: "flex", min: 150 }
    },
    {
      id: "dose",
      headerRenderFn: () => t("dose"),
      cellRenderFn: (row) => <span className="text-xs sm:text-sm">{row.dose || "-"}</span>,
      width: { kind: "flex", min: 100 }
    },
    {
      id: "medIntakeTiming",
      headerRenderFn: () => t("medicationTiming"),
      cellRenderFn: (row) => (
        <span className="text-xs sm:text-sm">
          {row.medIntakeTiming
            ? row.medIntakeTiming.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ')
            : "-"}
        </span>
      ),
      width: { kind: "flex", min: 150 }
    },
    {
      id: "frequency",
      headerRenderFn: () => t("frequency"),
      cellRenderFn: (row) => <span className="text-xs sm:text-sm">{row.frequency || "-"}</span>,
      width: { kind: "flex", min: 100 }
    },
    {
      id: "duration",
      headerRenderFn: () => t("duration"),
      cellRenderFn: (row) => <span className="text-xs sm:text-sm">{row.duration || "-"}</span>,
      width: { kind: "flex", min: 100 }
    },
    {
      id: "instructions",
      headerRenderFn: () => t("instructions"),
      cellRenderFn: (row) => <span className="text-xs sm:text-sm">{row.instructions || "-"}</span>,
      width: { kind: "flex", min: 200 }
    }
  ];

  return (
    <FormCardSection>
      <FormSectionHeader>
        <FormSectionTitle className="text-sm sm:text-base">
          {t("prescriptions")} {hasPrescriptions && `(${consultation.prescriptions.length})`}
        </FormSectionTitle>
      </FormSectionHeader>
      <FormSectionContent className="p-2 sm:p-4">
        <div className="overflow-x-auto -mx-2 sm:mx-0">
          <AdminDataTableContainer>
            {/* Desktop View */}
            <div className="hidden sm:block">
              <DataTable
                columns={columns}
                isInit={() => false}
                isLoading={() => false}
                isError={() => false}
                isLoaded={() => true}
                getError={() => new Error(t("unknownError"))}
                getData={() => data}
                errorRenderFn={() => null}
                emptyRenderFn={() => (
                  <DataTableEmpty description={t("noRecords")} />
                )}
              />
            </div>

            {/* Mobile View */}
            <div className="block sm:hidden space-y-4 px-2">
              {hasPrescriptions ? (
                data.map((prescription) => (
                  <div key={prescription.index} className="bg-white border rounded-lg p-4 shadow-sm space-y-3">
                    <div className="flex justify-between items-start border-b pb-2">
                      <h4 className="font-semibold text-base text-primary">
                        {prescription.medName || "Unnamed Medicine"}
                      </h4>
                      <span className="text-xs font-medium bg-slate-100 text-slate-600 px-2 py-1 rounded">
                        #{prescription.index + 1}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                      <div>
                        <span className="text-slate-500 text-xs block mb-1">{t("dose")}</span>
                        <span className="font-medium text-slate-900">{prescription.dose || "-"}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 text-xs block mb-1">{t("frequency")}</span>
                        <span className="font-medium text-slate-900">{prescription.frequency || "-"}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 text-xs block mb-1">{t("duration")}</span>
                        <span className="font-medium text-slate-900">{prescription.duration || "-"}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 text-xs block mb-1">{t("medicationTiming")}</span>
                        <span className="font-medium text-slate-900">
                          {prescription.medIntakeTiming
                            ? prescription.medIntakeTiming.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ')
                            : "-"}
                        </span>
                      </div>
                    </div>

                    {prescription.instructions && (
                      <div className="pt-2 border-t mt-1">
                        <span className="text-slate-500 text-xs block mb-1">{t("instructions")}</span>
                        <p className="text-sm text-slate-700 bg-slate-50 p-2 rounded border border-slate-100">
                          {prescription.instructions}
                        </p>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <DataTableEmpty description={t("noRecords")} />
              )}
            </div>
          </AdminDataTableContainer>
        </div>
      </FormSectionContent>
    </FormCardSection>
  );
}