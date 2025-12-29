import React, { useContext, useEffect } from "react";
import { observer } from "mobx-react-lite";
import { WomanProfileContext } from "./context";
import { Icon } from "@iconify/react";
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
  const patientId = sessionStore.patientUser.userId.toString();

  if (!store) return null;

  useEffect(() => {
    if (patientId) store.fetchMedicalHistoryData(patientId);
  }, [patientId]);

  if (store.medicalHistoryLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-gray-500">Loading medical history…</div>
      </div>
    );
  }

  if (store.medicalHistoryError) {
    return (
      <div className="m-6 text-center text-red-600 bg-red-50 p-3 rounded-lg border border-red-100 text-xs">
        <Icon icon="mdi:alert-circle-outline" className="text-lg mb-1 mx-auto" />
        {store.medicalHistoryError}
      </div>
    );
  }

  const mh = store.medicalHistory;

  const RiskBadge = ({ show }: { show?: boolean }) =>
    show ? (
      <span className="ml-2 rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
        Risk Identified
      </span>
    ) : null;

  return (
    <div className="p-6">
      {/* Responsive Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* ------------ PAST HISTORY ------------ */}
        <DetailPanelCard>
          <DetailPanelHeader className="p-4">
            <DetailPanelTitle>Past History</DetailPanelTitle>
          </DetailPanelHeader>
          <DetailPanelContent className="px-4 pb-4">
            {mh?.pastHistory || "No past history recorded"}
          </DetailPanelContent>
        </DetailPanelCard>
        {/* ------------ PERSONAL HISTORY ------------ */}
        <DetailPanelCard>
          <DetailPanelHeader className="p-4">
            <DetailPanelTitle>Personal History</DetailPanelTitle>
          </DetailPanelHeader>
          <DetailPanelContent className="px-4 pb-4">
            {mh?.personalHistory || "No personal history recorded"}
          </DetailPanelContent>
        </DetailPanelCard>
        {/* ------------ FAMILY HISTORY ------------ */}
        <DetailPanelCard>
          <DetailPanelHeader className="p-4">
            <DetailPanelTitle>Family History</DetailPanelTitle>
          </DetailPanelHeader>
          <DetailPanelContent className="px-4 pb-4">
            {mh?.familyHistory || "No family history recorded"}
          </DetailPanelContent>
        </DetailPanelCard>
        {/* ------------ PRESENT MEDICATION ------------ */}
        <DetailPanelCard>
          <DetailPanelHeader className="p-4">
            <DetailPanelTitle>Present Medication</DetailPanelTitle>
          </DetailPanelHeader>
          <DetailPanelContent className="px-4 pb-4">
            {mh?.presentMedication || "No current medications"}
          </DetailPanelContent>
        </DetailPanelCard>
        {/* ------------ ALLERGIES ------------ */}
        <DetailPanelCard>
          <DetailPanelHeader className="p-4">
            <DetailPanelTitle>Allergies</DetailPanelTitle>
          </DetailPanelHeader>
          <DetailPanelContent className="px-4 pb-4">
            {mh?.allergies || "No known allergies"}
          </DetailPanelContent>
        </DetailPanelCard>

        {/* ------------ SURGICAL HISTORY ------------ */}
        <DetailPanelCard>
          <DetailPanelHeader className="p-4">
            <DetailPanelTitle>Surgical History</DetailPanelTitle>
          </DetailPanelHeader>
          <DetailPanelContent className="px-4 pb-4">
            {mh?.surgicalHistory || "No surgical history recorded"}
          </DetailPanelContent>
        </DetailPanelCard>






      </div>
    </div>
  );
});

export default MedicalHistoryContent;