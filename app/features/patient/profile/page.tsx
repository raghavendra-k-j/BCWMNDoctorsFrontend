import React, { useEffect, useRef } from "react";
import { Observer } from "mobx-react-lite";
import { Icon } from "@iconify/react";
import { WomanProfileStore } from "./store";
import { calculateAge } from "../utils/dateutils";
import { formatDate } from "@/core/utils/date-fmt";
import { WomanProfileContext } from "./context";

export default function WomanProfilePage() {
  const storeRef = useRef<WomanProfileStore | null>(null);
  if (!storeRef.current) storeRef.current = new WomanProfileStore();
  const store = storeRef.current;

  useEffect(() => {
    store.fetchWomanProfile("sarah.johnson@example.com");
  }, [store]);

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
                    Loading woman profile...
                  </p>
                </div>
              </div>
            );

          if (store.error || !store.woman)
            return (
              <div className="min-h-screen bg-slate-50 flex justify-center items-center">
                <div className="text-center text-red-600 bg-red-50 p-6 rounded-lg border border-red-100 max-w-md">
                  <Icon icon="mdi:alert-circle-outline" className="text-2xl mb-3 mx-auto" />
                  <h3 className="font-semibold text-lg mb-1">Unable to Load Profile</h3>
                  <p className="text-sm">{store.error || "Data not available"}</p>
                </div>
              </div>
            );

          const w = store.woman;
          const formattedDOB = w.dob ? formatDate(new Date(w.dob)) : "-";
          const age = w.dob ? calculateAge(w.dob) : w.age ?? "-";

          const InfoItem = ({ label, value }: { label: string; value: string | React.ReactNode }) => (
            <div className="flex flex-col">
              <span className="text-xs text-slate-500 font-medium uppercase">{label}</span>
              <span className="text-sm text-slate-900 font-semibold">{value || "-"}</span>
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
                {icon && <Icon icon={icon} className="text-slate-600 text-base" />}
                <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wide">
                  {title}
                </h3>
              </div>
              {children}
            </div>
          );

          return (
            <div className="h-full w-full bg-slate-50 font-inter flex flex-col">
              {/* ✅ Scrollable main section */}
              <main className="flex-1 overflow-y-auto scroll-smooth overscroll-contain">
                <div className="max-w-6xl mx-auto px-4 py-8">
                  {/* Header */}
                  <div className="flex items-center justify-between mb-8 flex-wrap gap-3">
                    <div>
                      <h1 className="text-2xl font-bold text-slate-900">Woman Profile</h1>
                      <p className="text-slate-600 text-sm mt-1">Medical record overview</p>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-slate-500">Woman ID</div>
                      <div className="font-mono text-sm font-semibold">{w.womanId}</div>
                    </div>
                  </div>

                  {/* Top Summary Card */}
                  <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-8 flex flex-col md:flex-row items-center gap-6">
                    <div className="flex-shrink-0">
                      <div className="w-24 h-24 rounded-full bg-slate-200 overflow-hidden flex items-center justify-center">
                        {w.photoUrl ? (
                          <img src={w.photoUrl} alt={w.womanName} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-lg font-semibold text-slate-700">
                            {w.womanName.split(" ").map((n) => n[0]).join("")}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex-1 grid grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-4">
                      <InfoItem label="Name" value={w.womanName} />
                      <InfoItem label="Age" value={`${age} yrs`} />
                      <InfoItem label="Hospital No" value={w.hospitalNo || "-"} />
                      <InfoItem label="DOB" value={formattedDOB} />
                      <InfoItem label="Blood Group" value={w.bloodGroup || "-"} />
                      <InfoItem label="Occupation" value={w.occupation || "-"} />
                    </div>
                  </div>

                  {/* Bottom Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card title="Contact Information" icon="mdi:card-account-phone">
                      <div className="space-y-2">
                        <InfoItem label="Phone" value={w.phonePrimary || "-"} />
                        <InfoItem label="WhatsApp" value={w.whatsappNo || "-"} />
                        <InfoItem label="Email" value={w.email || "-"} />
                        <InfoItem
                          label="Address"
                          value={
                            [w.addressLine1, w.addressLine2, w.city, w.state, w.country]
                              .filter(Boolean)
                              .join(", ") || "-"
                          }
                        />
                      </div>
                    </Card>

                    <Card title="Husband Information" icon="mdi:account-male">
                      <div className="space-y-2">
                        <InfoItem label="Name" value={w.husbandName || "-"} />
                        <InfoItem label="Occupation" value={w.husbandOccupation || "-"} />
                        <InfoItem label="Blood Group" value={w.husbandBloodGroup || "-"} />
                      </div>
                    </Card>

                    <Card title="Medical & Pregnancy Info" icon="mdi:medical-bag">
                      <div className="space-y-2">
                        <InfoItem label="Pregnancy Status" value={w.pregnancyStatus || "-"} />
                        <InfoItem label="Allergies" value={w.allergies || "No known allergies"} />
                        <InfoItem label="Plan of Management" value={w.planOfManagement || "-"} />
                      </div>
                    </Card>

                    <Card title="Risk Factors & Notes" icon="mdi:alert">
                      <div className="space-y-2">
                        <InfoItem label="Registered Risk Factors" value={w.regRiskFactors || "-"} />
                        <InfoItem label="Woman All Risks" value={w.womanAllRisks || "-"} />
                        <InfoItem label="Comments" value={w.basicComments || "-"} />
                      </div>
                    </Card>

                    <Card title="Emergency Contact" icon="mdi:card-account-phone">
                      <div className="space-y-2">
                        <InfoItem label="Name" value={w.emergencyContactName || "-"} />
                        <InfoItem label="Phone" value={w.emergencyContactNo || "-"} />
                        <InfoItem label="Relationship" value={w.emergencyRelationship || "-"} />
                      </div>
                    </Card>
                  </div>
                </div>
              </main>
            </div>
          );
        }}
      </Observer>
    </WomanProfileContext.Provider>
  );
}
