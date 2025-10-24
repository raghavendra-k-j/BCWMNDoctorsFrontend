import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { adminUsersListRoute } from "@/features/shared/routes/admin-routes";
import { Button } from "@/ui/components/button";
import { UserPlus, Users } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import { UpsertUserForm } from "../upsert-user/form";
import { UpsertUserStore } from "../upsert-user/store";
import { AdminNewUserContext, useAdminNewUserStore } from "./context";
import { AdminNewUserStore } from "./store";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";


export default function AdminNewUserPage() {
    const navigate = useNavigate();
    const storeRef = useRef<AdminNewUserStore | null>(null);
    if (!storeRef.current) {
        const upsertFormStore = new UpsertUserStore({
            userDetails: null,
        });
        storeRef.current = new AdminNewUserStore({
            navigate: navigate,
            upsertFormStore: upsertFormStore,
        });
    }
    return (<AdminNewUserContext.Provider value={storeRef.current}>
        <PageInner />
    </AdminNewUserContext.Provider>);
}


function PageInner() {
    const store = useAdminNewUserStore();
    const upsertFormStore = store.upsertFormStore;

    useEffect(() => {
        upsertFormStore.loadInitData();
    }, [upsertFormStore]);


    return (<AdminFixedMain>

        {/* Header */}
        <AdminPageHeaderBar>

            {/* Title and BreadCrumbs */}
            <AdminTitleGroup>
                <AdminPageCrumb
                    title="Users"
                    variant="inactive"
                    to={adminUsersListRoute}
                    icon={Users}
                />
                <AdminPageCrumbSeparator />
                <AdminPageCrumb
                    title="New User"
                    variant="active"
                    icon={UserPlus}
                />
            </AdminTitleGroup>

            {/* Action Buttons */}
            <Observer>
                {() => (
                    <Button
                        loading={store.upsertFormStore.saveState.isLoading}
                        type="button"
                        onClick={() => store.save()}
                    >
                        Save
                    </Button>
                )}
            </Observer>

        </AdminPageHeaderBar>

        {/* Main Content */}
        <AdminScrollableContainer>
            <Observer>
                {() => {
                    if (upsertFormStore.initDataLoadState.isLoaded) {
                        return (<UpsertUserForm
                            userDetails={null}
                            store={store.upsertFormStore}
                        />);
                    }
                    else if (upsertFormStore.initDataLoadState.isError) {
                        return (<AdminPageError
                            appError={upsertFormStore.initDataLoadState.error}
                            onRetry={() => upsertFormStore.loadInitData()}
                        />);
                    }
                    else if (upsertFormStore.initDataLoadState.isLoading) {
                        return (<AdminPageLoader />);
                    }
                    return null;
                }}
            </Observer>
        </AdminScrollableContainer>

    </AdminFixedMain>);
}