// page.tsx - Main Calendar Page Component
import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarViewContext, CalendarViewStore } from './store';
import { useSessionStore } from '@/features/session/context';
import DoctorCalendarView from './doctorcalendat';
import AdminCalendarView from './admincalendar';


export default function CalendarPage() {
  const storeRef = useRef<CalendarViewStore | null>(null);
  const navigate = useNavigate();
  const sessionStore = useSessionStore();
  
  // Initialize store once
  if (!storeRef.current) {
    storeRef.current = new CalendarViewStore(navigate, sessionStore);
  }
  const store = storeRef.current;

  // Load appointments on mount
  useEffect(() => {
    if (store.apptsListState.isInit) {
      store.loadAppts();
    }
  }, [store]);

  // Determine which view to show based on user role
  const isDoctor = store.isUserDoctor;

  return (
    <CalendarViewContext.Provider value={store}>
      {isDoctor ? <DoctorCalendarView /> : <AdminCalendarView />}
    </CalendarViewContext.Provider>
  );
}