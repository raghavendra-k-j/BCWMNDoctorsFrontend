import { createContext, useContext } from 'react';

//#region ApptListContext and Hook
const ApptListContext = createContext<ApptListStore | null>(null);
export const useApptListStore = (): ApptListStore => {
    const store = useContext(ApptListContext);
    if (!store) {
        throw new Error('useApptListStore must be used within an ApptListProvider');
    }
    return store;
};
//#endregion


//#region Store
export class ApptListStore {

    constructor() {

    }

    mount() {

    }

    unmount() {
        
    }

    loadAppointments() {

    }

    applyFilters() {
        
    }

}
//#endregion