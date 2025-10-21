import { UserActiveStatus } from "@/domain/common/models/user-active-status"
import { formatUserId } from "@/domain/common/utils/format-user-id"
import type { UserDetails } from "@/domain/usermgmt/models/user-detail"
import { UserStatusBadge } from "@/features/shared/components/badges/user-status-badge"
import {
  Mail,
  Phone,
  User,
  Hash,
  AtSign,
  CircleDot,
  VenusAndMars,
  Stethoscope,
  UserCircle,
} from "lucide-react"
import { DataField } from "./data-field"
import { ProfileCard } from "./profile-card"

export interface PersonalDetailsCardProps {
  user: UserDetails
}

export function PersonalDetailsCard({ user }: PersonalDetailsCardProps) {
  return (
    <ProfileCard
      icon={<UserCircle className="size-5 text-secondary" />}
      title="Personal Information"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <DataField
          icon={<Hash className="size-4" />}
          label="ID"
          value={formatUserId(user.id)}
        />
        <DataField
          icon={<User className="size-4" />}
          label="First Name"
          value={user.firstName}
        />
        <DataField
          icon={<User className="size-4" />}
          label="Last Name"
          value={user.lastName}
        />
        <DataField
          icon={<AtSign className="size-4" />}
          label="Username"
          value={user.username}
        />
        <DataField
          icon={<VenusAndMars className="size-4" />}
          label="Gender"
          value={(user.gender as any)?.label ?? String(user.gender)}
        />
        <DataField
          icon={<Mail className="size-4" />}
          label="Email"
          value={user.email}
        />
        <DataField
          icon={<Phone className="size-4" />}
          label="Mobile"
          value={user.phone?.formatted}
        />
        <DataField
          icon={<Stethoscope className="size-4" />}
          label="Role"
          value={user.role.name}
        />
        <DataField
          icon={<CircleDot className="size-4" />}
          label="Status"
          value={<UserStatusBadge status={user.status ?? UserActiveStatus.ACTIVE} />}
        />
      </div>
    </ProfileCard>
  )
}
