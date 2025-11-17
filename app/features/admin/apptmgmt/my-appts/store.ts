import { createContext, useContext } from "react";

//region Context and Hooks
export const MyApptsListContext = createContext<MyApptsListStore | null>(null);
export function useMyApptsStore() {
    const context = useContext(MyApptsListContext);
    if (!context) {
        throw new Error("useMyApptsStore must be used within a MyApptsStoreProvider");
    }
    return context;
}
//endregion

//region Types
export type MyApptsListStoreProps = {

};
//endregion

//region Store
export class MyApptsListStore {

    constructor({ }: MyApptsListStoreProps) {
        
    }

}