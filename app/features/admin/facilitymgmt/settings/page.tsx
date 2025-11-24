import { useSessionStore } from "@/features/session/context";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageForbidden } from "@/features/shared/components/states/admin-page-forbidden";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { canViewFacilitySettings } from "@/features/shared/permission/facilitymgmt";
import { commonNamespace, facilityMgmtNamespace } from "@/i18n/namespaces";
import { Building } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import FacilitySettingsEditView from "./edit-view";
import FacilitySettingsReadView from "./read-view";
import { FacilitySettingsContext, FacilitySettingsStore, SettingsViewMode } from "./store";

export default function Page() {
    const sessionStore = useSessionStore();
    const { t } = useTranslation([facilityMgmtNamespace, commonNamespace]);
    const storeRef = useRef<FacilitySettingsStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new FacilitySettingsStore({ sessionStore: sessionStore, t: t });
    }

    if (!canViewFacilitySettings(sessionStore.adminUser)) {
        return (<AdminPageForbidden />);
    }
    const store = storeRef.current;

    useEffect(() => {
        if (store.initDataState.isInit) {
            store.loadFacilityData();
        }
    }, []);

    return (
        <FacilitySettingsContext.Provider value={store}>
            <AdminFixedMain>
                <AdminPageHeaderBar>
                    <AdminTitleGroup>
                        <AdminPageCrumb
                            title={store.t('facility_settings_page_title', { ns: facilityMgmtNamespace })}
                            icon={Building}
                        />
                    </AdminTitleGroup>
                </AdminPageHeaderBar>
                <Observer>
                    {() => {
                        if (store.initDataState.isLoading) {
                            return (<AdminPageLoader />);
                        }
                        else if (store.initDataState.isError) {
                            const appError = store.initDataState.error;
                            return (<AdminPageError
                                appError={appError}
                                onRetry={() => store.loadFacilityData()}
                            />);
                        }
                        else if (store.initDataState.isLoaded) {
                            return (<AdminScrollableContainer className="p-4 lg:p-6">
                                {store.settingsViewMode === SettingsViewMode.VIEW ?
                                    <FacilitySettingsReadView /> :
                                    <FacilitySettingsEditView parentStore={store} t={t} />
                                }
                            </AdminScrollableContainer>);
                        }
                        return null;
                    }}
                </Observer>
            </AdminFixedMain>
        </FacilitySettingsContext.Provider>
    );
}