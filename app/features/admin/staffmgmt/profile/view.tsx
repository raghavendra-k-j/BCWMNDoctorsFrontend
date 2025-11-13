import { Observer } from "mobx-react-lite";
import { useRef } from "react";
import { useStaffDetailsStore } from "../details/context";
import { ProfileViewMode } from "../details/types";
import { StaffProfileReadView } from "./read-view";
import { StaffProfileContext, StaffProfileStore } from "./store";
import { StaffProfileEditView } from "./edit-view";

export default function StaffProfilePage() {
    const staffDetailsStore = useStaffDetailsStore();
    const storeRef = useRef<StaffProfileStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new StaffProfileStore();
    }
    const store = storeRef.current;

    return (
        <StaffProfileContext.Provider value={storeRef.current}>
            <Observer>
                {() => {
                    if (staffDetailsStore.profileViewMode === ProfileViewMode.VIEW) {
                        return <StaffProfileReadView  />;
                    }
                    else {
                        return (<StaffProfileEditView />);
                    }
                }}
            </Observer>
        </StaffProfileContext.Provider>
    );
}


