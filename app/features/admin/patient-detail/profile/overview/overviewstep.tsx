// src/features/overview/components/OverviewStep.tsx
import React, { useEffect, useRef } from "react";
import { Observer, observer } from "mobx-react-lite";
import { Calendar, FileText } from "lucide-react";
// import Patient_details_profile_card from "../patient-details-profile-card/page";
import {
  DetailPanelCard,
  DetailPanelHeader,
  DetailPanelTitle,
} from "@/features/shared/components/card/detail-panel-card";
import { OverviewStore } from "./store";
import { useParams } from "react-router";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { OverviewContext, useOverviewStore } from "./context";
import PatientProfileCard from "../patient-profile-card/patient-profile-card";

export function OverviewProvider({ children }: { children: React.ReactNode }) {
  const storeRef = useRef<OverviewStore | null>(null);
  if (!storeRef.current) {
    storeRef.current = new OverviewStore();
  }

  return (
    <OverviewContext.Provider value={storeRef.current}>
      {children}
    </OverviewContext.Provider>
  );
}

function OverviewStepInner() {
  const someStore = useOverviewStore();

  const params = useParams();
  const patientIdStr = params.patientId;
  const patientId = Number(patientIdStr);

  const storeRef = useRef<OverviewStore | null>(null);
  if (storeRef.current == null) {
    storeRef.current = new OverviewStore();
  }
  const store = storeRef.current;

  useEffect(() => {
    if (store.patientDetailState.isInit) {
      store.loadMockData();
    }
  }, [store]);

  const {
    ancTimeline,
    ancVisitRisks,
    latestVisit,
    latestRisk,
    lastAncSummary,
  } = store;

  return (
    <OverviewContext.Provider value={store}>
      <div className="h-[590px] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-100">
        <div className="grid grid-cols-1 lg:grid-cols-8 gap-4 p-4">
          {/* LEFT */}
          <div className="lg:col-span-6 flex flex-col gap-4">
            {/* <Patient_details_profile_card></Patient_details_profile_card> */}
            <PatientProfileCard></PatientProfileCard>
            {/* Risks Table */}

            <SomeCOmponent />

            <DetailPanelCard>
              <div className="p-4">
                <h2 className="text-destructive font-semibold mb-3">
                  All Identified Risks
                </h2>
                <div className="overflow-hidden">
                  <table className="min-w-full text-sm">
                    <thead className="bg-gray-100 text-left">
                      <tr>
                        <th className="p-2 w-1/6 font-semibold text-gray-700">
                          Date
                        </th>
                        <th className="p-2 w-1/3 font-semibold text-gray-700">
                          Risks
                        </th>
                        <th className="p-2 w-1/2 font-semibold text-gray-700">
                          Plan of Management
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {ancVisitRisks.map((r, idx) => (
                        <tr key={idx}>
                          <td
                            className="p-2 text-sm text-default 
                           align-top"
                          >
                            {r.date}
                          </td>
                          <td className="p-2 text-sm text-default align-top ">
                            {r.risk}
                            <div className="text-sm text-default mt-1">
                              {r.details}
                            </div>
                          </td>
                          <td className="p-2 align-top text-sm text-default">
                            {r.plan}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </DetailPanelCard>

            <DetailPanelCard>
              <DetailPanelHeader>
                <DetailPanelTitle>Last ANC Summary</DetailPanelTitle>
              </DetailPanelHeader>
              {/* ANC Summary */}
              <div className="p-4">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-y-2 text-sm">
                  {lastAncSummary.map((summary, index) => {
                    return (
                      <>
                        <div>
                          <p className="text-sm font-medium block text-secondary">
                            Visit Date
                          </p>
                          <p className="text-base text-default ">
                            {summary.date}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm font-medium block text-secondary">
                            Visit Type
                          </p>
                          <p className="text-base text-default ">Triage</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium block text-secondary">
                            Weight
                          </p>
                          <p className="text-base text-default ">
                            {summary.weight}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm font-medium block text-secondary">
                            BP
                          </p>
                          <p className="text-base text-default ">
                            {summary.bp}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm font-medium block text-secondary">
                            Pulse
                          </p>
                          <p className="text-base text-default ">
                            {summary.pulse}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm font-medium block text-secondary">
                            SFH
                          </p>
                          <p className="text-base text-default ">
                            {summary.sfh}
                          </p>
                        </div>
                      </>
                    );
                  })}
                </div>
                <div className="grid grid-cols-2 md:grid-cols-2 gap-y-2 text-sm text-gray-700">
                  <div className="mt-4 text-sm text-gray-700">
                    <p className="text-sm font-medium block text-secondary">
                      Complaints by Patient
                    </p>
                    <p className="text-base text-default">
                      Too much vomiting and stomach pain.
                    </p>
                  </div>
                  <div className="mt-2 text-sm text-secondary">
                    <p className="text-sm font-medium block text-secondary">
                      Risks Noted
                    </p>
                    <p className="text-base text-default">{latestRisk?.risk}</p>
                  </div>
                </div>
              </div>
            </DetailPanelCard>

            <DetailPanelCard>
              {/* Reports */}
              <DetailPanelHeader>
                <DetailPanelTitle>Scans & Test Reports</DetailPanelTitle>
              </DetailPanelHeader>
              {/* <a href="#" className="text-sm text-blue-600 hover:underline">
                View Report
              </a> */}
              <div className="p-4 flex items-center gap-2 text-sm">
                <FileText className="w-4 h-4 text-gray-500" />
                <span
                  className="text-base text-default 
                  "
                >
                  Ultrasound - 1st Trimester
                </span>
              </div>
            </DetailPanelCard>
          </div>

          {/* RIGHT — Timeline */}
          <div className="lg:col-span-2">
            <DetailPanelCard>
              <div className="">
                <div className="">
                  <DetailPanelHeader>
                    <DetailPanelTitle>ANC Timeline</DetailPanelTitle>
                  </DetailPanelHeader>
                  {/* <a href="#" className="text-sm text-blue-600 hover:underline">
                    View
                  </a> */}
                </div>
                <div className="space-y-4 p-4">
                  {ancTimeline.map((item, idx) => (
                    <div key={idx} className="flex items-start gap-3">
                      <div className="pt-1">
                        <Calendar className="w-5 h-5 text-blue-600" />
                      </div>
                      <div className="text-secondary flex-1 border-l-2 border-gray-200 pl-3">
                        <p className="text-sm font-semibold ">{item.date}</p>
                        <p className="text-xs  mb-1">
                          Gestational Age: {item.ga}
                        </p>
                        <div className="text-xs space-y-0.5">
                          <p>
                            Weight: {item.weight} | BP: {item.bp}
                          </p>
                          <p>
                            Pulse: {item.pulse} | SFH: {item.sfh}
                          </p>
                        </div>
                        <span className="inline-block mt-1 text-xs text-destructive bg-red-100 px-2 py-0.5 rounded">
                          Risk Noted
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </DetailPanelCard>
          </div>
        </div>
      </div>
    </OverviewContext.Provider>
  );
}

function SomeCOmponent() {
  const store = useOverviewStore();
  return (
    <Observer>
      {() => {
        if (store.patientDetailState.isError) {
          return (
            <AdminPageError
              appError={store.patientDetailState.error}
              onRetry={() => {}}
            />
          );
        }
        return null;
      }}
    </Observer>
  );
}

function OverviewStep() {
  return (
    <OverviewProvider>
      <OverviewStepInner />
    </OverviewProvider>
  );
}

export default observer(OverviewStep);
