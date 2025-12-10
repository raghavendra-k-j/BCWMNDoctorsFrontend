import { createContext, useContext } from "react";


//#region Context and Hook
export const PostCallContext = createContext<PostCallStore | null>(null);
export const usePostCallStore = () => {
    const store = useContext(PostCallContext);
    if (!store) {
        throw new Error("usePostCallStore must be used within a PostCallContext.Provider");
    }
    return store;
}
//#endregion



export class PostCallStore {

    constructor() {
        
    }

}