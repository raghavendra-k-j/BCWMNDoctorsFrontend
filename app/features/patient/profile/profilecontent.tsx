import React, { useContext } from "react"
import { WomanProfileContext } from "./context"
import { Icon } from "@iconify/react"
import { calculateAge } from "../utils/dateutils"
import { formatDate } from "@/core/utils/date-fmt"
import { useTranslation } from "react-i18next"
import { patientMgmtNamespace } from "@/i18n/namespaces"

export default function ProfileContent() {
  const store = useContext(WomanProfileContext)
  const { t } = useTranslation(patientMgmtNamespace)

  if (!store) return null

  if (store.loading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-3"></div>
          <p className="text-muted-foreground text-sm">{t("loading_profile")}</p>
        </div>
      </div>
    )

  if (store.error || !store.woman)
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="text-center bg-destructive/10 p-6 rounded-lg border border-destructive/20 max-w-sm">
          <Icon icon="mdi:alert-circle-outline" className="text-3xl mb-3 mx-auto text-destructive" />
          <h3 className="font-semibold mb-1 text-foreground">{t("unable_to_load_profile")}</h3>
          <p className="text-sm text-muted-foreground">{store.error || t("data_not_available")}</p>
        </div>
      </div>
    )

  const w = store.woman!
  const formattedDOB = w.dob ? formatDate(new Date(w.dob)) : "-"
  const age = w.dob ? calculateAge(w.dob) : w.age ?? "-"

  // Default Same-line layout
  const InfoItem = ({ label, value }: { label: string; value: string | React.ReactNode }) => (
    <div className="flex items-start justify-between py-1 gap-4">
      <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
        {label}
      </span>
      <p className="text-sm font-semibold text-foreground text-right max-w-[60%]">
        {value || "-"}
      </p>
    </div>
  )

  // NEW: Multi-line layout for long text fields
  const MultiLineInfoItem = ({ label, value }: { label: string; value: string | React.ReactNode }) => (
    <div className="py-1">
      <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
        {label}
      </span>
      <p className="text-sm font-semibold text-foreground mt-1 whitespace-pre-line">
        {value || "-"}
      </p>
    </div>
  )

  const Card = ({ title, icon, children }: { title: string; icon?: string; children: React.ReactNode }) => (
    <div className="bg-card rounded-lg border border-border shadow-xs overflow-hidden">
      <div className="bg-primary px-4 py-2.5 border-b border-border">
        <div className="flex items-center gap-2">
          {icon && <Icon icon={icon} className="text-on-primary text-base" />}
          <h3 className="text-sm font-semibold text-on-primary uppercase tracking-wide">{title}</h3>
        </div>
      </div>
      <div className="p-4">{children}</div>
    </div>
  )

  return (
    <div className="min-h-screen bg-background p-4 md:p-6">
      <div className="max-w-6xl mx-auto space-y-4">

        {/* PATIENT PROFILE */}
        <div className="bg-card rounded-lg border border-border shadow-xs overflow-hidden">
          <div className="bg-primary px-5 py-3 border-b border-border">
            <h2 className="text-base font-bold text-on-primary">Patient Profile</h2>
          </div>

          <div className="p-5">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0">
                <div className="w-16 h-16 rounded-full bg-primary/10 border border-primary/20 overflow-hidden flex items-center justify-center">
                  {w.photoUrl ? (
                    <img src={w.photoUrl} alt={w.womanName} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-lg font-bold text-primary">
                      {w.womanName.split(" ").map(n => n[0]).join("").toUpperCase()}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex-1 grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <span className="text-xs font-medium text-muted-foreground uppercase">{t("field_patient_name_label")}</span>
                  <p className="text-sm font-semibold">{w.womanName}</p>
                </div>
                <div>
                  <span className="text-xs font-medium text-muted-foreground uppercase">{t("patients_list_column_age")}</span>
                  <p className="text-sm font-semibold">{age} {t("years_abbr")}</p>
                </div>
                <div>
                  <span className="text-xs font-medium text-muted-foreground uppercase">{t("field_hospital_number_label")}</span>
                  <p className="text-sm font-semibold">{w.hospitalNo || "-"}</p>
                </div>
                <div>
                  <span className="text-xs font-medium text-muted-foreground uppercase">{t("field_dob_label")}</span>
                  <p className="text-sm font-semibold">{formattedDOB}</p>
                </div>

                <div>
                  <span className="text-xs font-medium text-muted-foreground uppercase">{t("height_label")}</span>
                  <p className="text-sm font-semibold">{w.height ? `${w.height} cm` : "-"}</p>
                </div>
                <div>
                  <span className="text-xs font-medium text-muted-foreground uppercase">{t("weight_label")}</span>
                  <p className="text-sm font-semibold">{w.weight ? `${w.weight} kg` : "-"}</p>
                </div>
                <div>
                  <span className="text-xs font-medium text-muted-foreground uppercase">{t("blood_group_label")}</span>
                  <p className="text-sm font-semibold">{w.bloodGroup || "-"}</p>
                </div>
                <div>
                  <span className="text-xs font-medium text-muted-foreground uppercase">{t("occupation_label")}</span>
                  <p className="text-sm font-semibold">{w.occupation || "-"}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* OTHER CARDS */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

          {/* CONTACT INFORMATION */}
          <Card title={t("contact_info_title")} icon="mdi:phone">
            <InfoItem label={t("field_phone_label")} value={w.phonePrimary || "-"} />
            <InfoItem label={t("field_whatsapp_label")} value={w.whatsappNo || "-"} />
            <InfoItem label={t("field_email_label")} value={w.email || "-"} />

            {/* MULTI-LINE ADDRESS */}
            <MultiLineInfoItem
              label={t("field_address_label")}
              value={[w.addressLine1, w.addressLine2, w.city, w.state, w.country].filter(Boolean).join(", ") || "-"}
            />
          </Card>

          {/* HUSBAND INFO */}
          <Card title={t("husband_info_title")} icon="mdi:account-male">
            <InfoItem label={t("field_patient_name_label")} value={w.husbandName || "-"} />
            <InfoItem label={t("occupation_label")} value={w.husbandOccupation || "-"} />
            <InfoItem label={t("blood_group_label")} value={w.husbandBloodGroup || "-"} />
          </Card>

          {/* MEDICAL INFO */}
          <Card title={t("medical_info_title")} icon="mdi:medical-bag">
            <InfoItem label={t("pregnancy_status_label")} value={w.pregnancyStatus || "-"} />

            {/* MULTI-LINE PLAN OF MANAGEMENT */}
            <MultiLineInfoItem
              label={t("plan_of_management_label")}
              value={w.planOfManagement || "-"}
            />
          </Card>

          {/* RISK FACTORS */}
          <Card title={t("risk_factors_title")} icon="mdi:alert">

            {/* MULTI-LINE REGISTERED RISK FACTORS */}
            <MultiLineInfoItem
              label={t("registered_risk_factors_label")}
              value={w.regRiskFactors || "-"}
            />

            {/* MULTI-LINE COMMENTS */}
            <MultiLineInfoItem
              label={t("comments_label")}
              value={w.basicComments || "-"}
            />
          </Card>

          {/* EMERGENCY CONTACT */}
          <Card title={t("emergency_contact_title")} icon="mdi:phone-alert">
            <InfoItem label={t("field_emergency_contact_name_label")} value={w.emergencyContactName || "-"} />
            <InfoItem label={t("field_emergency_contact_phone_label")} value={w.emergencyContactNo || "-"} />
            <InfoItem label={t("field_emergency_contact_relation_label")} value={w.emergencyRelationship || "-"} />
          </Card>

        </div>
      </div>
    </div>
  )
}
