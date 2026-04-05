import { me } from "@/domain/auth/services/auth-service";
import { useSessionStore } from "@/features/session/context";
import { AdminMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminSubAppBar, AdminSubAppBarActions, AdminSubAppBarTitle } from "@/features/shared/components/admin-containers/admin-subappbar";
import { PageError } from "@/features/common/shared/components/page-error";
import { PageForbidden } from "@/features/common/shared/components/page-forbidden";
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
        onSave: async (staffDetails) => {
            staffDetailsStore.updateStaffDetails(staffDetails);
            staffProfileStore.enterViewMode();
            const res = await me({});
            if (res.isData()) {
                sessionStore.updateSession({ currentUser: res.getData() });
            }
        },
        onStaffDetailsLoaded: (staffDetails) => staffDetailsStore.updateStaffDetails(staffDetails),
        t: t,
        sessionStore
    }), [staffDetailsStore, staffProfileStore, t, sessionStore]);

    useEffect(() => {
        upsertStore.loadInitData();
    }, [upsertStore]);


const isSelfProfile = staffDetailsStore.staffDetails.staffId === sessionStore.adminUser.userId;
    if (!canEditStaff(sessionStore.adminUser.sessionRole) && !isSelfProfile) {
        return (
            <AdminMain scrollable={true} centered={true}>
                <PageForbidden />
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
                                            <PageError
                                                error={upsertStore.initDataLoadState.error}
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