import { useEffect, useRef, useState } from "react";
import { Observer } from "mobx-react-lite";
import { useParams } from "react-router";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";

import { AncAddStore } from "./store";
import { AncAddContext, usegyaneStore } from "./context";
import type { VisitItem } from "../store";
import { useSessionStore } from "@/features/session/context";

import { GlobalNavigationBlocker } from "./globalNavigationblocker";
import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
import { AddEditHeader } from "../header";
import { RecordButton, type TranscribeResult } from "@/features/transcribe";

import { PrescriptionSection } from "../presciption/prescription-section";

import {
  HOPiFormView,
  PhysicalExaminationsView,
  InvestigationsView,
  FollowUpView,
  generateFormFillingPrompt,
  type GynacFormFieldValues
} from "./form";

interface AncEditPageProps {
  onBack: () => void;
  editData: VisitItem;
}

export default function AncEditPage({ onBack, editData }: AncEditPageProps) {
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

function PageInner({ onBack, editData }: AncEditPageProps) {
  const store = usegyaneStore();
  const { patientId } = useParams();
  const [showBackModal, setShowBackModal] = useState(false);

  useEffect(() => {
    if (editData) {
      store.loadEditData(editData);
    } else {
      store.resetForm();
    }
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

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    await store.submit(onBack);
  };

  // Voice-to-Form: Handle transcription result
  const handleTranscription = (result: TranscribeResult) => {
    const text = result.data._text?.trim();
    if (!text) return;

    try {
      // Try to extract JSON from the response
      let jsonStr = text;

      // Handle markdown code blocks
      const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
      if (jsonMatch) {
        jsonStr = jsonMatch[1].trim();
      }

      const data: GynacFormFieldValues = JSON.parse(jsonStr);

      // Apply parsed values to form fields
      if (data.visitNumber) store.visitNumber.set(data.visitNumber);
      if (data.visitTime) store.visitTime.set(data.visitTime);
      if (data.seenBy) store.seenBy.set(data.seenBy);
      if (data.complaints) {
        const current = store.complaints.value || "";
        store.complaints.set(current + (current ? "\n\n" : "") + data.complaints);
      }
      if (data.lmp) store.lmp.set(new Date(data.lmp));
      if (data.para) store.para.set(data.para);
      if (data.contraception) store.contraception.set(data.contraception);
      if (data.cervicalScreeningDone) store.cervicalScreeningDone.set(data.cervicalScreeningDone);
      if (data.cervicalScreeningType) store.cervicalScreeningType.set(data.cervicalScreeningType);
      if (data.cervicalScreeningLastDate) store.cervicalScreeningLastDate.set(new Date(data.cervicalScreeningLastDate));
      if (data.cervicalScreeningResult) store.cervicalScreeningResult.set(data.cervicalScreeningResult);
      if (data.menstrualPattern) store.menstrualPattern.set(data.menstrualPattern);
      if (data.menarcheAge) store.menarcheAge.set(data.menarcheAge);
      if (data.flow) store.flow.set(data.flow);
      if (data.cycleLength) store.cycleLength.set(data.cycleLength);
      if (data.bleedingDuration) store.bleedingDuration.set(data.bleedingDuration);
      if (data.painWithPeriods) store.painWithPeriods.set(data.painWithPeriods);
      if (data.durationOfPain) store.durationOfPain.set(data.durationOfPain);
      if (data.interMenstrualBleeding) store.interMenstrualBleeding.set(data.interMenstrualBleeding);
      if (data.micturition) store.micturition.set(data.micturition);
      if (data.micturitionComments) store.micturitionComments.set(data.micturitionComments);
      if (data.bowels) store.bowels.set(data.bowels);
      if (data.bowelsComments) store.bowelsComments.set(data.bowelsComments);

      console.log("✅ Form filled from voice:", data);
    } catch (e) {
      // If JSON parsing fails, treat as free-text complaint
      console.warn("Could not parse as JSON, adding as complaint:", e);
      const current = store.complaints.value || "";
      store.complaints.set(current + (current ? "\n\n" : "") + text);
    }
  };

  return (
    <AdminFixedMain>
      <Observer>
        {() => (
          <GlobalNavigationBlocker
            when={store.hasUnsavedChanges}
            onProceed={() => store.markAsSaved()}
            onCancel={() => { }}
          />
        )}
      </Observer>


      {/* ✅ Reused ConfirmationDialog (instead of custom unsaved modal) */}
      <ConfirmationDialog
        open={showBackModal}
        onOpenChange={(open) => {
          if (!open) setShowBackModal(false);
        }}
        title="Discard Changesss?"
        description="Unsaved changes will be lost. Do you want to continue?"
        confirmLabel="Discard Changes"
        cancelLabel="Cancel"
        variant="destructive"
        onConfirm={handleBackModalConfirm}
      />

      <Observer>
        {() => {
          if (store.initDataLoadState?.isLoading) return <AdminPageLoader />;
          if (store.initDataLoadState?.isError)
            return (
              <AdminPageError
                appError={store.initDataLoadState.error}
                onRetry={() => store.loadEditData(editData)}
              />
            );

          return (
            <AddEditHeader
              mode="edit"
              patientId={patientId || ""}
              onBackClick={handleBackClick}
              onSubmit={handleSubmit}
              formId="gynac-edit-form"
              submitButtonText={store.submitState.isLoading ? "Updating..." : "Update"}
              isLoading={store.submitState.isLoading}
              headerActions={
                <RecordButton
                  prompt={generateFormFillingPrompt()}
                  onResult={handleTranscription}
                />
              }
              hopiContent={
                <>
                  <HOPiFormView />
                </>
              }
              examinationContent={
                <>
                  <div><PhysicalExaminationsView /></div>
                </>
              }
              managementContent={
                <>
                  <InvestigationsView />
                  <PrescriptionSection store={store.prescriptionStore} />
                  <FollowUpView />
                </>
              }
            />
          );
        }}
      </Observer>
    </AdminFixedMain>
  );
}
