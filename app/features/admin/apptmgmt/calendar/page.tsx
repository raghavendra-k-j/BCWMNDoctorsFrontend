import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarViewContext, CalendarViewStore } from './store';
import { useSessionStore } from '@/features/session/context';
import { AdminFixedMain } from '@/features/shared/components/admin-containers/admin-main';
import { AdminScrollableContainer } from '@/features/shared/components/admin-containers/admin-scrollable-container';
import CalendarHeader from './components/CalendarHeader';
import CalendarView from './calendar-view';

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
        <AdminScrollableContainer className="p-6 flex flex-col">
          <CalendarView />
        </AdminScrollableContainer>
      </AdminFixedMain>
    </CalendarViewContext.Provider>
  );
}