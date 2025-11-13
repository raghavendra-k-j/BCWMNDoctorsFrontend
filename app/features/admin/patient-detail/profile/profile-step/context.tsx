import React, { createContext, useContext } from "react";
import { ProfileStore } from "./store";

export const ProfileContext = createContext<ProfileStore | null>(null);

export function useProfileStore() {
  const store = useContext(ProfileContext);
  if (!store) {
    throw new Error("useProfileStore must be used within a ProfileProvider");
  }
  return store;
}
