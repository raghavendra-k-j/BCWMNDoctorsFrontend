//#region Imports
import dayjs from "dayjs";
import { Activity, Calendar, ClipboardList, Clock, FileText, Hash, Printer, Stethoscope } from "lucide-react";
import { observer, Observer } from "mobx-react-lite";
import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router";

import { formatDate } from "@/core/utils/date-fmt";
import { PatientViewHeader } from "@/features/patient/gynaecology-records/view-header";
import { AdminHeaderContainer, AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator, AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { buildGynecologyRecordsAddRoute, buildGynecologyRecordsRoute } from "@/features/shared/routes/admin-routes";
import { gynecologyNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { SearchInput } from "@/ui/components/search-input";
import { SquareTab, SquareTabContent, SquareTabList, SquareTabTrigger } from "@/ui/components/tabs/square-tab-withoutgap";

import "../details/styles.css";

import { VisitSaveButton } from "../components/save-button";
import { useVisitApptStore } from "../components/visit-appt/store";
import { MedicalHistoryView } from "../medical-history/view";
import { useVisitListStore } from "./context";
import { GynacFilter } from "./filters/filter";
import { usegyaneStore } from "./gynaecological-visit-form/context";
//#endregion

//#region Button Components
// Small reusable button components for list actions

function PrintSelectedButton() {
  const store = useVisitListStore();
  return (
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
  );
}

function CreateVisitButton() {
  const store = useVisitListStore();
  const { t } = useTranslation(gynecologyNamespace);
  const navigate = useNavigate();
  const { patientId } = useParams();

  return (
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
  );
}
//#endregion

//#region Add/Edit Page Components
// Components used in add/edit visit page

// Displays visit details (visit number, date, and time) as badges
function VisitDetailsDisplay() {
  const store = usegyaneStore();
  return (
    <div className="hidden sm:flex items-center gap-3 text-sm text-gray-600 font-medium">
      <Observer>
        {() => store.formStore.visitNumber.value ? (
          <div className="flex items-center gap-1 bg-slate-100 px-2 py-1 rounded-md">
            <Hash className="w-3.5 h-3.5 text-slate-500" />
            <span>{store.formStore.visitNumber.value}</span>
          </div>
        ) : null}
      </Observer>

      <Observer>
        {() => store.formStore.visitDate.value ? (
          <div className="flex items-center gap-1 bg-blue-50 px-2 py-1 rounded-md text-blue-700 border border-blue-100">
            <Calendar className="w-3.5 h-3.5" />
            <span>{formatDate(store.formStore.visitDate.value)}</span>
          </div>
        ) : null}
      </Observer>
      <Observer>
        {() => store.formStore.visitTime.value ? (
          <div className="flex items-center gap-1 bg-orange-50 px-2 py-1 rounded-md text-orange-700 border border-orange-100">
            <Clock className="w-3.5 h-3.5" />
            <span>{dayjs(store.formStore.visitTime.value, 'HH:mm').format('h:mm A')}</span>
          </div>
        ) : null}
      </Observer>
    </div>
  );
}

// Breadcrumb navigation for add/edit/view pages
function AddEditBreadcrumbs({
  mode,
  patientId,
  to,
  onBackClick
}: {
  mode: "add" | "edit" | "view";
  patientId: string;
  to?: string;
  onBackClick?: () => void;
}) {
  const { t } = useTranslation(gynecologyNamespace);
  return (
    <AdminTitleGroup>
      <AdminPageCrumb
        title={t("header.title")}
        variant="inactive"
        to={to || buildGynecologyRecordsRoute(patientId)}
        onClick={onBackClick}
        icon={Calendar}
      />
      <AdminPageCrumbSeparator />
      <AdminPageCrumb
        title={mode === "add" ? t("header.add.visit") : mode === "edit" ? t("actions.update") : t("actions.view")}
        variant="active"
        icon={Calendar}
      />
      <AdminPageCrumbSeparator />
      <VisitDetailsDisplay />
      <div className="w-2"></div>
    </AdminTitleGroup>
  );
}

// Tab navigation for add/edit pages (HOPI, Medical History, Examination, Management)
function AddEditTabs({
  activeTab,
  setActiveTab,
  formId,
  onSubmit,
  hopiContent,
  examinationContent,
  managementContent
}: {
  activeTab: string;
  setActiveTab: (val: string) => void;
  formId: string;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  hopiContent: ReactNode;
  examinationContent?: ReactNode;
  managementContent?: ReactNode;
}) {
  const { t } = useTranslation(gynecologyNamespace);
  const store = usegyaneStore();

  return (
    <div>
      <SquareTab value={activeTab} onValueChange={setActiveTab} className="w-full">
        <SquareTabList className="px-6 bg-white">

          <SquareTabTrigger value="hopi">
            <FileText className="w-4 h-4 text-blue-500" />
            {t("tabs.hopi")}
          </SquareTabTrigger>

          <SquareTabTrigger value="medical-history">
            <Activity className="w-4 h-4 text-rose-500" />
            {t("tabs.medical.history")}
          </SquareTabTrigger>

          <Observer>
            {() => {
              const isOnline = store.consultationMode.value === "Online";
              return !isOnline ? (
                <SquareTabTrigger value="examination">
                  <Stethoscope className="w-4 h-4 text-teal-500" />
                  {t("tabs.examination")}
                </SquareTabTrigger>
              ) : null;
            }}
          </Observer>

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
          <form id={formId} onSubmit={onSubmit} className="h-[calc(100vh-180px)] overflow-hidden flex flex-col">
            <MedicalHistoryView dataStore={store.medicalHistoryStore} />
          </form>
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
  );
}

// Props interface for AddEditHeader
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
  examinationContent?: ReactNode;
  diagnosisContent?: ReactNode;
  managementContent?: ReactNode;
}

// Main header component for add/edit visit pages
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
  examinationContent,
  managementContent
}: AddEditHeaderProps) {
  const { t } = useTranslation(gynecologyNamespace);
  const [activeTab, setActiveTab] = useState("hopi");
  const visitApptStore = useVisitApptStore();

  return (
    <>
      <AdminPageHeaderBar>
        <AddEditBreadcrumbs
          mode={mode}
          patientId={patientId}
          to={to}
          onBackClick={onBackClick}
        />

        {/* Action Buttons: Voice Input + Save */}
        <div className="flex gap-2">
          {headerActions}

          {/* <SaveButton
            text={submitButtonText || (mode === "add" ? t("actions.save") : t("actions.update"))}
            type="submit"
            form={formId}
            loading={isLoading}
            disabled={isLoading}
          /> */}

            <Observer>
                {() => {
                    // If the visit appt store has appoinment details
                    // but visit info is null, it means user choosed to link the appoinment
                    // but has not yet linked(persisted in database)
                    // We should show Save and Complete Consultation button
                    if(visitApptStore.optApptDetails && visitApptStore.apptDetails.visitInfo == null) {
                        return (<VisitSaveButton
                            primaryActionLabel={"Save and Complete Consultation"}
                            onPrimaryAction={() => {}}
                            options={[{
                                label: "End Meeting",
                                onClick: () => {},
                            }]}
                        />);
                    }
                    // Otherwise, show regular save button without options
                    return (<VisitSaveButton
                        primaryActionLabel={submitButtonText || (mode === "add" ? t("actions.save") : t("actions.update"))}
                        onPrimaryAction={() => {}}
                        options={[]}
                    />);
                }}
            </Observer>


        </div>
      </AdminPageHeaderBar>

      <AddEditTabs
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        formId={formId}
        onSubmit={onSubmit}
        hopiContent={hopiContent}
        examinationContent={examinationContent}
        managementContent={managementContent}
      />
    </>
  );
}
//#endregion

//#region List Header Component
// Main header component for the visit list page (supports admin/patient modes)

export const Header = observer(function Header({ mode = 'admin' }: { mode?: 'admin' | 'patient' } = {}) {
  const store = useVisitListStore();
  const { t } = useTranslation(gynecologyNamespace);

  const isAdminMode = mode === 'admin';

  if (mode === 'patient' && store.showViewPage) {
    return <PatientViewHeader store={store} />;
  }

  return (
    <AdminHeaderContainer>
      <AdminPageTitle title={t("header.title")} icon={Calendar} />

      {/* Desktop Layout */}
      <div className="hidden sm:flex items-center gap-3">
        <SearchInput
          className="flex-1 min-w-80"
          placeholder={t("header.search.placeholder")}
          onTextChanged={(text: string) => store.changeSearchQuery(text)}
        />
        <GynacFilter />
        <PrintSelectedButton />
        {isAdminMode && <CreateVisitButton />}
      </div>

      {/* Mobile Layout */}
      <div className="flex sm:hidden flex-col gap-3 w-full mt-3">
        <SearchInput
          className="w-full"
          placeholder={t("header.search.placeholder")}
          onTextChanged={(text: string) => store.changeSearchQuery(text)}
        />
        <div className="flex items-center gap-2 w-full">
          <GynacFilter />
          {isAdminMode && <CreateVisitButton />}
        </div>
        <PrintSelectedButton />
      </div>
    </AdminHeaderContainer>
  );
})
//#endregion
