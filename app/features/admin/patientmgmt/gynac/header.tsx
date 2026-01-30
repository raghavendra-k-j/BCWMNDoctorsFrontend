import { useState, useEffect } from "react";
import type { ReactNode } from "react";
import { FilterConsultationMode, FilterSeenBy } from "@/domain/common/models/gyanerecord";
import { facilityConfig } from "@/core/config/facility-config";
import { Observer, observer } from "mobx-react-lite";
import { useVisitListStore } from "./context";
import { AdminHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { SearchInput } from "@/ui/components/search-input";
import { Button } from "@/ui/components/button";
import { Input } from "@/ui/components/input";
import { Calendar, Filter, Printer, FileText, Activity, Stethoscope, ClipboardCheck, ClipboardList, Eye } from "lucide-react";
import { Checkbox } from "@/ui/components/checkbox";
import { Popover, PopoverTrigger, PopoverContent } from "@/ui/components/popover";
import { useNavigate, useParams } from "react-router";
import { SaveButton } from "@/features/shared/components/button/save-button";
import { buildGynecologyRecordsRoute, buildGynecologyRecordsAddRoute } from "@/features/shared/routes/admin-routes";
import {
  SquareTab,
  SquareTabList,
  SquareTabTrigger,
  SquareTabContent
} from "@/ui/components/tabs/square-tab-withoutgap";
import { useTranslation } from "react-i18next";
import { gynecologyNamespace } from "@/i18n/namespaces";
import { medHistoryMenuItems } from "../med-history/menu/menu";
import OverviewView from "../med-history/overview/view";
import PastHistoryView from "../med-history/past-history_old/view";
import SurgicalHistoryView from "../med-history/surgical-history/view";
import FamilyHistoryView from "../med-history/family-history/view";
import PersonalHistoryView from "../med-history/personal-history/view";
import CurrentMedicationsView from "../med-history/current-medications/view";
import DrugAllergiesView from "../med-history/drug-allergies/view";
import "../details/styles.css";
import "../med-history/styles.css";
import { usegyaneStore } from "./addeditgynac/context";
import { Clock, Hash } from "lucide-react";
import { formatDate } from "@/core/utils/date-fmt";
import { PatientVisitContext, PatientVisitType } from "../patient-visit-context";
import { GynacMedicalHistorySaveContext, type MedicalHistoryDataPayload } from "./gynac-medical-history-context";
import dayjs from "dayjs";

// ================= REUSABLE COMPONENTS =================

function VisitDetailsDisplay() {
  const store = usegyaneStore();
  return (
    <div className="hidden sm:flex items-center gap-3 text-sm text-gray-600 font-medium">
      <Observer>
        {() => store.visitNumber.value ? (
          <div className="flex items-center gap-1 bg-slate-100 px-2 py-1 rounded-md">
            <Hash className="w-3.5 h-3.5 text-slate-500" />
            <span>{store.visitNumber.value}</span>
          </div>
        ) : null}
      </Observer>

      {store.visitDate.value && (
        <div className="flex items-center gap-1 bg-blue-50 px-2 py-1 rounded-md text-blue-700 border border-blue-100">
          <Calendar className="w-3.5 h-3.5" />
          <span>{formatDate(store.visitDate.value)}</span>
        </div>
      )}
      {store.visitTime.value && (
        <div className="flex items-center gap-1 bg-orange-50 px-2 py-1 rounded-md text-orange-700 border border-orange-100">
          <Clock className="w-3.5 h-3.5" />
          {/* <span>{store.visitTime.value}</span> */}
          <span>{dayjs(store.visitTime.value, 'HH:mm').format('h:mm A')}</span>
        </div>
      )}
    </div>
  );
}

function FilterPopover({ includeSearch }: { includeSearch?: boolean }) {
  const store = useVisitListStore();
  const { t } = useTranslation(gynecologyNamespace);
  const [open, setOpen] = useState(false);
  const [selectedVisitType, setSelectedVisitType] = useState<string>("");
  const [selectedSeenBy, setSelectedSeenBy] = useState<string>("");
  const [dateFrom, setDateFrom] = useState<string>("");
  const [dateTo, setDateTo] = useState<string>("");

  useEffect(() => {
    setSelectedVisitType(store.filterVisitType || "");
    setSelectedSeenBy(store.filterSeenBy || "");
    setDateFrom(store.filterDateFrom || "");
    setDateTo(store.filterDateTo || "");
  }, [open, store.filterVisitType, store.filterSeenBy, store.filterDateFrom, store.filterDateTo]);

  const applyFilter = () => {
    store.setFilterVisitType(selectedVisitType);
    store.setFilterSeenBy(selectedSeenBy);
    store.setFilterDateRange(dateFrom, dateTo);
    setOpen(false);
    store.applyFilters?.();
  };

  const clearAll = () => {
    setSelectedVisitType("");
    setSelectedSeenBy("");
    setDateFrom("");
    setDateTo("");
    store.clearFilters();
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" className="flex items-center gap-2">
          <Filter size={16} />
          <Observer>
            {() => {
              const hasVisitType = store.filterVisitType;
              const hasSeenBy = store.filterSeenBy;
              const hasDates = store.filterDateFrom || store.filterDateTo;
              const parts = [];
              if (hasVisitType) parts.push(t("filter.consultation.mode").toLowerCase());
              if (hasSeenBy) parts.push(t("filter.seen.by").toLowerCase());
              if (hasDates) parts.push(t("filter.date.range").toLowerCase());
              return <span>{parts.length ? parts.join(" · ") : "Filters"}</span>;
            }}
          </Observer>
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-80 p-4 space-y-5">

        <div>
          <h3 className="text-sm font-semibold text-gray-800 mb-3">{t("filter.date.range")}</h3>

          {/* Only change here — now stacks on mobile */}
          {/* <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
           */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1.5 block">Date From</label>
              <Input
                type="date"
                className="text-sm h-9"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
              />
            </div>

            <div>
              <label className="text-xs font-medium text-gray-500 mb-1.5 block">Date To</label>
              <Input
                type="date"
                className="text-sm h-9"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div>
          <h4 className="font-medium text-sm mb-2">{t("filter.consultation.mode")}</h4>
          <div className="space-y-2">
            {FilterConsultationMode.values.map((mode) => (
              <label key={mode.value} className="flex items-center space-x-2">
                <Checkbox
                  checked={selectedVisitType === mode.value}
                  onCheckedChange={(checked) => setSelectedVisitType(checked ? mode.value : "")}
                />
                <span className="text-sm">{mode.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <h4 className="font-medium text-sm mb-2">{t("filter.seen.by")}</h4>
          <div className="space-y-2">
            {FilterSeenBy.values.map((item) => (
              <label key={item.value} className="flex items-center space-x-2">
                <Checkbox
                  checked={selectedSeenBy === item.value}
                  onCheckedChange={(checked) => setSelectedSeenBy(checked ? item.value : "")}
                />
                <span className="text-sm">{item.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="flex justify-between pt-3 border-t mt-3">
          <Button variant="ghost" size="sm" onClick={clearAll}>
            {t("filter.clear.all")}
          </Button>
          <Button size="sm" onClick={applyFilter}>
            {t("filter.apply")}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

// ================= ADD/EDIT HEADER COMPONENT =================

interface AddEditHeaderProps {
  mode: "add" | "edit" | "view";
  patientId: string;
  onBackClick?: () => void;
  to?: string;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  formId: string;
  submitButtonText?: string;
  isLoading?: boolean;
  headerActions?: ReactNode;
  hopiContent: ReactNode;
  medicalHistoryContent?: ReactNode;
  examinationContent?: ReactNode;
  diagnosisContent?: ReactNode;
  managementContent?: ReactNode;
}


// ... inside AddEditHeader ...
export function AddEditHeader({
  mode,
  patientId,
  to,
  onBackClick,
  onSubmit,
  formId,
  submitButtonText,
  isLoading = false,
  headerActions,
  hopiContent,
  medicalHistoryContent,
  examinationContent,
  diagnosisContent,
  managementContent
}: AddEditHeaderProps) {
  const { t } = useTranslation(gynecologyNamespace);
  const [activeMedHistorySection, setActiveMedHistorySection] = useState("overview");
  const [activeTab, setActiveTab] = useState("hopi");
  const store = usegyaneStore();

  // Handler to save Past History data to gynac store
  const handleSavePastHistory = (data: MedicalHistoryDataPayload[]) => {
    store.setMedicalHistoryData(data);
  };

  return (
    <>
      {/* 🔝 Page Header with Breadcrumbs and Actions */}
      <AdminPageHeaderBar>


        <AdminTitleGroup>
          {/* Breadcrumb: Gynecology Records List */}
          <AdminPageCrumb
            title={t("header.title")}
            variant="inactive"
            to={to || buildGynecologyRecordsRoute(patientId)}
            onClick={onBackClick}
            icon={Calendar}
          />
          <AdminPageCrumbSeparator />
          {/* Static Title: Add or Edit */}
          <AdminPageCrumb
            title={mode === "add" ? t("header.add.visit") : mode === "edit" ? t("actions.update") : t("actions.view")}
            variant="active"
            icon={Calendar}
          />
          {/* Reusing the VisitDetailsDisplay component defined above for consistent styling */}
          <AdminPageCrumbSeparator />
          <VisitDetailsDisplay />
        </AdminTitleGroup>
        {/* Action Buttons: Voice Input + Save */}
        <div className="flex gap-2">
          {/* Voice Input Button */}
          {headerActions}

          <SaveButton
            text={submitButtonText || (mode === "add" ? t("actions.save") : t("actions.update"))}
            type={activeTab === "medical-history" ? "button" : "submit"}
            onClick={(e) => {
              if (activeTab === "medical-history") {
                // Manually trigger submit for medical history where we don't use a form tag
                // to prevent inner buttons from submitting
                onSubmit({ preventDefault: () => { } } as React.FormEvent<HTMLFormElement>);
              }
            }}
            form={formId}
            loading={isLoading}
            disabled={isLoading}
          />
        </div>
      </AdminPageHeaderBar>

      {/*  Tabs Section with White Background */}
      <div>
        <SquareTab value={activeTab} onValueChange={setActiveTab} className="w-full">
          <SquareTabList className="px-6 pt-4 bg-white">
            <SquareTabTrigger value="hopi">
              <FileText className="w-4 h-4 text-blue-500" />
              {t("tabs.hopi")}
            </SquareTabTrigger>
            <SquareTabTrigger value="medical-history">
              <Activity className="w-4 h-4 text-rose-500" />
              {t("tabs.medical.history")}
            </SquareTabTrigger>
            <SquareTabTrigger value="examination">
              <Stethoscope className="w-4 h-4 text-teal-500" />
              {t("tabs.examination")}
            </SquareTabTrigger>

            <SquareTabTrigger value="management">
              <ClipboardList className="w-4 h-4 text-emerald-500" />
              {t("tabs.management")}
            </SquareTabTrigger>
          </SquareTabList>

          <SquareTabContent value="hopi" className="mt-0">
            <div className="h-[calc(100vh-180px)] overflow-hidden">
              <form id={formId} onSubmit={onSubmit} className="h-full flex flex-col">
                {hopiContent}
              </form>
            </div>
          </SquareTabContent>

          <SquareTabContent value="medical-history" className="mt-0 border-t border-strong">
            <div className="flex h-[calc(100vh-180px)] w-full overflow-hidden">
              {/* Medical History Sidebar */}
              <aside className="med-history-sidebar shrink-0 border-r border-[var(--ps-border)] bg-white overflow-y-auto patient-sidebar">
                <div
                  className="px-3 py-2.5 border-b border-[var(--ps-divider-color)] uppercase tracking-widest text-[color:var(--color-gray-400)]"
                  style={{
                    fontSize: 'var(--ps-collapse-font-size)',
                    fontWeight: 'var(--ps-collapse-font-weight)',
                    letterSpacing: 'var(--ps-collapse-letter-spacing)'
                  }}
                >
                  Medical History
                </div>
                <div className="ps-menu bg-white">
                  <nav className="ps-menu__nav">
                    {medHistoryMenuItems.map((item) => {
                      const isActive = activeMedHistorySection === item.path;
                      return (
                        <button
                          key={item.path}
                          type="button"
                          onClick={() => setActiveMedHistorySection(item.path)}
                          className={`ps-menu-item w-full text-left ${isActive ? 'ps-menu-item--active' : ''}`}
                        >
                          <div
                            className="ps-menu-item__icon"
                            style={{
                              color: isActive ? '#ffffff' : item.iconColor
                            }}
                          >
                            <item.icon size={18} />
                          </div>
                          <span className="ps-menu-item__label">
                            {item.label}
                          </span>
                          {isActive && (
                            <svg className="ps-menu-item__chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="9 18 15 12 9 6"></polyline>
                            </svg>
                          )}
                        </button>
                      );
                    })}
                  </nav>
                </div>
              </aside>

              {/* Medical History Content Area */}

              <GynacMedicalHistorySaveContext.Provider value={{ savePastHistory: handleSavePastHistory, patientId, visitId: store.currentVisitId }}>
                <PatientVisitContext.Provider value={{ visitType: PatientVisitType.GYNAE }}>
                  <main className="flex-1 overflow-y-auto bg-white">
                    {activeMedHistorySection === "overview" && <OverviewView />}
                    {activeMedHistorySection === "past-history" && <PastHistoryView />}
                    {activeMedHistorySection === "surgical-history" && <SurgicalHistoryView />}
                    {activeMedHistorySection === "family-history" && <FamilyHistoryView />}
                    {activeMedHistorySection === "personal-history" && <PersonalHistoryView />}
                    {activeMedHistorySection === "current-medications" && <CurrentMedicationsView />}
                    {activeMedHistorySection === "drug-allergies" && <DrugAllergiesView />}
                  </main>
                </PatientVisitContext.Provider>
              </GynacMedicalHistorySaveContext.Provider>
            </div>
          </SquareTabContent>

          <SquareTabContent value="examination" className="mt-0">
            <div className="p-6 h-[calc(100vh-180px)] overflow-y-auto">
              <form id={formId} onSubmit={onSubmit} className="space-y-8">
                {examinationContent}
              </form>
            </div>
          </SquareTabContent>

          <SquareTabContent value="management" className="mt-0">
            <div className="p-6 h-[calc(100vh-180px)] overflow-y-auto">
              <form id={formId} onSubmit={onSubmit} className="space-y-8">
                {managementContent}
              </form>
            </div>
          </SquareTabContent>
        </SquareTab>
      </div>
    </>
  );
}

// ================= MAIN HEADER COMPONENT =================

interface HeaderProps {
  mode?: 'admin' | 'patient';
}

export const Header = observer(function Header({ mode = 'admin' }: HeaderProps = {}) {
  const store = useVisitListStore();
  const { t } = useTranslation(gynecologyNamespace);
  const navigate = useNavigate();
  const { patientId } = useParams();

  const isAdminMode = mode === 'admin';

  // Helper to get view data for breadcrumbs
  const visitNumber = store.viewData?.visitHeaderEntity?.visitId;
  const visitDate = store.viewData?.visitHeaderEntity?.visitDate
    ? dayjs(store.viewData.visitHeaderEntity.visitDate).format(facilityConfig.dateFormat)
    : null;

  // Handle Patient View Mode
  if (mode === 'patient' && store.showViewPage) {
    return (
      <AdminPageHeaderBar>
        <AdminTitleGroup>
          <AdminPageCrumb
            title={t("header.title")}
            variant="inactive"
            onClick={() => store.closeView()}
            icon={Calendar}
          />
          <AdminPageCrumbSeparator />
          <AdminPageCrumb
            title={t("actions.view")}
            variant="active"

          />



        </AdminTitleGroup>
      </AdminPageHeaderBar>
    );
  }

  return (
    <AdminHeaderContainer>
      <AdminPageTitle title={t("header.title")} icon={Calendar} />

      <div className="hidden sm:flex items-center gap-3">
        <SearchInput
          className="flex-1 min-w-80"
          placeholder={t("header.search.placeholder")}
          onTextChanged={(text: string) => store.changeSearchQuery(text)}
        />

        <FilterPopover />

        <Observer>
          {() =>
            store.selectedItems.size > 0 ? (
              <Button variant="outline" onClick={() => store.printSelectedVisits()}>
                <Printer className="h-4 w-4 mr-2" />
                Print Selected ({store.selectedItems.size})
              </Button>
            ) : null
          }
        </Observer>

        {isAdminMode && (
          <Observer>
            {() =>
              store.isWomanActive ? (
                <CreateButton
                  onClick={() => navigate(buildGynecologyRecordsAddRoute(patientId!))}
                  text={t("header.add.visit")}
                  disabled={store.selectedItems.size > 0}
                />
              ) : null
            }
          </Observer>
        )}
      </div>

      <div className="flex sm:hidden flex-col gap-3 w-full mt-3">
        <SearchInput
          className="w-full"
          placeholder={t("header.search.placeholder")}
          onTextChanged={(text: string) => store.changeSearchQuery(text)}
        />

        <div className="flex items-center gap-2 w-full">
          <FilterPopover includeSearch />
          {isAdminMode && (
            <Observer>
              {() =>
                store.isWomanActive ? (
                  <CreateButton
                    onClick={() => navigate(buildGynecologyRecordsAddRoute(patientId!))}
                    text="Add"
                    disabled={store.selectedItems.size > 0}
                  />
                ) : null
              }
            </Observer>
          )}
        </div>

        <Observer>
          {() =>
            store.selectedItems.size > 0 ? (
              <Button variant="outline" onClick={() => store.printSelectedVisits()}>
                <Printer className="h-4 w-4 mr-2" />
                Print Selected ({store.selectedItems.size})
              </Button>
            ) : null
          }
        </Observer>
      </div>
    </AdminHeaderContainer>
  );
});
