import type { UserDetails } from "@/domain/usermgmt/models/user-detail"
import {
  GraduationCap,
  Stethoscope,
  IdCard,
  Calendar,
  Award,
} from "lucide-react"
import { DataField } from "./data-field"
import { ProfileCard } from "./profile-card"
import { formatDate } from "@/core/utils/date-fmt"

export interface MedicalDetailsCardProps {
  user: UserDetails
}

export function MedicalDetailsCard({ user }: MedicalDetailsCardProps) {
  if (!user.doctorDetails) {
    return null
  }

  return (
    <ProfileCard
      icon={<Stethoscope className="size-5 text-secondary" />}
      title="Medical Professional Details"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <DataField
          icon={<GraduationCap className="size-4" />}
          label="Qualification"
          value={user.doctorDetails.qualification}
        />
        <DataField
          icon={<Stethoscope className="size-4" />}
          label="Speciality"
          value={user.doctorDetails.speciality}
        />
        <DataField
          icon={<IdCard className="size-4" />}
          label="Doctor Registration Number"
          value={user.doctorDetails.registrationNo}
        />
        <DataField
          icon={<Calendar className="size-4" />}
          label="Career Start Date"
          value={formatDate(user.doctorDetails.careerStartDate)}
        />
        <DataField
          icon={<Award className="size-4" />}
          label="Years of Experience"
          value={user.doctorDetails.yearsOfExperience}
        />
      </div>
    </ProfileCard>
  )
}
