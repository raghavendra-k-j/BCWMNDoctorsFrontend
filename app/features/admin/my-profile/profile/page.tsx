import { StaffProfileReadView } from "@/features/admin/staffmgmt/profile/read-view";
import { StaffProfileEditView } from "@/features/admin/staffmgmt/profile/edit-view";
import { useStaffProfileStore } from "@/features/admin/staffmgmt/profile/store";
import { ProfileViewMode } from "@/features/admin/staffmgmt/details/types";
import { Observer } from "mobx-react-lite";

export default function MyProfileProfilePage() {
    const profileStore = useStaffProfileStore();

    return (
        <Observer>
            {() =>
                profileStore.profileViewMode === ProfileViewMode.VIEW
                    ? <StaffProfileReadView />
                    : <StaffProfileEditView />
            }
        </Observer>
    );
}
