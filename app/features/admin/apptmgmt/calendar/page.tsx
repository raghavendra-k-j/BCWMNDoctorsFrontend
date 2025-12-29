import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarViewContext, CalendarViewStore } from './store';
import { useSessionStore } from '@/features/session/context';
import { AdminFixedMain } from '@/features/shared/components/admin-containers/admin-main';
import { AdminScrollableContainer } from '@/features/shared/components/admin-containers/admin-scrollable-container';
import CalendarHeader from './components/header';
import CalendarView from './calendar-view';
import './styles.css';

export default function CalendarPage() {
  const storeRef = useRef<CalendarViewStore | null>(null);
  const navigate = useNavigate();
  const sessionStore = useSessionStore();


  if (!storeRef.current) {
    storeRef.current = new CalendarViewStore(navigate, sessionStore);
  }
  const store = storeRef.current;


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