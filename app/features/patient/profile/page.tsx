import React, { useEffect, useRef, useState } from "react";
import { Observer } from "mobx-react-lite";
import { Icon } from "@iconify/react";
import { WomanProfileStore } from "./store";
import { calculateAge } from "../utils/dateutils";
import { formatDate } from "@/core/utils/date-fmt";
import { WomanProfileContext } from "./context";
import { useTranslation } from "react-i18next";
import { patientMgmtNamespace } from "@/i18n/namespaces";
import { Tabs, TabsList, TabsTrigger } from "@/ui/components/tabs";
import { useSessionStore } from "@/features/session/context";

export default function WomanProfilePage() {
  const storeRef = useRef<WomanProfileStore | null>(null);
  if (!storeRef.current) storeRef.current = new WomanProfileStore();
  const store = storeRef.current;
  const { t } = useTranslation(patientMgmtNamespace);

  const [activeTab, setActiveTab] = useState("profile");
  const sessionStore = useSessionStore();

  const patientId = sessionStore.patientUser.id.toString();

  useEffect(() => {
    store.fetchWomanProfile(patientId);
  }, [store, patientId]);

  useEffect(() => {
    if (activeTab === "medical-history" && !store.medicalHistory) {
      store.fetchMedicalHistoryData("5");
    }
  }, [activeTab, store, patientId]);

  const tabs = [
    { name: "Profile", key: "profile" },
    { name: "Medical History", key: "medical-history" },
  ];

  return (
    <WomanProfileContext.Provider value={storeRef.current}>
      <Observer>
        {() => {
          if (store.loading)
            return (
              <div className="h-screen w-screen flex justify-center items-center bg-slate-50">
                <div className="text-center">
                  <div className="animate-spin h-8 w-8 border-b-2 border-slate-600 rounded-full mx-auto mb-3"></div>
                  <p className="text-slate-600 text-sm font-medium">
                    {t("loading_profile")}
                  </p>
                </div>
              </div>
            );

          if (store.error || !store.woman)
            return (
              <div className="min-h-screen bg-slate-50 flex justify-center items-center">
                <div className="text-center text-red-600 bg-red-50 p-6 rounded-lg border border-red-100 max-w-md">
                  <Icon
                    icon="mdi:alert-circle-outline"
                    className="text-2xl mb-3 mx-auto"
                  />
                  <h3 className="font-semibold text-lg mb-1">
                    {t("unable_to_load_profile")}
                  </h3>
                  <p className="text-sm">
                    {store.error || t("data_not_available")}
                  </p>
                </div>
              </div>
            );

          const w = store.woman;
          const formattedDOB = w.dob ? formatDate(new Date(w.dob)) : "-";
          const age = w.dob ? calculateAge(w.dob) : w.age ?? "-";

          const InfoItem = ({
            label,
            value,
          }: {
            label: string;
            value: string | React.ReactNode;
          }) => (
            <div className="flex flex-col">
              <span className="text-xs text-slate-500 font-medium uppercase">
                {label}
              </span>
              <span className="text-sm text-slate-900 font-semibold">
                {value || "-"}
              </span>
            </div>
          );

          const Card = ({
            title,
            icon,
            children,
          }: {
            title: string;
            icon?: string;
            children: React.ReactNode;
          }) => (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
              <div className="flex items-center gap-2 mb-3">
                {icon && (
                  <Icon icon={icon} className="text-slate-600 text-base" />
                )}
                <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wide">
                  {title}
                </h3>
              </div>
              {children}
            </div>
          );

          // ------------------------------------------------------------------------------------
          // PROFILE TAB
          // ------------------------------------------------------------------------------------

          const ProfileContent = () => (
            <>
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-8 flex flex-col md:flex-row items-center gap-6">
                <div className="flex-shrink-0">
                  <div className="w-24 h-24 rounded-full bg-slate-200 overflow-hidden flex items-center justify-center">
                    {w.photoUrl ? (
                      <img
                        src={w.photoUrl}
                        alt={w.womanName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-lg font-semibold text-slate-700">
                        {w.womanName
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex-1 grid grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-4">
                  <InfoItem
                    label={t("field_patient_name_label")}
                    value={w.womanName}
                  />
                  <InfoItem
                    label={t("patients_list_column_age")}
                    value={`${age} ${t("years_abbr")}`}
                  />
                  <InfoItem
                    label={t("field_hospital_number_label")}
                    value={w.hospitalNo || "-"}
                  />
                  <InfoItem label={t("field_dob_label")} value={formattedDOB} />
                  <InfoItem
                    label={t("height_label")}
                    value={w.height ? `${w.height} cm` : "-"}
                  />
                  <InfoItem
                    label={t("weight_label")}
                    value={w.weight ? `${w.weight} kg` : "-"}
                  />
                  <InfoItem
                    label={t("blood_group_label")}
                    value={w.bloodGroup || "-"}
                  />
                  <InfoItem
                    label={t("occupation_label")}
                    value={w.occupation || "-"}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card title={t("contact_info_title")} icon="mdi:card-account-phone">
                  <div className="space-y-2">
                    <InfoItem
                      label={t("field_phone_label")}
                      value={w.phonePrimary || "-"}
                    />
                    <InfoItem
                      label={t("field_whatsapp_label")}
                      value={w.whatsappNo || "-"}
                    />
                    <InfoItem
                      label={t("field_email_label")}
                      value={w.email || "-"}
                    />
                    <InfoItem
                      label={t("field_address_label")}
                      value={
                        [
                          w.addressLine1,
                          w.addressLine2,
                          w.city,
                          w.state,
                          w.country,
                        ]
                          .filter(Boolean)
                          .join(", ") || "-"
                      }
                    />
                  </div>
                </Card>

                <Card title={t("husband_info_title")} icon="mdi:account-male">
                  <div className="space-y-2">
                    <InfoItem
                      label={t("field_patient_name_label")}
                      value={w.husbandName || "-"}
                    />
                    <InfoItem
                      label={t("occupation_label")}
                      value={w.husbandOccupation || "-"}
                    />
                    <InfoItem
                      label={t("blood_group_label")}
                      value={w.husbandBloodGroup || "-"}
                    />
                  </div>
                </Card>

                <Card title={t("medical_info_title")} icon="mdi:medical-bag">
                  <div className="space-y-2">
                    <InfoItem
                      label={t("pregnancy_status_label")}
                      value={w.pregnancyStatus || "-"}
                    />
                    <InfoItem
                      label={t("allergies_label")}
                      value={w.allergies || t("no_known_allergies")}
                    />
                    <InfoItem
                      label={t("plan_of_management_label")}
                      value={w.planOfManagement || "-"}
                    />
                  </div>
                </Card>

                <Card title={t("risk_factors_title")} icon="mdi:alert">
                  <div className="space-y-2">
                    <InfoItem
                      label={t("registered_risk_factors_label")}
                      value={w.regRiskFactors || "-"}
                    />
                    <InfoItem
                      label={t("woman_all_risks_label")}
                      value={w.womanAllRisks || "-"}
                    />
                    <InfoItem
                      label={t("comments_label")}
                      value={w.basicComments || "-"}
                    />
                  </div>
                </Card>

                <Card
                  title={t("emergency_contact_title")}
                  icon="mdi:card-account-phone"
                >
                  <div className="space-y-2">
                    <InfoItem
                      label={t("field_emergency_contact_name_label")}
                      value={w.emergencyContactName || "-"}
                    />
                    <InfoItem
                      label={t("field_emergency_contact_phone_label")}
                      value={w.emergencyContactNo || "-"}
                    />
                    <InfoItem
                      label={t("field_emergency_contact_relation_label")}
                      value={w.emergencyRelationship || "-"}
                    />
                  </div>
                </Card>
              </div>
            </>
          );

          // ------------------------------------------------------------------------------------
          // MEDICAL HISTORY TAB (UPDATED WITH 2 CARDS PER ROW)
          // ------------------------------------------------------------------------------------

          const MedicalHistoryContent = () => {
            if (store.medicalHistoryLoading) {
              return (
                <div className="flex justify-center items-center h-96">
                  <div className="text-center">
                    <div className="animate-spin h-8 w-8 border-b-2 border-slate-600 rounded-full mx-auto mb-3"></div>
                    <p className="text-slate-600 text-sm font-medium">
                      Loading medical history...
                    </p>
                  </div>
                </div>
              );
            }

            if (store.medicalHistoryError || !store.medicalHistory) {
              return (
                <div className="flex justify-center items-center h-96">
                  <div className="text-center text-red-600 bg-red-50 p-6 rounded-lg border border-red-100 max-w-md">
                    <Icon
                      icon="mdi:alert-circle-outline"
                      className="text-2xl mb-3 mx-auto"
                    />
                    <h3 className="font-semibold text-lg mb-1">
                      Unable to load medical history
                    </h3>
                    <p className="text-sm">
                      {store.medicalHistoryError || "Data not available"}
                    </p>
                  </div>
                </div>
              );
            }

            const mh = store.medicalHistory;

            return (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card title="Past History" icon="mdi:history">
                  <div className="space-y-2">
                    <InfoItem
                      label="Details"
                      value={mh.pastHistory || "No past history recorded"}
                    />
                    {mh.pastHistoryHasRisk && (
                      <div className="flex items-center gap-2 text-amber-600 text-sm mt-2">
                        <Icon icon="mdi:alert" className="text-base" />
                        <span className="font-medium">
                          Risk Factor Identified
                        </span>
                      </div>
                    )}
                  </div>
                </Card>

                <Card title="Allergies" icon="mdi:alert-circle">
                  <InfoItem
                    label="Known Allergies"
                    value={mh.allergies || "No known allergies"}
                  />
                </Card>

                <Card title="Surgical History" icon="mdi:hospital-box">
                  <InfoItem
                    label="Previous Surgeries"
                    value={mh.surgicalHistory || "No surgical history recorded"}
                  />
                </Card>

                <Card title="Present Medication" icon="mdi:pill">
                  <InfoItem
                    label="Current Medications"
                    value={mh.presentMedication || "No current medications"}
                  />
                </Card>

                <Card title="Personal History" icon="mdi:account-circle">
                  <div className="space-y-2">
                    <InfoItem
                      label="Details"
                      value={
                        mh.personalHistory || "No personal history recorded"
                      }
                    />
                    {mh.personalHistoryHasRisk && (
                      <div className="flex items-center gap-2 text-amber-600 text-sm mt-2">
                        <Icon icon="mdi:alert" className="text-base" />
                        <span className="font-medium">
                          Risk Factor Identified
                        </span>
                      </div>
                    )}
                  </div>
                </Card>

                <Card title="Family History" icon="mdi:account-group">
                  <div className="space-y-2">
                    <InfoItem
                      label="Details"
                      value={mh.familyHistory || "No family history recorded"}
                    />
                    {mh.familyHistoryHasRisk && (
                      <div className="flex items-center gap-2 text-amber-600 text-sm mt-2">
                        <Icon icon="mdi:alert" className="text-base" />
                        <span className="font-medium">
                          Risk Factor Identified
                        </span>
                      </div>
                    )}
                  </div>
                </Card>

                {(mh.createdAt || mh.updatedAt) && (
                  <Card title="Record Information" icon="mdi:information">
                    <div className="space-y-2 text-xs text-slate-500">
                      {mh.createdAt && (
                        <div>
                          Created:{" "}
                          {formatDate(new Date(mh.createdAt))}
                          {mh.creator &&
                            ` by ${mh.creator.firstName} ${mh.creator.lastName}`}
                        </div>
                      )}
                      {mh.updatedAt && (
                        <div>
                          Updated:{" "}
                          {formatDate(new Date(mh.updatedAt))}
                          {mh.updater &&
                            ` by ${mh.updater.firstName} ${mh.updater.lastName}`}
                        </div>
                      )}
                    </div>
                  </Card>
                )}
              </div>
            );
          };

          // ------------------------------------------------------------------------------------

          return (
            <div className="w-full h-full bg-slate-50 flex flex-col">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList>
                  {tabs.map((tab) => (
                    <TabsTrigger key={tab.key} value={tab.key}>
                      {tab.name}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>

              <main className="flex-1 overflow-y-auto scroll-smooth overscroll-contain">
                <div className="max-w-6xl mx-auto px-4 py-8">
                  {activeTab === "profile" && <ProfileContent />}
                  {activeTab === "medical-history" && <MedicalHistoryContent />}
                </div>
              </main>
            </div>
          );
        }}
      </Observer>
    </WomanProfileContext.Provider>
  );
}
