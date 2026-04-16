import { Observer } from "mobx-react-lite";
import { ProfileViewMode } from "../details/types";
import { StaffProfileEditView } from "./edit-view";
import { StaffProfileReadView } from "./read-view";
import { useStaffProfileStore } from "./store";


export default function StaffProfilePage() {
    const store = useStaffProfileStore();
    return (
        <Observer>
            {() =>
                store.profileViewMode === ProfileViewMode.VIEW
                    ? <StaffProfileReadView />
                    : <StaffProfileEditView />
            }
        </Observer>
    );
}

