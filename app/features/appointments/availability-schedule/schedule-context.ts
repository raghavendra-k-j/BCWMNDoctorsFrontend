// Context for accessing schedule store

import { createContext, useContext } from "react";
import type { ScheduleStore } from "./schedule-store";

export const ScheduleContext = createContext<ScheduleStore | null>(null);

export function useScheduleStore(): ScheduleStore {
  const store = useContext(ScheduleContext);
  if (!store) {
    throw new Error("useScheduleStore must be used within ScheduleContext.Provider");
  }
  return store;
}
