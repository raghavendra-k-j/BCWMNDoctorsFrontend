import { useEffect, useRef, useState } from "react";
import { Observer } from "mobx-react-lite";
import { useNavigate, useParams } from "react-router";
import { buildGynecologyRecordsRoute } from "@/features/shared/routes/admin-routes";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { GynacAddStore } from "./store";
import { GynacAddContext, usegyaneStore } from "./context";
import type { VisitItem } from "../store";
import { useSessionStore } from "@/features/session/context";
import { GlobalNavigationBlocker } from "./globalNavigationblocker";
import { AddEditHeader } from "../header";
import { RecordButton, type TranscribeResult } from "@/features/transcribe";
import {
  HOPiFormView,
  generateFormFillingPrompt,
  type GynacFormFieldValues,
  useGynacTranscription
} from "./form";
import { ManagementPage } from "./management/page";
import { ExaminationPage } from "./examniation/page";
import dayjs from "dayjs";

interface AncEditPageProps {
  onBack: () => void;
  editData: VisitItem;
}

export default function AncEditPage({ onBack, editData }: AncEditPageProps) {
  const storeRef = useRef<GynacAddStore | null>(null);
  const sessionStore = useSessionStore();

  if (!storeRef.current) {
    storeRef.current = new GynacAddStore(sessionStore);
  }

  return (
    <GynacAddContext.Provider value={storeRef.current}>
      <PageInner onBack={onBack} editData={editData} />
    </GynacAddContext.Provider>
  );
}

function PageInner({ onBack, editData }: AncEditPageProps) {
  const store = usegyaneStore();
  const { patientId } = useParams();
  const navigate = useNavigate();

  useGynacTranscription(store);

  useEffect(() => {
    if (editData) {
      store.loadEditData(editData);
    } else {
      store.resetForm();
    }
    if (patientId) {
      store.loadAppointmentDetails(patientId);
    }
  }, [editData, store, patientId]);


  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    //  Pass navigation callback to submit
    await store.submit(() => {
      // Navigate back using the same logic as the back button
      if (onBack) {
        onBack();
      } else {
        navigate(buildGynecologyRecordsRoute(patientId!));
      }
    });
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
      if (data.lmp) {
        const lmpDate = dayjs(data.lmp);
        if (lmpDate.isValid()) {
          store.lmp.set(lmpDate.format("DD-MM-YYYY"));
        } else {
          store.lmp.set(data.lmp);
        }
      }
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

      // Physical Examination
      if (data.height) store.height.set(data.height);
      if (data.weight) store.weight.set(data.weight);
      if (data.pulse) store.pulse.set(data.pulse);
      if (data.bpSystolic) store.bpSystolic.set(data.bpSystolic);
      if (data.bpDiastolic) store.bpDiastolic.set(data.bpDiastolic);
      if (data.pallor) store.pallor.set(data.pallor);
      if (data.goiter) store.goiter.set(data.goiter);
      if (data.cvs) store.cvs.set(data.cvs);
      if (data.breasts) store.breasts.set(data.breasts);
      if (data.rs) store.rs.set(data.rs);
      if (data.pa) store.pa.set(data.pa);
      if (data.veVV) store.veVV.set(data.veVV);
      if (data.cervix) store.cervix.set(data.cervix);
      if (data.uterus) store.uterus.set(data.uterus);
      if (data.adnexa) store.adnexa.set(data.adnexa);

      // Investigations
      if (data.labTest) store.labTest.set(data.labTest);
      if (data.scans) store.scans.set(data.scans);
      if (data.advice) store.advice.set(data.advice);

      // Follow-up Details
      if (data.followUpOption) store.followUpOption.set(data.followUpOption);
      if (data.numberOfDays) store.numberOfDays.set(data.numberOfDays);
      if (data.followUpDate) {
        const fuDate = dayjs(data.followUpDate);
        if (fuDate.isValid()) {
          store.followUpDate.set(fuDate.toDate());
        }
      }
      if (data.instructionsForNextVisit) store.instructionsForNextVisit.set(data.instructionsForNextVisit);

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
                  <div><ExaminationPage /></div>
                </>
              }
              managementContent={
                <ManagementPage />
              }
            />
          );
        }}
      </Observer>
    </AdminFixedMain>
  );
}
