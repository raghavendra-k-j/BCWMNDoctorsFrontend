import { AdminFixedContainer, AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { AdminSubAppBar, AdminSubAppBarActions, AdminSubAppBarTitle } from "@/features/shared/components/admin-containers/admin-subappbar";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { commonNamespace, staffManagementNamespace } from '@/i18n/namespaces';
import { Button } from "@/ui/components/button";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useTranslation } from 'react-i18next';
import { useTranslation } from 'react-i18next';
import { useStaffDetailsStore } from "../details/context";
import { StaffUpsertStore } from "../upsert/store";
import { StaffUpsertForm } from "../upsert/view";
import { useStaffProfileStore } from "./store";


export function StaffProfileEditView() {
  const staffDetailsStore = useStaffDetailsStore();
  const staffProfileStore = useStaffProfileStore();
  const upsertStoreRef = useRef<StaffUpsertStore | null>(null);
  const { t } = useTranslation([staffManagementNamespace, commonNamespace]);

  const { t } = useTranslation([staffMgmtNamespace, staffManagementNamespace, commonNamespace]);
  if (!upsertStoreRef.current) {
    upsertStoreRef.current = new StaffUpsertStore({
      staffDetails: staffDetailsStore.staffDetails,
      onSave: (staffDetails) => {
        staffDetailsStore.updateStaffDetails(staffDetails);
        staffProfileStore.enterViewMode();
      },
      onStaffDetailsLoaded: (staffDetails) => staffDetailsStore.updateStaffDetails(staffDetails),
      t: t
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
            <AdminSubAppBarTitle>{t('edit_profile_title')}</AdminSubAppBarTitle>

            <AdminSubAppBarActions>
              <Button
                variant="outline"
                onClick={() => staffProfileStore.enterViewMode()}
              >
                {t('cancel_btn')}
              </Button>
              <Observer>
                {() => (<Button
                  loading={upsertStore.saveState.isLoading}
                  onClick={() => upsertStore.saveStaffDetails()}
                >
                  {t('save_btn')}
                </Button>)}
              </Observer>
            </AdminSubAppBarActions>
          </AdminSubAppBar>

          <AdminScrollableContainer>
            <Observer>
              {() => {
                if (upsertStore.initDataLoadState.isLoaded) {
                  return (
                    <StaffUpsertForm store={upsertStoreRef.current!} />
                  );
                }
                else if (upsertStore.initDataLoadState.isError) {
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
