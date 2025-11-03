import React, { useEffect, useRef } from "react";  
import { Observer } from "mobx-react-lite";
import { Icon } from "@iconify/react";
import { WomanProfileStore } from "./store";
import { calculateAge } from "../utils/dateutils";
import { formatDate, formatTime } from "@/core/utils/date-fmt";
import { WomanProfileContext } from "./context";

export default function WomanProfilePage() {
  const storeRef = useRef<WomanProfileStore | null>(null);
  
  if (!storeRef.current) {
    storeRef.current = new WomanProfileStore();
  }
  const store = storeRef.current;

  useEffect(() => {
    store.fetchWomanProfile("sarah.johnson@example.com");
  }, [store]);

  return (
    <WomanProfileContext.Provider value={storeRef.current}>
      <Observer>
        {() => {
          // ✅ FIXED: Full-screen loading spinner
          if (store.loading) {
            return (
              <div className="h-screen w-screen bg-slate-50 flex justify-center items-center">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-600 mx-auto mb-3"></div>
                  <p className="text-slate-600 text-sm font-medium">
                    Loading woman profile...
                  </p>
                </div>
              </div>
            );
          }

          if (store.error || !store.woman) {
            return (
              <div className="min-h-screen bg-slate-50 flex flex-col">
                <div className="flex-1 flex justify-center items-center">
                  <div className="text-center text-red-600 bg-red-50 rounded-lg p-6 max-w-md border border-red-100">
                    <Icon
                      icon="mdi:alert-circle-outline"
                      className="text-2xl mx-auto mb-3"
                    />
                    <h3 className="text-lg font-semibold mb-1">
                      Unable to Load Profile
                    </h3>
                    <p className="text-sm">
                      {store.error || "Woman data not available"}
                    </p>
                  </div>
                </div>
              </div>
            );
          }

          const w = store.woman;
          const formattedDOB = w.dob ? formatDate(new Date(w.dob)) : "-";
          const age = w.dob ? calculateAge(w.dob) : w.age ?? "-";
          const lastUpdatedDate = formatDate(new Date(w.updatedAt ?? Date.now()));
          const lastUpdatedTime = formatTime(new Date(w.updatedAt ?? Date.now()));

          // Reusable Subcomponents (matching PatientProfilePage structure)
          const SectionCard: React.FC<{
            children: React.ReactNode;
            className?: string;
            title?: string;
            icon?: string;
          }> = ({ children, className = "", title, icon }) => (
            <div
              className={`bg-white rounded-lg border border-slate-200 p-4 ${className}`}
            >
              {title && (
                <div className="flex items-center gap-2 mb-3">
                  {icon && (
                    <Icon icon={icon} className="text-slate-600 text-sm" />
                  )}
                  <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wide">
                    {title}
                  </h3>
                </div>
              )}
              {children}
            </div>
          );

          const InfoRow: React.FC<{
            label: string;
            value: React.ReactNode;
            className?: string;
          }> = ({ label, value, className = "" }) => (
            <div className={`flex items-start py-2 ${className}`}>
              <span className="text-sm font-medium text-slate-600 w-24 flex-shrink-0">
                {label}
              </span>
              <span className="text-sm text-slate-900 flex-1 break-words">
                {value}
              </span>
            </div>
          );

          const Tag: React.FC<{ children: string; className?: string }> = ({
            children,
            className = "",
          }) => (
            <span
              className={`inline-block px-2.5 py-1 text-xs font-medium rounded border ${className}`}
            >
              {children}
            </span>
          );

          return (
            <div className="h-full w-full bg-slate-50 font-inter flex flex-col">
              {/* Main content area */}
              <main className="flex-1 overflow-y-auto">
                {/* Full width on mobile, centered and limited on larger screens */}
                <div className="w-full px-3 sm:px-4 md:max-w-6xl md:mx-auto py-6">
                  {/* Header */}
                  <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
                    <div>
                      <h1 className="text-2xl font-bold text-slate-900">
                        Woman Profile
                      </h1>
                      <p className="text-slate-600 text-sm mt-1">
                        Medical record and pregnancy history
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-slate-500 font-medium">
                        Woman ID
                      </div>
                      <div className="text-sm font-mono text-slate-900 font-semibold">
                        {w.womanId}
                      </div>
                    </div>
                  </div>

                  {/* Main Grid */}
                  <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 w-full">
                    {/* Left Column */}
                    <div className="lg:col-span-1 space-y-4">
                      <SectionCard
                        title="Woman Information"
                        icon="mdi:account-outline"
                      >
                        <div className="text-center mb-4">
                          <div className="w-16 h-16 bg-gradient-to-br from-slate-600 to-slate-800 rounded-full flex items-center justify-center mx-auto mb-3">
                            {w.photoUrl ? (
                              <img 
                                src={w.photoUrl} 
                                alt={w.womanName}
                                className="w-full h-full rounded-full object-cover"
                              />
                            ) : (
                              <span className="text-white font-semibold text-lg">
                                {w.womanName.split(' ').map(n => n[0]).join('')}
                              </span>
                            )}
                          </div>
                          <h2 className="font-semibold text-slate-900 text-lg">
                            {w.womanName}
                          </h2>
                          <p className="text-slate-600 text-sm mt-1">
                            {age} years
                          </p>
                          {w.hospitalNo && (
                            <p className="text-slate-500 text-xs mt-1">
                              Hospital No: {w.hospitalNo}
                            </p>
                          )}
                        </div>

                        <div className="space-y-0">
                          <InfoRow label="DOB" value={formattedDOB} />
                          <InfoRow label="Occupation" value={w.occupation || "-"} />
                          <InfoRow 
                            label="Blood Group" 
                            value={
                              w.bloodGroup ? 
                                `${w.bloodGroup}${w.bloodRhFactor ? ` / Rh ${w.bloodRhFactor}` : ''}` 
                                : "-"
                            } 
                          />
                        </div>
                      </SectionCard>

                      <SectionCard
                        title="Contact Information"
                        icon="mdi:card-account-phone"
                      >
                        <div className="space-y-0">
                          <InfoRow label="Phone" value={w.phonePrimary || "-"} />
                          <InfoRow label="WhatsApp" value={w.whatsappNo || "-"} />
                          <InfoRow
                            label="Email"
                            value={
                              <span className="break-all">
                                {w.email || "-"}
                              </span>
                            }
                          />
                          <div className="py-2">
                            <div className="text-sm font-medium text-slate-600 mb-1">
                              Address
                            </div>
                            <div className="text-sm text-slate-900 leading-relaxed">
                              {[w.addressLine1, w.addressLine2, w.city, w.state, w.country]
                                .filter(Boolean)
                                .join(", ") || "-"}
                            </div>
                          </div>
                        </div>
                      </SectionCard>
                    </div>

                    {/* Right Column */}
                    <div className="lg:col-span-3">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                        <SectionCard
                          title="Allergies"
                          icon="mdi:alert-circle"
                          className="md:col-span-1"
                        >
                          <p className="text-sm text-slate-900 leading-relaxed min-h-[60px]">
                            {w.allergies || "No known allergies"}
                          </p>
                        </SectionCard>

                        <SectionCard
                          title="Risk Factors"
                          icon="mdi:clipboard-alert"
                          className="md:col-span-1"
                        >
                          <p className="text-sm text-slate-900 leading-relaxed min-h-[60px]">
                            {w.regRiskFactors || "No significant risk factors"}
                          </p>
                        </SectionCard>

                        <SectionCard
                          title="Pregnancy Status"
                          icon="mdi:clipboard-check"
                          className="md:col-span-1"
                        >
                          <p className="text-sm text-slate-900 leading-relaxed min-h-[60px]">
                            {w.pregnancyStatus ? `Status: ${w.pregnancyStatus}` : "Not specified"}
                          </p>
                        </SectionCard>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-4">
                          <SectionCard title="Plan of Management" icon="mdi:medical-bag">
                            <p className="text-sm text-slate-900 leading-relaxed">
                              {w.planOfManagement || "No specific management plan documented"}
                            </p>
                          </SectionCard>

                          <SectionCard title="Woman Risks" icon="mdi:alert">
                            <div className="flex flex-wrap gap-2">
                              {w.womanAllRisks ? (
                                <Tag className="bg-orange-50 text-orange-700 border-orange-200">
                                  {w.womanAllRisks}
                                </Tag>
                              ) : (
                                <span className="text-sm text-slate-500">No risks identified</span>
                              )}
                            </div>
                          </SectionCard>
                          
                          <SectionCard
                            title="Husband Information"
                            icon="mdi:account-male"
                          >
                            <div className="space-y-0">
                              <InfoRow label="Name" value={w.husbandName || "-"} />
                              <InfoRow label="Occupation" value={w.husbandOccupation || "-"} />
                            </div>
                          </SectionCard>
                        </div>

                        <div className="space-y-4">
                          <SectionCard title="Additional Information" icon="mdi:information">
                            <div className="space-y-3">
                              {w.basicComments && (
                                <div>
                                  <div className="text-sm font-medium text-slate-600 mb-1">
                                    Comments
                                  </div>
                                  <p className="text-sm text-slate-900 leading-relaxed">
                                    {w.basicComments}
                                  </p>
                                </div>
                              )}
                              
                              {w.husbandBloodGroup && (
                                <div>
                                  <div className="text-sm font-medium text-slate-600 mb-1">
                                    Husband Blood Group
                                  </div>
                                  <p className="text-sm text-slate-900">
                                    {w.husbandBloodGroup}
                                  </p>
                                </div>
                              )}
                            </div>
                          </SectionCard>

                          <SectionCard
                            title="Emergency Contact"
                            icon="mdi:card-account-phone"
                          >
                            <div className="space-y-0">
                              <InfoRow label="Name" value={w.emergencyContactName || "-"} />
                              <InfoRow label="Phone" value={w.emergencyContactNo || "-"} />
                              <InfoRow label="Relationship" value={w.emergencyRelationship || "-"} />
                            </div>
                          </SectionCard>
                        </div>
                      </div>
                    </div>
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