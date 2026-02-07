
import { AdminFixedMain, AdminMain } from "@/features/shared/components/admin-containers/admin-main";
import { DataTableContainer } from "@/features/shared/components/containers/data-table-container";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo, useRef } from "react";
import { useNavigate, useParams } from "react-router";
import { VisitListContext, useVisitListStore } from "./context";
import { useSessionStore } from "@/features/session/context";
import { useAppStore } from "@/features/app-shell/context";
import { Header } from "./header";
import { VisitListStore, type VisitItem } from "./store";
import { VisitTable } from "./visit-table";
import GynacAdd from "./gynaecological-visit-form/components/add-gynac";
import GynacEdit from "./gynaecological-visit-form/components/edit-gynac";
import { buildGynecologyRecordsEditRoute, buildGynecologyRecordsAddRoute } from "@/features/shared/routes/admin-routes";
import { canViewGynaeVisit } from "@/features/shared/permissions/patient-permissions";
import { AdminPageForbidden } from "@/features/shared/components/states/admin-page-forbidden";
import { ActiveMeetingProvider } from "../active-meeting/context";
import { ActiveMeetingLayout } from "../active-meeting/layout";

export default function DoctorAncListPage() {
  const storeRef = useRef<VisitListStore | null>(null);
  const navigate = useNavigate();
  const sessionStore = useSessionStore();
  const appStore = useAppStore();


  if (!storeRef.current) {
    storeRef.current = new VisitListStore({ navigate, sessionStore, appStore });
  }

  return (
    <VisitListContext.Provider value={storeRef.current}>
        <PageInner />
    </VisitListContext.Provider>
  );
}

function PageInner() {
  const store = useVisitListStore();
  const { patientId } = useParams();
  const sessionStore = useSessionStore();

  if (!canViewGynaeVisit(sessionStore.adminUser.sessionRole)) {
    return (
      <AdminMain scrollable={true} centered={true}>
        <AdminPageForbidden />
      </AdminMain>
    );
  }

  useEffect(() => {
    console.log("Gynac PageInner mounted");
    store.loadAppointments(patientId);
  }, [store, patientId]);

  console.log("Gynac PageInner render", {
    showAncAdd: store.showAncAdd,
    isLoaded: store.appointmentsState.isLoaded,
    isLoading: store.appointmentsState.isLoading,
    isError: store.appointmentsState.isError,
    itemCount: store.appointmentsState.value?.length
  });
  const navigate = useNavigate();

  return (
    <Observer>
      {() => (
        <AdminFixedMain asChild>
          <div className="flex flex-col h-full">
            {store.showAncAdd ? (
              store.editData ? (
                <GynacEdit
                  editData={store.editData}
                  onBack={() => store.closeAncAdd()}
                />
              ) : (
                <GynacAdd onBack={() => store.closeAncAdd()} />
              )
            ) : (
              <>
                <Header />
                <DataTableContainer>
                  <VisitTable
                    store={store as any}
                    mode="admin"
                    onEdit={(id) => navigate(buildGynecologyRecordsEditRoute(patientId!, id.toString()))}
                    onFollowUp={() => navigate(`${buildGynecologyRecordsAddRoute(patientId!)}?visitCategory=Follow-up`)}
                    onTriage={() => navigate(`${buildGynecologyRecordsAddRoute(patientId!)}?visitCategory=Triage`)}
                  />
                </DataTableContainer>
              </>
            )}
          </div>
        </AdminFixedMain>
      )}
    </Observer>
  );
}