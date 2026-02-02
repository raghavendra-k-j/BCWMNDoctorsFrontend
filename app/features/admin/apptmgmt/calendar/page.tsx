import { useSessionStore } from '@/features/session/context';
import { AdminFixedMain, AdminMain } from '@/features/shared/components/admin-containers/admin-main';
import { AdminScrollableContainer } from '@/features/shared/components/admin-containers/admin-scrollable-container';
import { AdminPageForbidden } from '@/features/shared/components/states/admin-page-forbidden';
import { canViewAppt } from '@/features/shared/permissions/appt-permissions';
import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import CalendarView from './calendar-view';
import CalendarHeader from './components/header';
import { CalendarViewContext, CalendarViewStore } from './store';
import './styles.css';

export default function CalendarPage() {
    const storeRef = useRef<CalendarViewStore | null>(null);
    const navigate = useNavigate();
    const sessionStore = useSessionStore();


    if (!storeRef.current) {
        storeRef.current = new CalendarViewStore(navigate, sessionStore);
    }
    const store = storeRef.current;

    if (!canViewAppt(sessionStore.adminUser.sessionRole)) {
        return (
            <AdminMain scrollable={true}>
                <AdminPageForbidden />
            </AdminMain>
        );
    }

    useEffect(() => {
        if (store.apptsListState.isInit) {
            store.loadAppts();
        }
    }, [store]);

    return (
        <CalendarViewContext.Provider value={store}>
            <AdminFixedMain>
                <CalendarHeader />
                <AdminScrollableContainer className="p-4 xl:p-6 flex flex-col">
                    <CalendarView />
                </AdminScrollableContainer>
            </AdminFixedMain>
        </CalendarViewContext.Provider>
    );
}