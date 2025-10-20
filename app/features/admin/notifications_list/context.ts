import { createContext, useContext } from "react";
import { NotificationMediumSettingStore } from "./store";

export const NotificationMediumSettingContext = createContext<NotificationMediumSettingStore | null>(null);

export function useNotificationMediumSettingStore(): NotificationMediumSettingStore {
  const store = useContext(NotificationMediumSettingContext);
  if (!store) throw new Error("NotificationMediumSettingStore not found in context");
  return store;
}
