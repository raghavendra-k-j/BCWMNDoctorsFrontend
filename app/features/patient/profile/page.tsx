import React, { useEffect, useRef } from "react";
import { Observer } from "mobx-react-lite";
import { PatientProfileContext } from "./context";
import { PatientProfileStore } from "./store";
import { Icon } from "@iconify/react";
import { calculateAge } from "../utils/dateutils";
import "@/styles/globals.css";
import { formatDate, formatTime } from "@/core/utils/date-fmt";

export default function PatientProfilePage() {
  const storeRef = useRef<PatientProfileStore | null>(null);
  if (!storeRef.current) {
    storeRef.current = new PatientProfileStore();
  }

  const store = storeRef.current;

  useEffect(() => {
    store.fetchPatientProfile("sarah.johnson@example.com");
  }, [store]);

  return (
    <PatientProfileContext.Provider value={store}>
      <Observer>
        {() => {
          if (store.loading) {
            return (
              <div className="min-h-screen bg-slate-50 flex flex-col">
                <div className="flex-1 flex justify-center items-center">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-600 mx-auto mb-3"></div>
                    <p className="text-slate-600 text-sm font-medium">
                      Loading patient profile...
                    </p>
                  </div>
                </div>
              </div>
            );
          }

          if (store.error || !store.patient) {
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
                      {store.error || "Patient data not available"}
                    </p>
                  </div>
                </div>
              </div>
            );
          }

          const patient = store.patient;
          const {
            personalInfo,
            contactDetails,
            medicalHistory,
            emergencyContact,
            patientId,
          } = patient;
          const age = calculateAge(personalInfo.dateOfBirth);

          const formattedDOB = formatDate(new Date(personalInfo.dateOfBirth));
          const lastUpdatedDate = formatDate(new Date());
          const lastUpdatedTime = formatTime(new Date());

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
                        Patient Profile
                      </h1>
                      <p className="text-slate-600 text-sm mt-1">
                        Medical record and history
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-slate-500 font-medium">
                        Patient ID
                      </div>
                      <div className="text-sm font-mono text-slate-900 font-semibold">
                        {patientId}
                      </div>
                    </div>
                  </div>

                  {/* Main Grid */}
                  <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 w-full">
                    {/* Left Column */}
                    <div className="lg:col-span-1 space-y-4">
                      <SectionCard
                        title="Patient Information"
                        icon="mdi:account-outline"
                      >
                        <div className="text-center mb-4">
                          <div className="w-16 h-16 bg-gradient-to-br from-slate-600 to-slate-800 rounded-full flex items-center justify-center mx-auto mb-3">
                            <span className="text-white font-semibold text-lg">
                              {personalInfo.firstName[0]}
                              {personalInfo.lastName[0]}
                            </span>
                          </div>
                          <h2 className="font-semibold text-slate-900 text-lg">
                            {personalInfo.firstName} {personalInfo.lastName}
                          </h2>
                          <p className="text-slate-600 text-sm mt-1">
                            {age} years
                          </p>
                        </div>

                        <div className="space-y-0">
                          <InfoRow label="DOB" value={formattedDOB} />
                          <InfoRow label="Phone" value={contactDetails.phone} />
                          <InfoRow
                            label="Email"
                            value={
                              <span className="break-all">
                                {contactDetails.email}
                              </span>
                            }
                          />
                          <div className="py-2">
                            <div className="text-sm font-medium text-slate-600 mb-1">
                              Address
                            </div>
                            <div className="text-sm text-slate-900 leading-relaxed">
                              {contactDetails.address.street}
                              <br />
                              {contactDetails.address.city},{" "}
                              {contactDetails.address.state}{" "}
                              {contactDetails.address.zipCode}
                            </div>
                          </div>
                        </div>
                      </SectionCard>

                      <SectionCard
                        title="Emergency Contact"
                        icon="mdi:card-account-phone"
                      >
                        <div className="space-y-0">
                          <InfoRow
                            label="Name"
                            value={emergencyContact.name}
                          />
                          <InfoRow
                            label="Phone"
                            value={emergencyContact.phone}
                          />
                        </div>
                      </SectionCard>
                    </div>

                    {/* Right Column */}
                    <div className="lg:col-span-3">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                        <SectionCard
                          title="Chief Complaint"
                          icon="mdi:clipboard-alert"
                          className="md:col-span-1"
                        >
                          <p className="text-sm text-slate-900 leading-relaxed min-h-[60px]">
                            {medicalHistory.chiefComplaint}
                          </p>
                        </SectionCard>

                        <SectionCard
                          title="Present Illness"
                          icon="mdi:clipboard-text"
                          className="md:col-span-1"
                        >
                          <p className="text-sm text-slate-900 leading-relaxed min-h-[60px]">
                            {medicalHistory.historyOfPresentIllness}
                          </p>
                        </SectionCard>

                        <SectionCard
                          title="System Review"
                          icon="mdi:clipboard-check"
                          className="md:col-span-1"
                        >
                          <p className="text-sm text-slate-900 leading-relaxed min-h-[60px]">
                            {medicalHistory.systemReview}
                          </p>
                        </SectionCard>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-4">
                          <SectionCard title="Medical History" icon="mdi:medical-bag">
                            <div className="flex flex-wrap gap-2">
                              {medicalHistory.pastMedicalHistory?.map(
                                (item, idx) => (
                                  <Tag
                                    key={idx}
                                    className="bg-blue-50 text-blue-700 border-blue-200"
                                  >
                                    {item}
                                  </Tag>
                                )
                              )}
                            </div>
                          </SectionCard>

                          <SectionCard title="Medications" icon="mdi:pill">
                            <div className="flex flex-wrap gap-2">
                              {medicalHistory.medications?.map((item, idx) => (
                                <Tag
                                  key={idx}
                                  className="bg-green-50 text-green-700 border-green-200"
                                >
                                  {item}
                                </Tag>
                              ))}
                            </div>
                          </SectionCard>

                          <SectionCard
                            title="Family History"
                            icon="mdi:home-heart"
                          >
                            <p className="text-sm text-slate-900 leading-relaxed">
                              {medicalHistory.familyHistory}
                            </p>
                          </SectionCard>
                        </div>

                        <div className="space-y-4">
                          <SectionCard title="Surgical History" icon="mdi:scalpel">
                            <div className="flex flex-wrap gap-2">
                              {medicalHistory.pastSurgicalHistory?.map(
                                (item, idx) => (
                                  <Tag
                                    key={idx}
                                    className="bg-purple-50 text-purple-700 border-purple-200"
                                  >
                                    {item}
                                  </Tag>
                                )
                              )}
                            </div>
                          </SectionCard>

                          <SectionCard title="Allergies" icon="mdi:alert-circle">
                            <div className="flex flex-wrap gap-2">
                              {medicalHistory.allergies?.map((item, idx) => (
                                <Tag
                                  key={idx}
                                  className="bg-red-50 text-red-700 border-red-200"
                                >
                                  {item}
                                </Tag>
                              ))}
                            </div>
                          </SectionCard>

                          <SectionCard
                            title="Social History"
                            icon="mdi:account-group"
                          >
                            <p className="text-sm text-slate-900 leading-relaxed">
                              {medicalHistory.socialHistory}
                            </p>
                          </SectionCard>

                          <SectionCard
                            title="Obstetric History"
                            icon="mdi:human-female"
                          >
                            <p className="text-sm text-slate-900 leading-relaxed">
                              {medicalHistory.obstetricGynacHistory}
                            </p>
                          </SectionCard>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Footer (optional) */}
                  {/* <div className="mt-6 text-center">
                    <div className="text-xs text-slate-500 font-medium">
                      Last updated: {lastUpdatedDate} at {lastUpdatedTime} | Electronic Health Record System
                    </div>
                  </div> */}
                </div>
              </main>
            </div>
          );
        }}
      </Observer>
    </PatientProfileContext.Provider>
  );
}
