import { facilityConfig } from "@/core/config/facility-config";
import { useSessionStore } from "@/features/session/context";
import { AdminMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { PageError } from "@/features/common/shared/components/page-error";
import { PageForbidden } from "@/features/common/shared/components/page-forbidden";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { canEditFacilitySettings } from "@/features/shared/permissions";
import { adminFacilityEditRoute, adminFacilityListRoute, adminFacilitySettingsRoute } from "@/features/shared/routes/admin-routes";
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
import { OverflowText } from "@/ui/components/overflow-text/overflow-text";
import { formatHashedId } from "@/domain/common/utils/format-hashed-id";

//#region Helper Types & Hooks
//Code Review: COMPLETED
type UpsertRouteParams = {
    facilityId: string | null;
    isCreateMode: boolean;
};

function useUpsertRouteParams(): UpsertRouteParams {
    const params = useParams<{ facilityId?: string }>();
    const isSettingsRoute = !!useMatch(adminFacilitySettingsRoute);
    const isCreateMode = !params.facilityId && !isSettingsRoute;
    const facilityId = isSettingsRoute
        ? facilityConfig.facilityId
        : (params.facilityId ?? null);
    return { facilityId, isCreateMode };
}

function useUpsertUI(isCreateMode: boolean, facilityId: string | null) {
    const { t } = useTranslation([facilityMgmtNamespace, baseNamespace]);
    const saveButtonLabel = isCreateMode
        ? t("facilityUpsert.actionCreate", { ns: facilityMgmtNamespace })
        : t("facilityUpsert.actionSave", { ns: facilityMgmtNamespace });
    const createTitle = t("facilityUpsert.createTitle", { ns: facilityMgmtNamespace });
    const editTitle = t("facilityUpsert.editTitle", { ns: facilityMgmtNamespace });
    const backRoute = adminFacilityListRoute;
    const backLabel = t("facilityUpsert.pageBreadcrumbs.allFacilities", { ns: facilityMgmtNamespace });
    const editLabel = isCreateMode
        ? t("facilityUpsert.pageBreadcrumbs.edit", { ns: facilityMgmtNamespace })
        : `${t("facilityUpsert.pageBreadcrumbs.edit", { ns: facilityMgmtNamespace })}/${formatHashedId(facilityId!)}`;

    return { saveButtonLabel, createTitle, editTitle, backRoute, backLabel, editLabel };
}
//#endregion

//#region FacilityUpsertPage
// Code Review: COMPLETED
export default function FacilityUpsertPage() {
    const navigate = useNavigate();
    const { t } = useTranslation([facilityMgmtNamespace, baseNamespace]);
    const sessionStore = useSessionStore();

    const { facilityId, isCreateMode } = useUpsertRouteParams();

    const store = useMemo(() => new FacilityUpsertStore({
        facilityId: facilityId,
        onSave: (savedFacilityId) => {
            // For create mode, navigate to edit route with new ID
            // For edit mode, just reload the form data
            if (!facilityId) {
                const editRoute = adminFacilityEditRoute.replace(":facilityId", savedFacilityId);
                navigate(editRoute, { replace: true });
            }
        },
        navigate,
        t,
    }), [facilityId, navigate, t]);

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    if (!canEditFacilitySettings(sessionStore.adminUser.sessionRole)) {
        return (
            <AdminMain scrollable centered>
                <PageForbidden />
            </AdminMain>
        );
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
                            <PageError
                                error={initState.error}
                                onRetry={() => store.loadInitData()}
                            />
                        </AdminMain>
                    );
                case DataStatus.LOADED:
                    return (
                        <AdminMain>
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
    const { saveButtonLabel, createTitle, backRoute, backLabel, editLabel } = useUpsertUI(store.isCreateMode, store.facilityId);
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
                ) : store.isCreateMode ? (
                    <AdminPageCrumb title={createTitle} />
                ) : (
                    <>
                        <AdminPageCrumb title={<OverflowText text={store.facilityDetails.name} maxWidth="12rem" />} />
                        <AdminPageCrumbSeparator />
                        <AdminPageCrumb title={editLabel} />
                    </>
                )}
            </AdminTitleGroup>

            <Observer>
                {() => (
                    <div className="flex items-center gap-3">
                        {!store.isCreateMode && (
                            <Button
                                variant="outline"
                                type="button"
                                onClick={() => store.navigate(backRoute)}
                                disabled={store.saveState.isLoading}
                            >
                                {store.t("actions.cancel", { ns: baseNamespace })}
                            </Button>
                        )}
                        <Button
                            type="button"
                            onClick={() => store.saveFacility()}
                            disabled={store.saveState.isLoading}
                            loading={store.saveState.isLoading}
                        >
                            {saveButtonLabel}
                        </Button>
                    </div>
                )}
            </Observer>
        </AdminPageHeaderBar>
    );
}
//#endregion