// src/features/overview/context/overview.context.tsx
import React, { createContext, useContext } from "react";
import { OverviewStore } from "./store";

export const OverviewContext = createContext<OverviewStore | null>(null);

interface OverviewProviderProps {
  children: React.ReactNode;
}



export function useOverviewStore() {
  const store = useContext(OverviewContext);
  if (!store) {
    throw new Error("useOverviewStore must be used within OverviewProvider");
  }
  return store;
}
