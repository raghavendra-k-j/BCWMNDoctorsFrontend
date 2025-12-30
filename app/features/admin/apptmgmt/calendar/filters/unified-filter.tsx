import { useCalendarViewStore } from "../store";
import { UnifiedApptFilter } from "../../all-appts/unifiedfilter";

export function CalendarUnifiedFilter() {
    const store = useCalendarViewStore();
    return <UnifiedApptFilter store={store} showDateRange={false} />;
}