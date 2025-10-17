import { Observer } from "mobx-react-lite";
import { useRef } from "react";
import { useAdminUserDetailStore } from "../context";
import { AdminUserProfileContext, useAdminUserProfileStore } from "./contexts/profile-context";
import { ProfileEditView } from "./views/profile-edit-view";
import { ProfileView } from "./views/profile-view";
import { AdminUserProfileStore } from "./stores/profile-store";

export default function UserProfilePage() {
    const parentStore = useAdminUserDetailStore();
    const storeRef = useRef<AdminUserProfileStore | null>(null);
    if (!storeRef.current) storeRef.current = new AdminUserProfileStore({ parentStore });
    return (
        <AdminUserProfileContext.Provider value={storeRef.current}>
            <ProfileInner />
        </AdminUserProfileContext.Provider>
    );
}

function ProfileInner() {
    const store = useAdminUserProfileStore();

    return (
        <Observer>
            {() => (
                store.isEditMode ? <ProfileEditView /> : <ProfileView />
            )}
        </Observer>
    );
}
