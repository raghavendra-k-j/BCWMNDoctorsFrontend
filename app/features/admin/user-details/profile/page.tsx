import { Observer } from "mobx-react-lite";
import { useRef } from "react";
import { UserDetailsProfileContext } from "./context";
import { EditModePageInner } from "./edit-view";
import { UserDetailsProfileStore } from "./store";
import { ViewModePageInner } from "./view-mode";

export default function ProfilePage() {
    const storeRef = useRef<UserDetailsProfileStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new UserDetailsProfileStore();
    }
    const store = storeRef.current;

    return (
        <UserDetailsProfileContext.Provider value={store}>
            <Observer>
                {() => {
                    if (store.isEditMode) {
                        return <EditModePageInner />;
                    }
                    return <ViewModePageInner />;
                }}
            </Observer>
        </UserDetailsProfileContext.Provider>
    );
}