import React, { createContext, useContext } from "react";
import { profileStore, ProfileStore } from "./store";

const ProfileContext = createContext<ProfileStore | null>(null);

interface ProfileProviderProps {
  children: React.ReactNode;
}

export function ProfileProvider({ children }: ProfileProviderProps) {
  return (
    <ProfileContext.Provider value={profileStore}>
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfileStore() {
  const store = useContext(ProfileContext);
  if (!store) {
    throw new Error("useProfileStore must be used within a ProfileProvider");
  }
  return store;
}
