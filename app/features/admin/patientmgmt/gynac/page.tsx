import { logger } from "@/core/utils/logger";
import { useAppStore } from "@/features/app-shell/context";
import { PageForbidden } from "@/features/common/shared/components/page-forbidden";
import { useSessionStore } from "@/features/session/context";
import { AdminMain } from "@/features/shared/components/admin-containers/admin-main";
import { DataTableContainer } from "@/features/shared/components/containers/data-table-container";
import { canViewGynaeVisit } from "@/features/shared/permissions/patient-permissions";
import { buildGynecologyRecordsAddRoute, buildGynecologyRecordsEditRoute } from "@/features/shared/routes/admin-routes";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { useNavigate, useParams } from "react-router";
import { VisitListContext, useVisitListStore } from "./context";
import GynacAdd from "./gynaecological-visit-form/components/add-gynac";
import GynacEdit from "./gynaecological-visit-form/components/edit-gynac";
import { Header } from "./header";
import { VisitListStore } from "./store";
import { VisitTable } from "./visit-table";


// DoctorAncListPage: Entry point for the Gynac page
export default function DoctorAncListPage() {
  const navigate = useNavigate();
  const sessionStore = useSessionStore();
  const appStore = useAppStore();
  const { patientId } = useParams();

  // Check Permission
  const hasViewPermission = sessionStore.currentUser.isPatient ||(sessionStore.currentUser.isStaff && canViewGynaeVisit(sessionStore.adminUser.sessionRole));
  if (!hasViewPermission) {
    return (
      <AdminMain scrollable centered>
        <PageForbidden />
      </AdminMain>
    );
  }

  // Store Initialization
  const store = useMemo(() => new VisitListStore({ navigate, sessionStore, appStore }),[]);

  // Load Data
  useEffect(() => {
    logger.info("Gynac page mounted");
    store.loadAppointments(patientId);
  }, [store, patientId]);

  return (
    <VisitListContext.Provider value={store}>
      <Observer>{() => <GynacPageContent patientId={patientId} />}</Observer>
    </VisitListContext.Provider>
  );
}

// GynacPageContent: Main content of the Gynac page
// Decides whether to show the form or the list
function GynacPageContent({ patientId }: { patientId: string | undefined }) {
  const store = useVisitListStore();

  logger.info("Gynac page render", {
    showAncAdd: store.showAncAdd,
    isLoaded: store.appointmentsState.isLoaded,
    isLoading: store.appointmentsState.isLoading,
    isError: store.appointmentsState.isError,
    itemCount: store.appointmentsState.value?.length,
  });

  return (
    <AdminMain asChild>
      <div className="flex flex-col h-full">
        {store.showAncAdd ? (
          <GynacFormView />
        ) : (
          <GynacListView patientId={patientId} />
        )}
      </div>
    </AdminMain>
  );
}

// GynacFormView: Shows either the Add or Edit form
function GynacFormView() {
  const store = useVisitListStore();
  const onBack = () => store.closeAncAdd();
  if (store.editData) {
    return <GynacEdit editData={store.editData} onBack={onBack} />;
  }
  return <GynacAdd onBack={onBack} />;
}


// GynacListView: Shows the list of visits
function GynacListView({ patientId }: { patientId: string | undefined }) {
  const navigate = useNavigate();

  return (
    <>
      <Header />
      <DataTableContainer>
        <VisitTable
          store={useVisitListStore() as any}
          mode="admin"
          onEdit={(id) =>
            navigate(buildGynecologyRecordsEditRoute(patientId!, id.toString()))
          }
          onFollowUp={(id) =>
            navigate(
              `${buildGynecologyRecordsAddRoute(patientId!)}?visitCategory=Follow-up&parentVisitId=${id}`
            )
          }
          onTriage={(id) =>
            navigate(
              `${buildGynecologyRecordsAddRoute(patientId!)}?visitCategory=Triage&parentVisitId=${id}`
            )
          }
        />
      </DataTableContainer>
    </>
  );
}