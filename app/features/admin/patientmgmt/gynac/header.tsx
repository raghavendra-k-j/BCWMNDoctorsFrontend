import { useState, useEffect } from "react";
import type { ReactNode } from "react";
import { FilterConsultationMode, FilterSeenBy } from "@/domain/common/models/gyanerecord";
import { Observer } from "mobx-react-lite";
import { useVisitListStore } from "./context";
import { AdminHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { SearchInput } from "@/ui/components/search-input";
import { Button } from "@/ui/components/button";
import { Input } from "@/ui/components/input";
import { Calendar, Filter, Printer, FileText, Activity, Stethoscope, ClipboardCheck, ClipboardList } from "lucide-react";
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
} from "@/ui/components/tabs";
import { useTranslation } from "react-i18next";
import { gynecologyNamespace } from "@/i18n/namespaces";

// ================= REUSABLE COMPONENTS =================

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
  mode: "add" | "edit";
  patientId: string;
  onBackClick?: () => void;  // Make it optional now
  to?: string;                // Add the 'to' prop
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
            title={mode === "add" ? t("header.add.visit") : t("actions.update")}
            variant="active"
            icon={Calendar}
          />
        </AdminTitleGroup>

        {/* Action Buttons: Voice Input + Save */}
        <div className="flex gap-2">
          {/* Voice Input Button */}
          {headerActions}

          <SaveButton
            text={submitButtonText || (mode === "add" ? t("actions.save") : t("actions.update"))}
            type="submit"
            form={formId}
            loading={isLoading}
            disabled={isLoading}
          />
        </div>
      </AdminPageHeaderBar>

      {/*  Tabs Section with White Background */}
      <div>
        <SquareTab defaultValue="hopi" className="w-full">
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
            <SquareTabTrigger value="diagnosis">
              <ClipboardCheck className="w-4 h-4 text-amber-500" />
              {t("tabs.diagnosis")}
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

          <SquareTabContent value="medical-history" className="mt-0">
            <div className="p-6 h-[calc(100vh-180px)] overflow-y-auto">
              <form id={formId} onSubmit={onSubmit} className="space-y-8">
                {medicalHistoryContent || <div className="text-gray-500">Medical History content coming soon...</div>}
              </form>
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

export function Header() {
  const store = useVisitListStore();
  const { t } = useTranslation(gynecologyNamespace);
  const navigate = useNavigate();
  const { patientId } = useParams();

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
      </div>

      <div className="flex sm:hidden flex-col gap-3 w-full mt-3">
        <SearchInput
          className="w-full"
          placeholder={t("header.search.placeholder")}
          onTextChanged={(text: string) => store.changeSearchQuery(text)}
        />

        <div className="flex items-center gap-2 w-full">
          <FilterPopover includeSearch />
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
}
