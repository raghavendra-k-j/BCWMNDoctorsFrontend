import { facilityConfig } from "@/core/config/facility-config";
import { formatHashedId } from "@/domain/common/utils/format-hashed-id";
import type { BranchDetails } from "@/domain/facilitymgmt/models/branch-details";
import { useSessionStore } from "@/features/session/context";
import { AdminMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { PageError } from "@/features/common/shared/components/page-error";
import { PageForbidden } from "@/features/common/shared/components/page-forbidden";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { canCreateBranch, canEditBranch } from "@/features/shared/permissions";
import { adminBranchEditRoute, adminBranchListRoute, adminFacilityBranchEditRoute, adminFacilityBranchListRoute } from "@/features/shared/routes/admin-routes";
import { buildRouteUrl } from "@/features/shared/utils/route-utils";
import { baseNamespace, facilityMgmtNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { DataStatus } from "@/ui/utils/data-state";
import { Building } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router";
import { BranchUpsertStore } from "./store";
import { BranchUpsertForm } from "./view";

//#region Helper Types & Hooks
type UpsertRouteParams = {
    facilityId: string;
    branchId: string | null;
    isUpdate: boolean;
};

function useUpsertRouteParams(): UpsertRouteParams {
    const params = useParams<{ facilityId?: string; branchId?: string }>();
    const facilityId = params.facilityId ?? facilityConfig.facilityId;
    const branchId = params.branchId ?? null;
    const isUpdate = !!branchId;
    return { facilityId, branchId, isUpdate };
}

function useUpsertUI(isUpdate: boolean, facilityId: string) {
    const { t } = useTranslation([facilityMgmtNamespace, baseNamespace]);
    const saveButtonLabel = isUpdate
        ? t("branchUpsert.actionSave", { ns: facilityMgmtNamespace })
        : t("branchUpsert.actionCreateBranch", { ns: facilityMgmtNamespace });

    const createTitle = t("branchUpsert.createTitle", { ns: facilityMgmtNamespace });

    const backRoute = (facilityId !== facilityConfig.facilityId)
        ? buildRouteUrl(adminFacilityBranchListRoute, { pathParams: { facilityId } })
        : adminBranchListRoute;

    const backLabel = t("branchUpsert.pageBreadcrumbs.allBranches", { ns: facilityMgmtNamespace });

    const editLabel = t("branchUpsert.pageBreadcrumbs.edit", { ns: facilityMgmtNamespace });

    return { saveButtonLabel, createTitle, backRoute, backLabel, editLabel };
}
//#endregion

//#region BranchUpsertPage
export default function BranchUpsertPage() {
    const navigate = useNavigate();
    const { t } = useTranslation([facilityMgmtNamespace, baseNamespace]);
    const sessionStore = useSessionStore();

    const { facilityId, branchId, isUpdate } = useUpsertRouteParams();

    const store = useMemo(() => new BranchUpsertStore({
        facilityId: facilityId,
        branchId: branchId ?? null,
        onSave: (_branchDetails: BranchDetails) => {
            if (facilityId !== facilityConfig.facilityId) {
                // URL has facilityId, so navigate to facility branch list
                navigate(buildRouteUrl(adminFacilityBranchListRoute, { pathParams: { facilityId } }));
            } else {
                // URL does not have facilityId, so navigate to admin branch list
                navigate(adminBranchListRoute);
            }
        },
        navigate,
        navigateToEditMode: (newBranchId: string) => {
            if (facilityId !== facilityConfig.facilityId) {
                // URL has facilityId, so navigate to facility branch edit
                navigate(buildRouteUrl(adminFacilityBranchEditRoute, { pathParams: { facilityId, branchId: newBranchId } }));
            } else {
                // URL does not have facilityId, so navigate to admin branch edit
                navigate(buildRouteUrl(adminBranchEditRoute, { pathParams: { branchId: newBranchId } }));
            }
        },
        t,
    }), [facilityId, branchId, navigate, t]);

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    const actor = sessionStore.isAdminLoggedIn ? sessionStore.adminUser : null;
    if (actor) {
        const hasPermission = isUpdate
            ? canEditBranch(actor.sessionRole)
            : canCreateBranch(actor.sessionRole);

        if (!hasPermission) {
            return (
                <AdminMain scrollable centered>
                    <PageForbidden />
                </AdminMain>
            );
        }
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
                            <Header
                                store={store}
                                isUpdate={isUpdate}
                                branchId={branchId}
                            />
                            <BranchUpsertForm store={store} />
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
function Header({
    store,
    isUpdate,
    branchId,
}: {
    store: BranchUpsertStore;
    isUpdate: boolean;
    branchId: string | null;
}) {
    const { saveButtonLabel, createTitle, backRoute, backLabel, editLabel } = useUpsertUI(isUpdate, store.facilityId);

    return (
        <AdminPageHeaderBar>
            <AdminTitleGroup>
                <AdminPageCrumb
                    to={backRoute}
                    title={backLabel}
                    icon={Building}
                />
                <AdminPageCrumbSeparator />
                {isUpdate ? (
                    <>
                        <AdminPageCrumb title={formatHashedId(branchId!)} />
                        <AdminPageCrumbSeparator />
                        <AdminPageCrumb title={editLabel} />
                    </>
                ) : (
                    <>
                        <AdminPageCrumb title={createTitle} />
                    </>
                )}
            </AdminTitleGroup>

            <Observer>
                {() => (
                    <div className="flex items-center gap-3">
                        {isUpdate && (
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
                            onClick={() => store.saveBranch()}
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
