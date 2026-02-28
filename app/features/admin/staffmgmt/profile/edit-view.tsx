import { useSessionStore } from "@/features/session/context";
import { AdminMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminSubAppBar, AdminSubAppBarActions, AdminSubAppBarTitle } from "@/features/shared/components/admin-containers/admin-subappbar";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageForbidden } from "@/features/shared/components/states/admin-page-forbidden";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { canEditStaff } from "@/features/shared/permissions";
import { baseNamespace, staffMgmtNamespace } from '@/i18n/namespaces';
import { Button } from "@/ui/components/button";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { useTranslation } from 'react-i18next';
import { useStaffDetailsStore } from "../details/context";
import { StaffUpsertStore } from "../upsert/store";
import { StaffUpsertForm } from "../upsert/view";
import { useStaffProfileStore } from "./store";


export function StaffProfileEditView() {
    const staffDetailsStore = useStaffDetailsStore();
    const staffProfileStore = useStaffProfileStore();
    const sessionStore = useSessionStore();
    const { t } = useTranslation([staffMgmtNamespace, baseNamespace]);

    const upsertStore = useMemo(() => new StaffUpsertStore({
        staffDetails: staffDetailsStore.staffDetails,
        onSave: (staffDetails) => {
            staffDetailsStore.updateStaffDetails(staffDetails);
            staffProfileStore.enterViewMode();
        },
        onStaffDetailsLoaded: (staffDetails) => staffDetailsStore.updateStaffDetails(staffDetails),
        t: t,
        sessionStore
    }), [staffDetailsStore, staffProfileStore, t, sessionStore]);

    useEffect(() => {
        upsertStore.loadInitData();
    }, [upsertStore]);


const isSelefProfile = staffDetailsStore.staffDetails.staffId === sessionStore.adminUser.userId;
    if (!canEditStaff(sessionStore.adminUser.sessionRole) && !isSelefProfile) {
        return (
            <AdminMain scrollable={true} centered={true}>
                <AdminPageForbidden />
            </AdminMain>
        );
    }

    return (
        <Observer>
            {() => (
                <AdminMain scrollable={false}>

                    <AdminSubAppBar>
                        <AdminSubAppBarTitle>{t('staffUpsert.title.profile', { ns: staffMgmtNamespace })}</AdminSubAppBarTitle>

                        <AdminSubAppBarActions>
                            <Button
                                variant="outline"
                                onClick={() => staffProfileStore.enterViewMode()}
                            >
                                {t('actions.cancel', { ns: baseNamespace })}
                            </Button>
                            <Observer>
                                {() => (<Button
                                    loading={upsertStore.saveState.isLoading}
                                    onClick={() => upsertStore.saveStaffDetails()}
                                >
                                    {t('actions.save', { ns: baseNamespace })}
                                </Button>)}
                            </Observer>
                        </AdminSubAppBarActions>
                    </AdminSubAppBar>

                    <AdminMain scrollable={true} className="p-0">
                        <Observer>
                            {() => {
                                if (upsertStore.initDataLoadState.isLoaded) {
                                    return (
                                        <StaffUpsertForm store={upsertStore} />
                                    );
                                }
                                else if (upsertStore.initDataLoadState.isError) {
                                    return (
                                        <AdminMain scrollable={true} centered={true}>
                                            <AdminPageError
                                                appError={upsertStore.initDataLoadState.error}
                                                onRetry={() => upsertStore.loadInitData()}
                                            />
                                        </AdminMain>
                                    );
                                } else if (upsertStore.initDataLoadState.isLoading) {
                                    return (<AdminMain scrollable={true} centered={true}>
                                        <AdminPageLoader />
                                    </AdminMain>);
                                }
                                return null;
                            }}
                        </Observer>
                    </AdminMain>

                </AdminMain>
            )}
        </Observer>
    );
}
