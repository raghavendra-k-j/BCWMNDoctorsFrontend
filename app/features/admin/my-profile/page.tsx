import { useSessionStore } from "@/features/session/context";
import { AdminMain } from "@/features/shared/components/admin-containers/admin-main";
import { PageError } from "@/features/common/shared/components/page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { StaffDetailsContext, useStaffDetailsStore } from "@/features/admin/staffmgmt/details/context";
import { StaffDetailsStore } from "@/features/admin/staffmgmt/details/store";
import { StaffProfileContext, StaffProfileStore, useStaffProfileStore } from "@/features/admin/staffmgmt/profile/store";
import { ProfileViewMode } from "@/features/admin/staffmgmt/details/types";
import { StaffProfileReadView } from "@/features/admin/staffmgmt/profile/read-view";
import { StaffProfileEditView } from "@/features/admin/staffmgmt/profile/edit-view";
import { adminNamespace, baseNamespace, staffManagementNamespace, staffMgmtNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { UserCircle } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { StaffListRouteType } from "@/features/admin/staffmgmt/route-type";
import {
    AdminTabbedPageHeaderBar,
    AdminTitleGroup,
} from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";

export default function MyProfilePage() {
    const sessionStore = useSessionStore();
    const staffId = sessionStore.adminUser.staffId;
    const { t } = useTranslation([staffManagementNamespace, staffMgmtNamespace, baseNamespace]);

    const storeRef = useRef<StaffDetailsStore | null>(null);
    const profileStoreRef = useRef<StaffProfileStore | null>(null);

    if (!storeRef.current || storeRef.current.staffId !== staffId) {
        storeRef.current = new StaffDetailsStore({
            staffId: staffId,
            sessionStore: sessionStore,
            routeType: StaffListRouteType.STAFFS,
            t: t,
        });
        profileStoreRef.current = new StaffProfileStore({ t });
    } else if (!profileStoreRef.current) {
        profileStoreRef.current = new StaffProfileStore({ t });
    }

    const store = storeRef.current;
    const profileStore = profileStoreRef.current!;

    useEffect(() => {
        store.mount();
        return () => {
            store.unmount();
        };
    }, [store]);

    return (
        <StaffDetailsContext.Provider value={store}>
            <StaffProfileContext.Provider value={profileStore}>
                <Observer>
                    {() => {
                        let content;
                        if (store.staffDetailsState.isLoaded) {
                            content = (
                                <>
                                    <MyProfileHeader />
                                    <Observer>
                                        {() =>
                                            profileStore.profileViewMode === ProfileViewMode.VIEW
                                                ? <StaffProfileReadView />
                                                : <StaffProfileEditView />
                                        }
                                    </Observer>
                                </>
                            );
                        } else if (store.staffDetailsState.isError) {
                            content = (
                                <PageError
                                    error={store.staffDetailsState.error}
                                    onRetry={() => store.loadStaffDetails()}
                                />
                            );
                        } else {
                            content = <AdminPageLoader />;
                        }
                        return (
                            <AdminMain scrollable={!store.staffDetailsState.isLoaded}>
                                {content}
                            </AdminMain>
                        );
                    }}
                </Observer>
            </StaffProfileContext.Provider>
        </StaffDetailsContext.Provider>
    );
}

function MyProfileHeader() {
    const profileStore = useStaffProfileStore();
    const { t: tAdmin } = useTranslation(adminNamespace);
    const t = useStaffDetailsStore().t;

    return (
        <AdminTabbedPageHeaderBar>
            <>
                <AdminTitleGroup>
                    <AdminPageCrumb
                        title={tAdmin('navmenu.my-profile')}
                        variant="active"
                        icon={UserCircle}
                    />
                </AdminTitleGroup>
                <Observer>
                    {() =>
                        profileStore.profileViewMode === ProfileViewMode.VIEW ? (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => profileStore.enterEditMode()}
                            >
                                {t('staffUpsert.actions.editProfile', { ns: staffMgmtNamespace })}
                            </Button>
                        ) : null
                    }
                </Observer>
            </>
            {null}
        </AdminTabbedPageHeaderBar>
    );
}
