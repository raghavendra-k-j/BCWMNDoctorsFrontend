import { logger } from "@/core/utils/logger";
import type { TFunction } from "i18next";
import { createContext, useContext } from "react";


//#region Context and Hook
export const PreCallContext = createContext<PreCallStore | null>(null);
export const usePreCallStore = () => {
    const store = useContext(PreCallContext);
    if (!store) {
        throw new Error("usePreCallStore must be used within a PreCallContext.Provider");
    }
    return store;
}
//#endregion



export class PreCallStore {

    t: TFunction;

    constructor({ t }: { t: TFunction }) {
        this.t = t;
    }

    startDeviceCheck(): void {
        logger.debug("Starting device check...");
    }

    joinMeeting(): void {
        logger.debug("Joining meeting...");
    }


}