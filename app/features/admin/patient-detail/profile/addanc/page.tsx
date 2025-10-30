import { useEffect, useRef, useState } from "react";
import { Observer } from "mobx-react-lite";
import { Calendar, Mic } from "lucide-react";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import {
  AdminPageHeaderBar,
  AdminTitleGroup
} from "@/features/shared/components/admin-containers/admin-page-header-container";
import {
  AdminPageCrumb,
  AdminPageCrumbSeparator
} from "@/features/shared/components/admin-containers/admin-page-title";

import { SaveButton } from "@/features/shared/components/button/save-button";
import { Button } from "@/ui/components/button";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";

import {
  DetailPanelCard,
  DetailPanelContent,
  DetailPanelHeader,
  DetailPanelTitle
} from "@/features/shared/components/card/detail-panel-card";

import { TextField } from "@/ui/components/text-field";
import { TextAreaField } from "@/ui/components/textarea-field/textarea-field";
import { SelectField } from "@/ui/components/select-field";
import { DateField } from "@/ui/components/date-field";

import { AncAddStore } from "./store";
import { AncAddContext, useAncAddStore } from "./context";
import type { VisitItem } from "@/features/admin/patient-detail/profile/anc/store";
import { useSessionStore } from "@/features/session/context";

import { GlobalNavigationBlocker } from "./globalNavigationblocker";
import { UnsavedChangesModal } from "./unsavedchangesmodal";

interface AncAddPageProps {
  onBack: () => void; 
  editData?: VisitItem; 
}

export default function AncAddPage({ onBack, editData }: AncAddPageProps) {
  
  const storeRef = useRef<AncAddStore | null>(null);
  const sessionStore = useSessionStore();

  
  if (!storeRef.current) {
    storeRef.current = new AncAddStore(sessionStore);
  }

  
  return (
    <AncAddContext.Provider value={storeRef.current}>
      <PageInner onBack={onBack} editData={editData} />
    </AncAddContext.Provider>
  );
}

function PageInner({ onBack, editData }: AncAddPageProps) {
  const store = useAncAddStore();
  const [showBackModal, setShowBackModal] = useState(false);

  // Load editing data or reset form on mount or when editData changes
  useEffect(() => {
    if (editData) store.loadEditData(editData);
    else store.resetForm();
  }, [editData, store]);

  
  const handleBackClick = () => {
    if (store.hasUnsavedChanges) {
      setShowBackModal(true);
    } else {
      onBack();
    }
  };

  
  const handleBackModalConfirm = () => {
    setShowBackModal(false);
    store.markAsSaved();
    onBack();
  };

  
  const handleBackModalCancel = () => {
    setShowBackModal(false);
  };

  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await store.submit(onBack);
  };

  return (
    <AdminFixedMain>
      <Observer>
        {() => (
          // Block global navigation if there are unsaved changes
          <GlobalNavigationBlocker
            when={store.hasUnsavedChanges}
            onProceed={() => store.markAsSaved()}
            onCancel={() => {}}
          />
        )}
      </Observer>

      {/* Show modal to warn about unsaved changes on back */}
      <UnsavedChangesModal
        open={showBackModal}
        onConfirm={handleBackModalConfirm}
        onCancel={handleBackModalCancel}
      />

      {/* Page header with breadcrumb navigation and action buttons */}
      <AdminPageHeaderBar>
        <AdminTitleGroup>
          <AdminPageCrumb
            title="ANC Visits"
            variant="inactive"
            onClick={handleBackClick}
            icon={Calendar}
          />
          <AdminPageCrumbSeparator />
          <AdminPageCrumb
            title={editData ? "Edit ANC Visit" : "Add ANC Visit"}
            variant="active"
            icon={Calendar}
          />
        </AdminTitleGroup>

        <div className="flex gap-2">
          {/* Microphone button, currently no action assigned */}
          <Button
            type="button"
            variant="destructive"
            size="icon"
            className="h-9 w-9 rounded-full"
          >
            <Mic className="h-5 w-5" />
          </Button>
          <Observer>
            {() => (
              // Save or Update button with loading state indication
              <SaveButton
                text={
                  store.submitState.isLoading
                    ? editData
                      ? "Updating..."
                      : "Saving..."
                    : editData
                    ? "Update"
                    : "Save"
                }
                type="submit"
                form="anc-form"
                loading={store.submitState.isLoading}
                disabled={store.submitState.isLoading}
              />
            )}
          </Observer>
        </div>
      </AdminPageHeaderBar>

      <div>
        <Observer>
          {() => {
            // Show loader while initializing data
            if (store.initDataLoadState?.isLoading) return <AdminPageLoader />;
            // Show error state if initial data load failed with retry option
            if (store.initDataLoadState?.isError)
              return (
                <AdminPageError
                  appError={store.initDataLoadState.error}
                  onRetry={() => store.resetForm()}
                />
              );

            // Main form view with different sections for ANC visit details
            return (
              <div className="p-6 pb-32 max-h-[calc(100vh-200px)] overflow-y-auto space-y-6">
                <form id="anc-form" onSubmit={handleSubmit}>
                  <VisitDetailsView />
                  <VitalsView />
                  <ClinicalFindingsView />
                  <InvestigationsView />
                  <FollowUpView />
                </form>
              </div>
            );
          }}
        </Observer>
      </div>
    </AdminFixedMain>
  );
}

// Section: Visit Details form fields
export function VisitDetailsView() {
  const store = useAncAddStore();

  // Options for visit type dropdown
  const visitTypeOptions = [
    "1st Visit",
    "2nd Visit",
    "3rd Visit",
    "Follow-up",
    "Emergency"
  ];

  return (
    <DetailPanelCard>
      <DetailPanelHeader>
        <DetailPanelTitle>Visit Details</DetailPanelTitle>
      </DetailPanelHeader>
      <DetailPanelContent className="p-4">
        <div className="grid grid-cols-12 gap-6">
          {/* Visit Type select field */}
          <SelectField
            id="input-visit-type"
            label="Visit Type"
            required
            className="col-span-12 md:col-span-4"
            field={store.visitType}
            placeholder="Select Visit Type"
            options={visitTypeOptions}
          />

          {/* Visit date picker */}
          <DateField
            id="input-visit-date"
            label="Visit Date"
            required
            className="col-span-12 md:col-span-4"
            field={store.visitDate}
          />

          {/* Provider name input */}
          <TextField
            id="input-seen-by"
            placeholder="Enter provider name"
            className="col-span-12 md:col-span-4"
            required
            label="Seen By"
            field={store.seenBy}
          />
        </div>
      </DetailPanelContent>
    </DetailPanelCard>
  );
}

// Section: Vitals form fields
export function VitalsView() {
  const store = useAncAddStore();

  return (
    <DetailPanelCard>
      <DetailPanelHeader>
        <DetailPanelTitle>Vitals</DetailPanelTitle>
      </DetailPanelHeader>
      <DetailPanelContent className="p-4">
        <div className="space-y-6">
          <div className="grid grid-cols-12 gap-6">
            {/* Weight input */}
            <TextField
              className="col-span-12 md:col-span-3"
              required
              label="Weight"
              field={store.weight}
            />
            {/* Blood pressure systolic input */}
            <TextField
              className="col-span-12 md:col-span-3"
              required
              label="BP Systolic"
              field={store.bpSystolic}
            />
            {/* Blood pressure diastolic input */}
            <TextField
              className="col-span-12 md:col-span-3"
              required
              label="BP Diastolic"
              field={store.bpDiastolic}
            />
            {/* Pulse input */}
            <TextField
              className="col-span-12 md:col-span-3"
              required
              label="Pulse"
              field={store.pulse}
            />
          </div>

          <div className="grid grid-cols-12 gap-6">
            {/* Gestational age in weeks */}
            <TextField
              className="col-span-12 md:col-span-4"
              required
              label="Gest Age Weeks"
              field={store.gestAgeWeeks}
            />
            {/* Gestational age in days */}
            <TextField
              className="col-span-12 md:col-span-4"
              required
              label="Gest Age Days"
              field={store.gestAgeDays}
            />
            {/* Symphysis-fundal height input */}
            <TextField
              className="col-span-12 md:col-span-4"
              required
              label="SFH"
              field={store.sfh}
            />
          </div>
        </div>
      </DetailPanelContent>
    </DetailPanelCard>
  );
}

// Section: Clinical findings and management inputs
export function ClinicalFindingsView() {
  const store = useAncAddStore();

  return (
    <DetailPanelCard>
      <DetailPanelHeader>
        <DetailPanelTitle>Clinical Findings & Management</DetailPanelTitle>
      </DetailPanelHeader>
      <DetailPanelContent className="p-4">
        <div className="grid grid-cols-12 gap-6">
          {/* Presentation input */}
          <TextField
            className="col-span-12 md:col-span-6"
            required
            label="Presentation"
            field={store.presentation}
          />
          {/* Fetal heart input */}
          <TextField
            className="col-span-12 md:col-span-6"
            required
            label="Fetal Heart"
            field={store.fetalHeart}
          />
          {/* Complaints textarea */}
          <TextAreaField
            className="col-span-12 md:col-span-6"
            required
            label="Complaints"
            field={store.complaints}
          />
          {/* Risks textarea */}
          <TextAreaField
            className="col-span-12 md:col-span-6"
            required
            label="Risks"
            field={store.risks}
          />
          {/* Plan of management textarea */}
          <TextAreaField
            className="col-span-12 md:col-span-6"
            required
            label="Plan Of Management"
            field={store.planOfManagement}
          />
          {/* Doctor notes textarea */}
          <TextAreaField
            className="col-span-12 md:col-span-6"
            required
            label="Doctor Notes"
            field={store.doctorNotes}
          />
        </div>
      </DetailPanelContent>
    </DetailPanelCard>
  );
}

// Section: Investigations and prescriptions input fields
export function InvestigationsView() {
  const store = useAncAddStore();

  return (
    <DetailPanelCard>
      <DetailPanelHeader>
        <DetailPanelTitle>Investigations & Prescriptions</DetailPanelTitle>
      </DetailPanelHeader>
      <DetailPanelContent className="p-4">
        <div className="grid grid-cols-12 gap-6">
          {/* Tests textarea */}
          <TextAreaField
            className="col-span-12 md:col-span-4"
            required
            label="Tests"
            field={store.tests}
          />
          {/* Scans textarea */}
          <TextAreaField
            className="col-span-12 md:col-span-4"
            required
            label="Scans"
            field={store.scans}
          />
          {/* Prescriptions textarea */}
          <TextAreaField
            className="col-span-12 md:col-span-4"
            required
            label="Prescriptions"
            field={store.prescriptions}
          />
        </div>
      </DetailPanelContent>
    </DetailPanelCard>
  );
}

// Section: Follow-up details and billing inputs
export function FollowUpView() {
  const store = useAncAddStore();

  return (
    <DetailPanelCard>
      <DetailPanelHeader>
        <DetailPanelTitle>Follow-up & Billing</DetailPanelTitle>
      </DetailPanelHeader>
      <DetailPanelContent className="p-4">
        <div className="grid grid-cols-12 gap-6">
          {/* Next visit date picker */}
          <DateField
            className="col-span-12 md:col-span-6"
            required
            label="Next Visit Date"
            field={store.nextVisitDate}
          />
          {/* Amount to collect input */}
          <TextField
            className="col-span-12 md:col-span-6"
            required
            label="Amount To Collect"
            field={store.amountToCollect}
            type="number"
          />
        </div>
      </DetailPanelContent>
    </DetailPanelCard>
  );
}
