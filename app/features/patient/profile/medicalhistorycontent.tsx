import React, { useContext, useEffect } from "react";
import { observer } from "mobx-react-lite";
import { WomanProfileContext } from "./context";
import { useSessionStore } from "@/features/session/context";

import {
  DetailPanelCard,
  DetailPanelHeader,
  DetailPanelTitle,
  DetailPanelContent,
} from "@/features/shared/components/card/detail-panel-card";

export const MedicalHistoryContent = observer(() => {
  const store = useContext(WomanProfileContext);
  const sessionStore = useSessionStore();
  const patientId = sessionStore.patientUser.id.toString();

  if (!store) return null;

  useEffect(() => {
    if (patientId) store.fetchMedicalHistoryData(patientId);
  }, [patientId]);

  if (store.medicalHistoryLoading) {
    return (
      <div className="min-h-[200px] flex flex-col items-center justify-center">
        <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full mb-3"></div>
        <p className="text-muted-foreground text-sm">Loading medical history…</p>
      </div>
    );
  }

  if (store.medicalHistoryError) {
    return (
      <div className="bg-destructive/10 p-4 rounded-lg border border-destructive/20">
        <p className="font-semibold text-destructive">Unable to load medical history</p>
        <p className="text-sm mt-1 text-destructive/80">
          {store.medicalHistoryError || "Data not available"}
        </p>
      </div>
    );
  }

  const mh = store.medicalHistory;

  const RiskBadge = ({ show }: { show?: boolean }) =>
    show ? (
      <span className="text-red-600 text-xs font-semibold bg-red-100 px-2 py-1 rounded-full">
        Risk Identified
      </span>
    ) : null;

  return (
    <div className="p-4 lg:p-6">
      {/* Responsive Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* ------------ PAST HISTORY ------------ */}
        <DetailPanelCard>
          <DetailPanelHeader>
            <div className="flex items-center justify-between w-full">
              <DetailPanelTitle>Past History</DetailPanelTitle>
              <RiskBadge show={mh?.pastHistoryHasRisk} />
            </div>
          </DetailPanelHeader>

          <DetailPanelContent className="p-4 lg:p-6">
            <div className="whitespace-pre-line text-sm text-muted-foreground">
              {mh?.pastHistory || "No past history recorded"}
            </div>
          </DetailPanelContent>
        </DetailPanelCard>

        {/* ------------ ALLERGIES ------------ */}
        <DetailPanelCard>
          <DetailPanelHeader>
            <DetailPanelTitle>Allergies</DetailPanelTitle>
          </DetailPanelHeader>

          <DetailPanelContent className="p-4 lg:p-6">
            <div className="whitespace-pre-line text-sm text-muted-foreground">
              {mh?.allergies || "No known allergies"}
            </div>
          </DetailPanelContent>
        </DetailPanelCard>

        {/* ------------ SURGICAL HISTORY ------------ */}
        <DetailPanelCard>
          <DetailPanelHeader>
            <DetailPanelTitle>Surgical History</DetailPanelTitle>
          </DetailPanelHeader>

          <DetailPanelContent className="p-4 lg:p-6">
            <div className="whitespace-pre-line text-sm text-muted-foreground">
              {mh?.surgicalHistory || "No surgical history recorded"}
            </div>
          </DetailPanelContent>
        </DetailPanelCard>

        {/* ------------ PRESENT MEDICATION ------------ */}
        <DetailPanelCard>
          <DetailPanelHeader>
            <DetailPanelTitle>Present Medication</DetailPanelTitle>
          </DetailPanelHeader>

          <DetailPanelContent className="p-4 lg:p-6">
            <div className="whitespace-pre-line text-sm text-muted-foreground">
              {mh?.presentMedication || "No current medications"}
            </div>
          </DetailPanelContent>
        </DetailPanelCard>

        {/* ------------ PERSONAL HISTORY ------------ */}
        <DetailPanelCard>
          <DetailPanelHeader>
            <div className="flex items-center justify-between w-full">
              <DetailPanelTitle>Personal History</DetailPanelTitle>
              <RiskBadge show={mh?.personalHistoryHasRisk} />
            </div>
          </DetailPanelHeader>

          <DetailPanelContent className="p-4 lg:p-6">
            <div className="whitespace-pre-line text-sm text-muted-foreground">
              {mh?.personalHistory || "No personal history recorded"}
            </div>
          </DetailPanelContent>
        </DetailPanelCard>

        {/* ------------ FAMILY HISTORY ------------ */}
        <DetailPanelCard>
          <DetailPanelHeader>
            <div className="flex items-center justify-between w-full">
              <DetailPanelTitle>Family History</DetailPanelTitle>
              <RiskBadge show={mh?.familyHistoryHasRisk} />
            </div>
          </DetailPanelHeader>

          <DetailPanelContent className="p-4 lg:p-6">
            <div className="whitespace-pre-line text-sm text-muted-foreground">
              {mh?.familyHistory || "No family history recorded"}
            </div>
          </DetailPanelContent>
        </DetailPanelCard>
      </div>
    </div>
    
  );
});

export default MedicalHistoryContent;