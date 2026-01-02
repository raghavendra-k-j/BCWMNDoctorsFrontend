import { useEffect, useRef } from "react";
import { useParams } from "react-router";
import { Observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { Building } from "lucide-react";
import { FacilityViewContext, FacilityViewStore } from "./store";
import { FacilityReadView } from "./read-view";
import { AdminPageForbidden } from "@/features/shared/components/states/admin-page-forbidden";
import { useSessionStore } from "@/features/session/context";
import { canViewFacilitySettings } from "@/features/shared/permission/facilitymgmt";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminActionsGroup, AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { baseNamespace, facilityMgmtNamespace } from "@/i18n/namespaces";
import { allFacilities, facilitySettings } from "@/features/shared/routes/admin-routes";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { useNavigate } from "react-router";

export default function FacilityViewPage() {
    const { facilityId } = useParams<{ facilityId: string }>();
    const sessionStore = useSessionStore();
    const { t } = useTranslation([facilityMgmtNamespace, baseNamespace]);
    const storeRef = useRef<FacilityViewStore | null>(null);
    const navigate = useNavigate();

    if (!storeRef.current) {
        storeRef.current = new FacilityViewStore();
    }
    const store = storeRef.current;

    useEffect(() => {
        if (facilityId) {
            store.init(facilityId);
        }
    }, [facilityId, store]);

    if (!canViewFacilitySettings(sessionStore.adminUser)) {
        return <AdminPageForbidden />;
    }

    return (
        <FacilityViewContext.Provider value={store}>
            <Observer>
                {() => {
                    if (store.facilityDetailsState.isLoading) {
                        return <AdminPageLoader />;
                    }
                    if (store.facilityDetailsState.isError) {
                        return <AdminPageError
                            appError={store.facilityDetailsState.error}
                            onRetry={() => store.loadFacilityDetails()}
                        />;
                    }
                    if (store.facilityDetailsState.isLoaded) {
                        return (
                            <AdminFixedMain>
                                {/* Header */}
                                <AdminPageHeaderBar>
                                    <AdminTitleGroup>
                                        <AdminPageCrumb
                                            title={t('facilitySettings.titlelist', { ns: facilityMgmtNamespace })}
                                            variant="inactive"
                                            to={allFacilities}
                                            icon={Building}
                                        />
                                        <AdminPageCrumbSeparator />
                                        <AdminPageCrumb 
                                            title="Facility Details View"
                                            icon={Building} 
                                        />
                                        
                                    </AdminTitleGroup>
                                    <AdminActionsGroup className="justify-end">
                                        <div className="flex items-center gap-2">
                                    
                                            <CreateButton
                                                text={t('actions.create', { ns: facilityMgmtNamespace })}
                                                onClick={() => navigate(facilitySettings)}
                                            />
                                        </div>
                                    </AdminActionsGroup>
                                </AdminPageHeaderBar>

                                {/* Main Content */}
                                <FacilityReadView />
                            </AdminFixedMain>
                        );
                    }
                    return null;
                }}
            </Observer>
        </FacilityViewContext.Provider>
    );
}