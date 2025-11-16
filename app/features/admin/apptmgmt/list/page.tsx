import { AdminFixedMain } from '@/features/shared/components/admin-containers/admin-main';
import { AdminActionsGroup, AdminPageHeaderBar, AdminTitleGroup } from '@/features/shared/components/admin-containers/admin-page-header-container';
import { AdminPageCrumb } from '@/features/shared/components/admin-containers/admin-page-title';
import { AdminDataTableContainer } from '@/features/shared/components/admin-containers/data-table-container';
import { CreateButton } from '@/features/shared/components/button/create-button';
import { SearchInput } from '@/ui/components/search-input';
import { Calendar } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { commonNamespace, apptMgmtNamespace } from '@/i18n/namespaces';
import { Observer } from 'mobx-react-lite';
import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import { ApptMgmtListPageContext, ApptMgmtListPageStore, useApptMgmtListPageStore } from './store';
import { ApptMgmtTableView } from './table-view';

export default function ApptMgmtListPage() {
    const storeRef = useRef<ApptMgmtListPageStore | null>(null);
    const navigate = useNavigate();

    if (!storeRef.current) {
        storeRef.current = new ApptMgmtListPageStore({ navigate: navigate });
    }

    return (
        <ApptMgmtListPageContext.Provider value={storeRef.current}>
            <PageInner />
        </ApptMgmtListPageContext.Provider>
    );
}

function PageInner() {
    const store = useApptMgmtListPageStore();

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
    const store = useApptMgmtListPageStore();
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
