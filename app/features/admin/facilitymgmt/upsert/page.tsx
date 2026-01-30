import { facilityConfig } from "@/core/config/facility-config";
import { useSessionStore } from "@/features/session/context";
import { AdminMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { adminFacilityListRoute, adminFacilitySettingsRoute } from "@/features/shared/routes/admin-routes";
import { baseNamespace, facilityMgmtNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { DataStatus } from "@/ui/utils/data-state";
import { Building } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useMatch, useNavigate, useParams } from "react-router";
import { FacilityUpsertStore } from "./store";
import { FacilityUpsertForm } from "./view";

//#region Helper Types & Hooks
//Code Review: COMPLETED
type UpsertRouteParams = {
    facilityId: string;
};

function useUpsertRouteParams(): UpsertRouteParams {
    const params = useParams<{ facilityId?: string }>();
    const facilityId = params.facilityId ?? facilityConfig.facilityId;
    return { facilityId };
}

function useUpsertUI(facilityId: string) {
    const { t } = useTranslation([facilityMgmtNamespace, baseNamespace]);
    const saveButtonLabel = t("facilityUpsert.actionSave", { ns: facilityMgmtNamespace });
    const editTitle = t("facilityUpsert.editTitle", { ns: facilityMgmtNamespace });
    const backRoute = adminFacilityListRoute;
    const backLabel = t("facilityUpsert.pageBreadcrumbs.allFacilities", { ns: facilityMgmtNamespace });
    const editLabel = t("facilityUpsert.pageBreadcrumbs.edit", { ns: facilityMgmtNamespace });

    return { saveButtonLabel, editTitle, backRoute, backLabel, editLabel };
}
//#endregion

//#region FacilityUpsertPage
// Code Review: COMPLETED
export default function FacilityUpsertPage() {
    const navigate = useNavigate();
    const { t } = useTranslation([facilityMgmtNamespace, baseNamespace]);
    const sessionStore = useSessionStore();

    const { facilityId } = useUpsertRouteParams();

    const store = useMemo(() => new FacilityUpsertStore({
        facilityId: facilityId,
        onSave: (_facilityDetails) => {
            navigate(adminFacilityListRoute);
        },
        navigate,
        t,
    }), [facilityId, navigate, t]);

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    const actor = sessionStore.isAdminLoggedIn ? sessionStore.adminUser : null;
    if (actor) {
        // TODO: Add permission check for editing facility
        // const hasPermission = canEditFacilityDetails(actor.sessionRole);
        // if (!hasPermission) {
        //     return (
        //         <AdminMain scrollable centered>
        //             <AdminPageForbidden />
        //         </AdminMain>
        //     );
        // }
    }

    return (<Observer>
        {() => {
            const initState = store.initDataState;
            switch (initState.state) {
                case DataStatus.INIT:
                case DataStatus.LOADING:
                    return (
                        <AdminMain scrollable centered>
                            <AdminPageLoader />
                        </AdminMain>
                    );
                case DataStatus.ERROR:
                    return (
                        <AdminMain scrollable centered>
                            <AdminPageError
                                appError={initState.error}
                                onRetry={() => store.loadInitData()}
                            />
                        </AdminMain>
                    );
                case DataStatus.LOADED:
                    return (
                        <AdminMain scrollable>
                            <Header store={store} />
                            <FacilityUpsertForm store={store} />
                        </AdminMain>
                    );
                default:
                    return null;
            }
        }}
    </Observer>);
}
//#endregion

//#region Header
function Header({ store }: { store: FacilityUpsertStore }) {
    const { saveButtonLabel, editTitle, backRoute, backLabel, editLabel } = useUpsertUI(store.facilityId);
    const isSettingsRoute = !!useMatch(adminFacilitySettingsRoute);

    return (
        <AdminPageHeaderBar>
            <AdminTitleGroup>
                {!isSettingsRoute && (
                    <>
                        <AdminPageCrumb
                            to={backRoute}
                            title={backLabel}
                            icon={Building}
                        />
                        <AdminPageCrumbSeparator />
                    </>
                )}

                {isSettingsRoute ? (
                    <AdminPageCrumb title={store.t("facilitySettings.title", { ns: facilityMgmtNamespace })} />
                ) : (
                    <>
                        <AdminPageCrumb title={store.facilityDetails.name} />
                        <AdminPageCrumbSeparator />
                        <AdminPageCrumb title={editLabel} />
                    </>
                )}
            </AdminTitleGroup>

            <Observer>
                {() => (
                    <Button
                        type="button"
                        onClick={() => store.saveFacility()}
                        disabled={store.saveState.isLoading}
                        loading={store.saveState.isLoading}
                    >
                        {saveButtonLabel}
                    </Button>
                )}
            </Observer>
        </AdminPageHeaderBar>
    );
}
//#endregion