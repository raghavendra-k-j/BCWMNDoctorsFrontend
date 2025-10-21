import { useRef } from "react";
import { ProfileContext } from "./context";
import { ProfileStore } from "./store";

export default function ProfilePage() {
    const storeRef = useRef<ProfileStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new ProfileStore();
    }

    return (
        <ProfileContext.Provider value={storeRef.current}>
            <PageInner />
        </ProfileContext.Provider>
    );
}

function PageInner() {
    return (
        <div>
            Profile Page Content
        </div>
    );
}