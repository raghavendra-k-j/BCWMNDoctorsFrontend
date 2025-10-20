// import { createContext, useContext } from "react";
// import { VisitListStore } from "./store";

// export const VisitListContext = createContext<VisitListStore | null>(null);

// export const useVisitListStore = () => {
//     const store = useContext(VisitListContext);
//     if (!store) {
//         throw new Error("useVisitListStore must be used within a VisitListContext.Provider");
//     }
//     return store;
// };

import { createContext, useContext } from "react";
import { PatientProfileListStore } from "./store";

export const PatientProfileContext = createContext<PatientProfileListStore | null>(null);

export const usePatientProfileStore = () => {
  const store = useContext(PatientProfileContext);
  if (!store) {
    throw new Error("usePatientProfileStore must be used within a PatientProfileContext.Provider");
  }
  return store;
};
