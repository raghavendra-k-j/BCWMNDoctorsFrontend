import React, { useContext, useEffect } from "react";
import { Observer } from "mobx-react-lite";
import { WomanProfileContext } from "./context";
import { Icon } from "@iconify/react";
import { calculateAge } from "../utils/dateutils";
import { formatDate } from "@/core/utils/date-fmt";
import { useTranslation } from "react-i18next";
import { patientManagementNamespace,patientMgmtNamespace } from "@/i18n/namespaces";

import {
  DetailPanelCard,
  DetailPanelHeader,
  DetailPanelTitle,
  DetailPanelContent,
  DetailPanelItem,
} from "@/features/shared/components/card/detail-panel-card";

import { Avatar } from "@/ui/components/avatar/avatar";
import { serverFileUrlSafe } from "@/infra/api/server-file";
import { useSessionStore } from "@/features/session/context";

// ---------------- PROFILE IMAGE VIEW ----------------
function ProfilePictureView({ woman }: any) {
  return (
    <Avatar
      id={woman.womanId}
      name={woman.womanName}
      //imageUrl={serverFileUrlSafe(woman.profilePictureUrl)}
      imageUrl={serverFileUrlSafe(woman.photoUrl)}
      className="size-56 rounded-lg border-2 border-default object-cover"
      textSizeClass="text-7xl"
    />
  );
}

export default function ProfileContent() {
  const store = useContext(WomanProfileContext);
  const sessionStore = useSessionStore();
  const { t } = useTranslation([patientManagementNamespace, patientMgmtNamespace]);

  // Fetch current pregnancy data when component mounts
  useEffect(() => {
    if (store && sessionStore.patientUser.userId) {
      const patientId = sessionStore.patientUser.userId.toString();
      // store.fetchCurrentPregnancyData(patientId);
    }
  }, [store, sessionStore.patientUser.userId]);

  if (!store) return null;

  if (store.loading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-3"></div>
          <p className="text-muted-foreground text-sm">{t("loading_profile")}</p>
        </div>
      </div>
    );

  if (store.error || !store.woman)
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="text-center bg-destructive/10 p-6 rounded-lg border border-destructive/20 max-w-sm">
          <Icon icon="mdi:alert-circle-outline" className="text-3xl mb-3 mx-auto text-destructive" />
          <h3 className="font-semibold mb-1 text-foreground">{t("unable_to_load_profile")}</h3>
          <p className="text-sm text-muted-foreground">{store.error || t("data_not_available")}</p>
        </div>
      </div>
    );

  const w = store.woman;
  const pregnancy = store.currentPregnancy;

  const formattedDOB = w.dob ? formatDate(new Date(w.dob)) : "-";
  const age = w.dob ? calculateAge(w.dob) : w.age ?? "-";

  const renderAddress = () =>
    [w.addressLine1, w.addressLine2, w.city, w.state, w.country].filter(Boolean).join(", ");

  // Format pregnancy dates
  const formatPregnancyDate = (dateStr: string | null | undefined) => {
    if (!dateStr) return "-";
    try {
      return formatDate(new Date(dateStr));
    } catch {
      return dateStr;
    }
  };

  return (
    <Observer>
      {() => (
        <div className="min-h-screen bg-background p-4 lg:p-6">
          <div className="space-y-4 lg:space-y-6">

            {/* ---------------- BASIC INFORMATION + PROFILE IMAGE ---------------- */}
            <DetailPanelCard>
              <DetailPanelContent className="p-4 lg:p-6 flex flex-col md:flex-row gap-4 lg:gap-6">
                
                {/* Profile Image */}
                <div className="shrink-0 flex justify-center md:justify-start">
                  <ProfilePictureView woman={w} />
                </div>

                {/* Basic Details */}
                <div className="flex-1 min-w-0 flex flex-col gap-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <DetailPanelItem label={t("field_patient_name_label")} value={w.womanName} />
                    <DetailPanelItem label={t("patients_list_column_age")} value={`${age} ${t("years_abbr")}`} />
                    <DetailPanelItem label={t("field_hospital_number_label")} value={w.hospitalNo} />
                    <DetailPanelItem label={t("field_dob_label")} value={formattedDOB} />
                    <DetailPanelItem label={t("height_label",{ns:patientMgmtNamespace})} value={w.height ? `${w.height} cm` : "-"} />
                    <DetailPanelItem label={t("weight_label",{ns:patientMgmtNamespace})} value={w.weight ? `${w.weight} kg` : "-"} />
                    <DetailPanelItem label={t("field_blood_group_label")} value={w.bloodGroup} />
                    <DetailPanelItem label={t("field_occupation_label")} value={w.occupation} />
                  </div>
                </div>

              </DetailPanelContent>
            </DetailPanelCard>

            {/* ---------------- CONTACT INFORMATION ---------------- */}
            <DetailPanelCard>
              <DetailPanelHeader>
                <DetailPanelTitle>{t("contact_info_title",{ns:patientMgmtNamespace})}</DetailPanelTitle>
              </DetailPanelHeader>

              <DetailPanelContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4 lg:p-6">
                <DetailPanelItem label={t("field_primary_phone_label")} value={w.phonePrimary} />
                <DetailPanelItem label={t("field_whatsapp_label")} value={w.whatsappNo} />
                <DetailPanelItem label={t("field_email_label")} value={w.email} />

                <DetailPanelItem
                  className="col-span-full"
                  label={t("field_address_label",{ns:patientMgmtNamespace})}
                  value={<div className="whitespace-pre-line">{renderAddress() || "-"}</div>}
                />
              </DetailPanelContent>
            </DetailPanelCard>

            {/* ---------------- HUSBAND INFORMATION ---------------- */}
            <DetailPanelCard>
              <DetailPanelHeader>
                <DetailPanelTitle>{t("field_husband_info_title", { ns: patientManagementNamespace })}</DetailPanelTitle>
              </DetailPanelHeader>

              <DetailPanelContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4 lg:p-6">
                <DetailPanelItem label={t('field_husband_name_label', { ns: patientManagementNamespace })} value={w.husbandName} />
                <DetailPanelItem label={t("field_husband_occupation_label")} value={w.husbandOccupation} />
                <DetailPanelItem label={t("field_husband_blood_group_label")} value={w.husbandBloodGroup} />
              </DetailPanelContent>
            </DetailPanelCard>

            {/* ---------------- MEDICAL & PREGNANCY INFORMATION ---------------- */}
            <DetailPanelCard>
              <DetailPanelHeader>
                <DetailPanelTitle>Medical & Pregnancy Info</DetailPanelTitle>
              </DetailPanelHeader>

              <DetailPanelContent className="grid grid-cols-1 lg:grid-cols-2 gap-4 p-4 lg:p-6">
                <DetailPanelItem label={t("pregnancy_status_label",{ns:patientMgmtNamespace})} value={w.pregnancyStatus} />

                {/* {store.currentPregnancyLoading ? (
                  <div className="col-span-full flex items-center gap-2 text-muted-foreground text-sm">
                    <div className="animate-spin h-4 w-4 border-2 border-primary border-t-transparent rounded-full"></div>
                    <span>Loading pregnancy details...</span>
                  </div>
                ) : store.currentPregnancyError ? (
                  <div className="col-span-full text-destructive text-sm">
                    Unable to load pregnancy details
                  </div>
                ) : pregnancy ? (
                  <>
                    <DetailPanelItem 
                      label="LMP Date" 
                      value={formatPregnancyDate(pregnancy.lmpDate)} 
                    />
                    <DetailPanelItem 
                      label="EDD Date" 
                      value={formatPregnancyDate(pregnancy.eddDate)} 
                    />
                    <DetailPanelItem 
                      label="Scan EDD" 
                      value={formatPregnancyDate(pregnancy.scanEDD)} 
                    />
                    <DetailPanelItem 
                      label="End Date" 
                      value={formatPregnancyDate(pregnancy.endDate)} 
                    />
                    <DetailPanelItem
                      className="col-span-full"
                      label="Pregnancy Outcome"
                      value={<div className="whitespace-pre-line">{pregnancy.outCome || "-"}</div>}
                    />
                  </>
                ) : null} */}

                {/* <DetailPanelItem
                  className="col-span-full"
                  label={t("plan_of_management_label")}
                  value={<div className="whitespace-pre-line">{w.planOfManagement || "-"}</div>}
                /> */}
              </DetailPanelContent>
            </DetailPanelCard>

            {/* ---------------- RISK FACTORS ---------------- */}
            <DetailPanelCard>
              <DetailPanelHeader>
                <DetailPanelTitle>{t("risk_factors_title",{ns:patientMgmtNamespace})}</DetailPanelTitle>
              </DetailPanelHeader>

              <DetailPanelContent className="grid grid-cols-1 gap-4 p-4 lg:p-6">
                {/* <DetailPanelItem
                  label={t("registered_risk_factors_label",{ns:patientMgmtNamespace})}
                  value={<div className="whitespace-pre-line">{w.regRiskFactors || "-"}</div>}
                /> */}

                <DetailPanelItem
                  label={t("comments_label",{ns:patientMgmtNamespace})}
                  value={<div className="whitespace-pre-line">{w.basicComments || "-"}</div>}
                />
              </DetailPanelContent>
            </DetailPanelCard>

            {/* ---------------- EMERGENCY CONTACT ---------------- */}
            <DetailPanelCard>
              <DetailPanelHeader>
                <DetailPanelTitle>{t("emergency_contact_title",{ns:patientMgmtNamespace})}</DetailPanelTitle>
              </DetailPanelHeader>

              <DetailPanelContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4 lg:p-6">
                <DetailPanelItem label={t("field_emergency_contact_name_label")} value={w.emergencyContactName} />
                <DetailPanelItem label={t("field_emergency_contact_phone_label")} value={w.emergencyContactNo} />
                <DetailPanelItem label={t("field_emergency_contact_relation_label")} value={w.emergencyRelationship} />
              </DetailPanelContent>
            </DetailPanelCard>

          </div>
        </div>
      )}
    </Observer>
  );
}