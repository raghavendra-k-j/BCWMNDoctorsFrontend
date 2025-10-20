import { Button } from "@/ui/components/button"
import { Pencil } from "lucide-react"
import { Observer } from "mobx-react-lite"
import { MedicalDetailsCard } from "../components/medical-details-card"
import { PersonalDetailsCard } from "../components/personal-details-card"
import { ProfilePhotoDisplay } from "../components/profile-photo-display"
import { useAdminUserProfileStore } from "../contexts/profile-context"

export function ProfileView() {
  const store = useAdminUserProfileStore()
  const user = store.userDetail

  return (
    <Observer>
      {() => (
        <div className="p-6 overflow-y-auto">
          <div className="flex justify-end mb-4">
            <Button
              variant="default"
              size="sm"
              onClick={() => store.enterEditMode()}
            >
              <Pencil className="size-4 mr-2" />
              Edit Profile
            </Button>
          </div>
          <div className="flex flex-col lg:flex-row gap-6">
            {/* <ProfilePhotoDisplay
              profileUrl={user?.profileUrl}
              fullName={user?.fullName}
            /> */}
            <div className="flex-1 space-y-6 min-w-0">
              <PersonalDetailsCard user={user} />
              {/* {user.role.type.isDoctor && <MedicalDetailsCard user={user} />} */}
            </div>
          </div>
        </div>
      )}
    </Observer>
  )
}
