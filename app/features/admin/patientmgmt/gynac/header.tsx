//#region Imports
import { PatientViewHeader } from "@/features/patient/gynaecology-records/view-header";
import { AdminHeaderContainer, AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { PageCrumb, PageCrumbSeparator, PageTitle } from "@/features/common/app-layout";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { useRecordingAwareTabSwitch, type RecordingNavigationController } from "@/features/shared/components/recording-navigation";
import { buildGynecologyRecordsAddRoute, buildGynecologyRecordsRoute } from "@/features/shared/routes/admin-routes";
import { baseNamespace, gynecologyNamespace, medHistoryNamespace } from "@/i18n/namespaces";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/ui/components/alert-dialog/alert-dialog";
import { Button } from "@/ui/components/button";
import { SearchInput } from "@/ui/components/search-input";
import { SquareTab, SquareTabContent, SquareTabList, SquareTabTrigger } from "@/ui/components/tabs/square-tab-withoutgap";
import dayjs from "dayjs";
import { Activity, AlertCircle, Calendar, ClipboardList, FileText, Hash, Printer, Stethoscope } from "lucide-react";
import { observer, Observer } from "mobx-react-lite";
import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router";

import { cn } from "@/ui/utils/cn";
import "../details/styles.css";

import { useSessionStore } from "@/features/session/context";
import { SaveButton } from "@/features/shared/components/button/save-button";
import { canCreateGynaeVisit, canPrintGynaeVisit } from "@/features/shared/permissions/patient-permissions";
import { NoDataAnswer } from "../medical-history/shared-tab/store";
import { UnresolvedVoiceBlockerDialog } from "../medical-history/guards/unresolved-voice-blocker-dialog";
import type { MedicalHistoryEditable } from "../medical-history/medical-history-editable";
import { MedicalHistoryView } from "../medical-history/view";
import { useVisitListStore } from "./context";
import { GynacFilter } from "./filters/filter";
import { usegyaneStore } from "./gynaecological-visit-form/context";
//#endregion

//#region Button Components
// Small reusable button components for list actions

function PrintSelectedButton() {
  const store = useVisitListStore();
  const sessionStore = useSessionStore();
  const canPrint = sessionStore.currentUser.isPatient || (sessionStore.currentUser.isStaff && canPrintGynaeVisit(sessionStore.adminUser.sessionRole));

  return (
    <Observer>
      {() =>
        store.selectedItems.size > 0 && canPrint ? (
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
  const sessionStore = useSessionStore();
  const canCreate = canCreateGynaeVisit(sessionStore.adminUser.sessionRole);

  return (
    <Observer>
      {() =>
        store.isWomanActive && canCreate ? (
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
    <div className="flex flex-wrap items-center gap-1.5  text-xs sm:text-sm text-gray-600 font-medium">
      <Observer>
        {() => store.formStore.visitNumber.value ? (
          <div className="flex items-center gap-1 bg-slate-100 px-2 py-0.5 rounded-md whitespace-nowrap">
            <Hash className="w-3 h-3 text-slate-500" />
            <span>{store.formStore.visitNumber.value}</span>
          </div>
        ) : null}
      </Observer>

      <Observer>
        {() => store.formStore.visitDate.value ? (
          <div className="flex items-center gap-1 px-2 py-0.5 rounded-md whitespace-nowrap">
            <span className="text-blue-700">
              {dayjs(store.formStore.visitDate.value).format('DD/MM/YYYY')}
            </span>
            <span className="text-orange-700">
              {dayjs(store.formStore.visitTime.value, 'HH:mm').format('h:mm A')}
            </span>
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
  onBackClick,
  isReadOnly
}: {
  mode: "add" | "edit" | "view";
  patientId: string;
  to?: string;
  onBackClick?: () => void;
  isReadOnly?: boolean;
}) {
  const { t } = useTranslation(gynecologyNamespace);
  return (
    <AdminTitleGroup className="flex-wrap gap-y-2">
      <div className="flex flex-wrap items-center gap-1">
        <PageCrumb
          title={t("header.title")}
          variant="inactive"
          to={to || buildGynecologyRecordsRoute(patientId)}
          onClick={onBackClick}
          icon={Calendar}
        />
        <PageCrumbSeparator />
        <PageCrumb
          title={isReadOnly ? t("actions.view") : (mode === "add" ? t("header.add.visit") : mode === "edit" ? t("actions.update") : t("actions.view"))}
          variant="active"
          icon={Calendar}
        />
      </div>
      <div className="flex-shrink-0">
        <VisitDetailsDisplay />
      </div>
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
  managementContent,
  error,
  recordingController,
  isReadOnly
}: {
  activeTab: string;
  setActiveTab: (val: string) => void;
  formId: string;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  hopiContent: ReactNode;
  examinationContent?: ReactNode;
  managementContent?: ReactNode;
  error?: ReactNode;
  recordingController: RecordingNavigationController;
  isReadOnly?: boolean;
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
            <form id={formId} onSubmit={onSubmit} className={cn("h-full flex flex-col", isReadOnly && "opacity-90")}>
              <fieldset disabled={isReadOnly} className="contents">
                {hopiContent}
              </fieldset>
            </form>
          </div>
        </SquareTabContent>

        <SquareTabContent value="medical-history" className="mt-0">
          <form id={formId} onSubmit={onSubmit} className={cn("h-[calc(100vh-180px)] overflow-hidden flex flex-col", isReadOnly && "opacity-90")}>
            <fieldset disabled={isReadOnly} className="contents">
              <MedicalHistoryView
                dataStore={store.medicalHistoryStore}
              />
            </fieldset>
          </form>
        </SquareTabContent>

        <SquareTabContent value="examination" className="mt-0">
          <div className="p-6 h-[calc(100vh-180px)] overflow-y-auto">
            <form id={formId} onSubmit={onSubmit} className={cn("space-y-8", isReadOnly && "opacity-90")}>
              <fieldset disabled={isReadOnly} className="contents">
                {examinationContent}
              </fieldset>
            </form>
          </div>
        </SquareTabContent>

        <SquareTabContent value="management" className="mt-0">
          <div className="h-[calc(100vh-180px)] overflow-y-auto">
            {error ? (
              <div className="h-full flex items-center justify-center">
                <div className="max-w-md w-full p-6">
                  {error}
                </div>
              </div>
            ) : (
              <div className={cn("p-6", isReadOnly && "opacity-90")}>
                <form id={formId} onSubmit={onSubmit} className="space-y-8">
                  {managementContent}
                </form>
              </div>
            )}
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
  error?: ReactNode;
  recordingController: RecordingNavigationController;
  isReadOnly?: boolean;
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
  managementContent,
  error,
  recordingController,
  isReadOnly
}: AddEditHeaderProps) {
  const { t } = useTranslation([gynecologyNamespace, baseNamespace, medHistoryNamespace]);
  const [pendingEmptySelectionTab, setPendingEmptySelectionTab] = useState<string | null>(null);
  const [unresolvedVoiceItems, setUnresolvedVoiceItems] = useState<MedicalHistoryEditable[]>([]);
  const [activeTab, setActiveTab] = useState("hopi");
  const store = usegyaneStore();
  const handleTabCommit = async (nextTab: string) => {
    const isLeavingMedicalHistory = activeTab === "medical-history" && nextTab !== "medical-history";
    const activeSharedStore = isLeavingMedicalHistory
      ? store.medicalHistoryStore.getActiveSharedStore()
      : null;

    if (activeSharedStore?.hasBlockingUnresolvedVoice) {
      setUnresolvedVoiceItems(activeSharedStore.unresolvedVoiceItems);
      return;
    }

    if (activeSharedStore?.requiresSelectionBeforeLeave) {
      setPendingEmptySelectionTab(nextTab);
      return;
    }

    setActiveTab(nextTab);
  };
  const recordingTabGuard = useRecordingAwareTabSwitch({
    currentValue: activeTab,
    onCommit: handleTabCommit,
    recordingController,
  });
  const getTabLabel = (tab: string) => {
    switch (tab) {
      case "hopi":
        return t("tabs.hopi");
      case "medical-history":
        return t("tabs.medical.history");
      case "examination":
        return t("tabs.examination");
      case "management":
        return t("tabs.management");
      default:
        return tab;
    }
  };

  const handleTabChange = (newTab: string) => {
    recordingTabGuard.requestTabChange(newTab, getTabLabel(newTab));
  };


  return (
    <>
      <AdminPageHeaderBar>
        <AddEditBreadcrumbs
          mode={mode}
          patientId={patientId}
          to={to}
          onBackClick={onBackClick}
          isReadOnly={isReadOnly}
        />

        {/* Action Buttons: Voice Input + Save */}
        <div className="flex gap-2">
          {!error && !isReadOnly && mode !== "view" && headerActions}

          {!isReadOnly && mode !== "view" && (
            <SaveButton
              text={submitButtonText || (mode === "add" ? t("actions.save") : t("actions.update"))}
              type="submit"
              form={formId}
              loading={isLoading}
              disabled={isLoading || !!error}
            />
          )}

        </div>
      </AdminPageHeaderBar>

      <AddEditTabs
        activeTab={activeTab}
        setActiveTab={handleTabChange}
        formId={formId}
        onSubmit={onSubmit}
        hopiContent={hopiContent}
        examinationContent={examinationContent}
        managementContent={managementContent}
        error={error}
        recordingController={recordingController}
        isReadOnly={isReadOnly || mode === "view"}
      />

      {recordingTabGuard.dialog}
      <UnresolvedVoiceBlockerDialog
          items={unresolvedVoiceItems}
          onClose={() => setUnresolvedVoiceItems([])}
      />

      <AlertDialog
          open={pendingEmptySelectionTab !== null}
          onOpenChange={(open) => !open && setPendingEmptySelectionTab(null)}
      >
          <AlertDialogContent
              className="max-w-sm overflow-hidden p-0 gap-0 flex flex-col max-h-[85dvh]"
              style={{ borderRadius: "var(--dialog-border-radius)" }}
          >
              <div className="flex-1 min-h-0 overflow-y-auto">
                  <div className="px-5 pt-6 pb-5">
                      <AlertDialogHeader className="items-center gap-2 text-center space-y-0">
                          <AlertDialogMedia
                              className="relative"
                              style={{
                                  width: "var(--dialog-status-icon-size)",
                                  height: "var(--dialog-status-icon-size)",
                                  borderRadius: "var(--dialog-status-icon-radius)",
                                  backgroundColor: "var(--color-warning-100)",
                              }}
                          >
                              <AlertCircle
                                  className="relative"
                                  style={{
                                      color: "var(--color-warning-600)",
                                      width: "var(--dialog-status-icon-inner-size)",
                                      height: "var(--dialog-status-icon-inner-size)",
                                  }}
                              />
                          </AlertDialogMedia>

                          <AlertDialogTitle
                              style={{
                                  fontSize: "var(--dialog-title-font-size)",
                                  fontWeight: "var(--dialog-title-font-weight)",
                                  lineHeight: "var(--dialog-title-line-height)",
                              }}
                          >
                              {t("categoryYesNoItemsDialog.title", { ns: medHistoryNamespace })}
                          </AlertDialogTitle>

                          <AlertDialogDescription
                              className="text-secondary"
                              style={{
                                  fontSize: "var(--dialog-body-font-size)",
                                  lineHeight: "var(--dialog-body-line-height)",
                              }}
                          >
                              {t("categoryYesNoItemsDialog.description", { ns: medHistoryNamespace })}
                          </AlertDialogDescription>
                      </AlertDialogHeader>
                  </div>
              </div>

              <AlertDialogFooter
                  className="flex-row justify-end gap-2 px-5 py-3.5 border-t border-neutral-100 sm:space-x-0 shrink-0"
                  style={{ backgroundColor: "var(--dialog-footer-bg)" }}
              >
                  <Button
                      variant="outline"
                      onClick={() => setPendingEmptySelectionTab(null)}
                  >
                      {t("categoryYesNoItemsDialog.primaryAction", { ns: medHistoryNamespace })}
                  </Button>
                  <Button
                      variant="destructive"
                      onClick={() => {
                          const activeSharedStore = store.medicalHistoryStore.getActiveSharedStore();
                          if (activeSharedStore) {
                              activeSharedStore.setNoDataAnswer(NoDataAnswer.NO);
                          }
                          if (pendingEmptySelectionTab) {
                              setActiveTab(pendingEmptySelectionTab);
                          }
                          setPendingEmptySelectionTab(null);
                      }}
                  >
                      {t("categoryYesNoItemsDialog.secondaryAction", { ns: medHistoryNamespace })}
                  </Button>
              </AlertDialogFooter>
          </AlertDialogContent>
      </AlertDialog>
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
    <AdminHeaderContainer className="flex-wrap gap-y-2 py-3">
      <div className="flex items-center gap-3">
        <PageTitle title={t("header.title")} icon={Calendar} />
        <span className="text-tiny ">
          {t("v.stands.for.visit")}
        </span>
      </div>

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

      {/* Mobile Layout â€” w-full wraps to new line */}
      <div className="flex sm:hidden items-center gap-2 w-full">
        <SearchInput
          className="flex-1"
          placeholder={t("header.search.placeholder")}
          onTextChanged={(text: string) => store.changeSearchQuery(text)}
        />
        <GynacFilter />
        <PrintSelectedButton />
        {isAdminMode && <CreateVisitButton />}
      </div>
    </AdminHeaderContainer >
  );
})
//#endregion

