import { useSessionStore } from '@/features/session/context';
import { AdminFixedMain } from '@/features/shared/components/admin-containers/admin-main';
import { AdminActionsGroup, AdminPageHeaderBar, AdminTitleGroup } from '@/features/shared/components/admin-containers/admin-page-header-container';
import { AdminPageCrumb } from '@/features/shared/components/admin-containers/admin-page-title';
import { AdminDataTableContainer } from '@/features/shared/components/admin-containers/data-table-container';
import { CreateButton } from '@/features/shared/components/button/create-button';
import { AdminPageForbidden } from '@/features/shared/components/states/admin-page-forbidden';
import { canViewAppointment } from '@/features/shared/permission/appointmentmgmt';
import { apptMgmtNamespace, commonNamespace } from '@/i18n/namespaces';
import { SearchInput } from '@/ui/components/search-input';
import { Calendar } from 'lucide-react';
import { Observer } from 'mobx-react-lite';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import AllApptsListPage from '../all-appts/page';
import MyApptsListPage from '../my-appts/page';
import { ApptsListPageContext, ApptsListPageStore, useApptsListPageStore } from './store';
import { ApptMgmtTableView } from './table-view';

export default function ApptsListPage() {
    const sessionStore = useSessionStore();
    const storeRef = useRef<ApptsListPageStore | null>(null);
    const navigate = useNavigate();
    if (!storeRef.current) {
        storeRef.current = new ApptsListPageStore({
            navigate: navigate,
            sessionStore: sessionStore,
        });
    }
    const store = storeRef.current;

    if (!canViewAppointment(store.actor)) {
        return (<AdminPageForbidden />);
    }

    return (
        <ApptsListPageContext.Provider value={storeRef.current}>
            <RoleBasedList />
        </ApptsListPageContext.Provider>
    );
}


function RoleBasedList() {
    const store = useApptsListPageStore();
    if (store.actor.sessionRole.type.isAdmin || store.actor.sessionRole.type.isFrontDesk) {
        return (<AllApptsListPage />);
    }
    else if (store.actor.sessionRole.type.isDoctor) {
        return (<MyApptsListPage />);
    }
    return (<AdminPageForbidden />);
}


function PageInner() {
    const store = useApptsListPageStore();

    useEffect(() => {
        store.loadAppointments();
    }, []);

    return (
        <Observer>
            {() => (
                <AdminFixedMain>
                    <Header />
                    <AdminDataTableContainer>
                        <ApptMgmtTableView />
                    </AdminDataTableContainer>
                </AdminFixedMain>
            )}
        </Observer>
    );
}

function Header() {
    const store = useApptsListPageStore();
    const navigate = useNavigate();
    const { t } = useTranslation([commonNamespace, apptMgmtNamespace]);

    return (
        <AdminPageHeaderBar>
            <AdminTitleGroup>
                <AdminPageCrumb title={t(`${apptMgmtNamespace}:all_appointments_page_title`, 'Appointments')} icon={Calendar} />
            </AdminTitleGroup>
            <AdminActionsGroup className="flex-1 justify-end">
                <SearchInput
                    className="w-full max-w-lg"
                    placeholder={t(`${apptMgmtNamespace}:search_placeholder`, 'Search appointments...')}
                    onTextChanged={(text) => { store.changeSearchQuery(text); }}
                />
                <CreateButton
                    onClick={() => navigate('/admin/appointments/new')}
                    text={t(`${apptMgmtNamespace}:new_appointment_page_title`, 'New Appointment')}
                />
            </AdminActionsGroup>
        </AdminPageHeaderBar>
    );
}
