import { Button } from "@/ui/components/button"
import { Camera } from "lucide-react"
import { Observer } from "mobx-react-lite"

export interface ProfilePhotoSectionProps {
  profileUrl?: string | null
  firstName: string
  lastName?: string | null
  onChangePhoto: () => void
}

export function ProfilePhotoSection({
  profileUrl,
  firstName,
  lastName,
  onChangePhoto,
}: ProfilePhotoSectionProps) {
  return (
    <div className="bg-surface shadow-sm p-6 rounded mb-6">
      <div className="flex items-center gap-6">
        <ProfileAvatar
          profileUrl={profileUrl}
          firstName={firstName}
          lastName={lastName}
        />
        <div className="flex-1">
          <h3 className="text-sm font-medium text-strong mb-1">Profile Photo</h3>
          <p className="text-sm text-secondary mb-3">
            Upload a professional photo for the user profile
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onChangePhoto}
          >
            <Camera className="size-4" />
            {profileUrl ? "Change Photo" : "Upload Photo"}
          </Button>
        </div>
      </div>
    </div>
  )
}

function ProfileAvatar({
  profileUrl,
  firstName,
  lastName,
}: {
  profileUrl?: string | null
  firstName: string
  lastName?: string | null
}) {
  if (profileUrl) {
    return (
      <img
        src={profileUrl}
        alt={`${firstName} ${lastName || ""}`}
        className="size-24 rounded-full object-cover border-2 border-neutral-200"
      />
    )
  }

  const initials = `${firstName[0]}${lastName?.[0] || ""}`

  return (
    <div className="size-24 rounded-full bg-primary-100 flex items-center justify-center border-2 border-neutral-200">
      <span className="text-2xl font-semibold text-primary-700">
        {initials}
      </span>
    </div>
  )
}
