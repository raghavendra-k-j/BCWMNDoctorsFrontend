import React, { createContext, useContext } from "react";
import { VisitListStore } from "./store";
import { useNavigate } from "react-router-dom";

const VisitListContext = createContext<VisitListStore | null>(null);

export const VisitListProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const navigate = useNavigate();
  const store = new VisitListStore({ navigate });
  return (
    <VisitListContext.Provider value={store}>
      {children}
    </VisitListContext.Provider>
  );
};

export const useVisitListStore = () => {
  const store = useContext(VisitListContext);
  if (!store) {
    throw new Error(
      "useVisitListStore must be used within a VisitListProvider"
    );
  }
  return store;
};
