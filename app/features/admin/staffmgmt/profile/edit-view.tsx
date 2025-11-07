import { AdminFixedContainer, AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { AdminSubAppBar, AdminSubAppBarActions, AdminSubAppBarTitle } from "@/features/shared/components/admin-containers/admin-subappbar";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { Button } from "@/ui/components/button";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useStaffDetailsStore } from "../details/context";
import { StaffUpsertStore } from "../upsert-staff/store";
import { StaffUpsertForm } from "../upsert-staff/view";


export function StaffProfileEditView() {
  const staffDetailsStore = useStaffDetailsStore();
  const upsertStoreRef = useRef<StaffUpsertStore | null>(null);

  if (!upsertStoreRef.current) {
    upsertStoreRef.current = new StaffUpsertStore({
      staffDetails: staffDetailsStore.staffDetails,
      onLoadInitData: (staffDetails) => {
        if (staffDetails != null) {
          staffDetailsStore.updateStaffDetails(staffDetails);
        }
      },
    });
  }
  const upsertStore = upsertStoreRef.current;

  useEffect(() => {
    if (upsertStore.initDataLoadState.isInit) {
      upsertStore.loadInitData();
    }
  }, []);


  return (
    <Observer>
      {() => (
        <AdminFixedContainer>
          <AdminSubAppBar>
            <AdminSubAppBarTitle>Edit Profile</AdminSubAppBarTitle>
            <AdminSubAppBarActions>
              <Button
                size="sm"
                variant="outline"
                onClick={() => staffDetailsStore.enterViewMode()}
              >
                Cancel
              </Button>
              <Observer>
                {() => (<Button
                  loading={upsertStore.saveState.isLoading}
                  size="sm"
                  onClick={() => upsertStore.saveUserDetails()}
                >
                  Save
                </Button>)}
              </Observer>
            </AdminSubAppBarActions>
          </AdminSubAppBar>
          <AdminScrollableContainer>
            <Observer>
              {() => {
                if (upsertStore.initDataLoadState.isLoaded) {
                  return (
                    <StaffUpsertForm
                      store={upsertStoreRef.current!}
                      staffDetails={staffDetailsStore.staffDetails}
                    />
                  );
                } else if (upsertStore.initDataLoadState.isError) {
                  return (
                    <AdminPageError
                      appError={upsertStore.initDataLoadState.error}
                      onRetry={() => upsertStore.loadInitData()}
                    />
                  );
                } else if (upsertStore.initDataLoadState.isLoading) {
                  return <AdminPageLoader />;
                }
                return null;
              }}
            </Observer>
          </AdminScrollableContainer>
        </AdminFixedContainer>
      )}
    </Observer>
  );
}
