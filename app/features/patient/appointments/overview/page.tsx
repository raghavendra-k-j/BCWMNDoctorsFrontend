import React, { useRef } from "react";
import { useParams } from "react-router-dom";
import AppointmentOverviewView from "./view";
import { ApptDetailsContext, useApptDetailsStore } from "../details/context";
import { ApptDetailsStore } from "../details/store"; // make sure you export your store here
import { AppointmentOverviewContext } from "./context";
import { AppointmentOverviewStore } from "./store";
import { useSessionStore } from "@/features/session/context";

export default function AppointmentOverviewPage() {
  const detailsStore = useApptDetailsStore();
  const sessionStore = useSessionStore();
  const overviewStoreRef = useRef<AppointmentOverviewStore | null>(null);
  if(!overviewStoreRef.current) {
    overviewStoreRef.current = new AppointmentOverviewStore({
        sessionStore: sessionStore,
        detailsStore: detailsStore
    });
  }
  const overviewStore  = overviewStoreRef.current;

  return (
    <AppointmentOverviewContext.Provider value={overviewStore}>
      <AppointmentOverviewView />
    </AppointmentOverviewContext.Provider>
  );
}
