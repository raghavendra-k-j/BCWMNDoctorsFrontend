import { User } from "lucide-react"

export interface ProfilePhotoDisplayProps {
  profileUrl?: string | null
  fullName?: string
}

export function ProfilePhotoDisplay({
  profileUrl,
  fullName,
}: ProfilePhotoDisplayProps) {
  return (
    <div className="flex-shrink-0 w-[200px]">
      <div className={`bg-surface rounded-lg shadow-sm border border-default p-3}`}>
        <div className="relative block w-full max-w-[300px] aspect-square mx-auto">
          <div className="w-full h-full rounded-lg bg-background border border-default overflow-hidden">
            {profileUrl ? (
              <img
                src={profileUrl}
                alt={fullName || "Profile photo"}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <User className="size-16 text-secondary" />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
