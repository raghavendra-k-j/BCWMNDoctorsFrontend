import { Observer } from "mobx-react-lite";
import { useRef } from "react";
import { useAdminUserDetailStore } from "../context";
import { AdminUserProfileContext, useAdminUserProfileStore } from "./context";
import { ProfileEditMode } from "./profile-edit-mode'";
import { ProfileViewMode } from "./profile-view-mode";
import { AdminUserProfileStore } from "./store";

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
                store.isEditMode ? <ProfileEditMode /> : <ProfileViewMode />
            )}
        </Observer>
    );
}