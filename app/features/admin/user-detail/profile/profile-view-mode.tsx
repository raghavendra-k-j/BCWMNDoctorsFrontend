import { UserActiveStatus } from "@/domain/common/models/user-active-status";
import { formatUserId } from "@/domain/common/utils/format-user-id";
import { UserStatusBadge } from "@/features/shared/components/badges/user-status-badge";
import { Button } from "@/ui/components/button";
import {
    Mail,
    Phone,
    User,
    Hash,
    GraduationCap,
    Stethoscope,
    IdCard,
    Calendar,
    UserCircle,
    Award,
    AtSign,
    CircleDot,
    VenusAndMars,
    Pencil
} from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useAdminUserProfileStore } from "./context";

export function ProfileViewMode() {
    const store = useAdminUserProfileStore();
    const user = store.userDetail;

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
                        <ProfilePhoto
                            profileUrl={user?.profileUrl}
                            fullName={user?.fullName}
                        />
                        <ProfileContent user={user} />
                    </div>
                </div>
            )}
        </Observer>
    );
}

function ProfilePhoto({
    profileUrl,
    fullName,
}: {
    profileUrl?: string | null;
    fullName?: string;
}) {
    return (
        <div className="flex-shrink-0 w-[200px]">
            <div className="bg-surface rounded-lg shadow-sm border border-default p-6">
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
    );
}

function ProfileContent({ user }: { user: any }) {
    return (
        <div className="flex-1 space-y-6 min-w-0">
            <PersonalDetailsCard user={user} />
            {user.role.type.isDoctor && <MedicalDetailsCard user={user} />}
        </div>
    );
}

function ProfileCard({
    icon,
    title,
    children
}: {
    icon: React.ReactNode;
    title: string;
    children: React.ReactNode;
}) {
    return (
        <div className="bg-surface rounded-lg shadow-sm border border-default">
            <div className="px-6 py-4 border-b border-default">
                <div className="flex items-center gap-2">
                    {icon}
                    <h2 className="text-base-m font-semibold text-strong">{title}</h2>
                </div>
            </div>
            <div className="p-6">
                {children}
            </div>
        </div>
    );
}

function PersonalDetailsCard({ user }: { user: any }) {
    return (
        <ProfileCard icon={<UserCircle className="size-5 text-secondary" />} title="Personal Information">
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
    );
}

function MedicalDetailsCard({ user }: { user: any }) {
    return (
        <ProfileCard icon={<Stethoscope className="size-5 text-secondary" />} title="Medical Professional Details">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <DataField
                    icon={<GraduationCap className="size-4" />}
                    label="Qualification"
                    value={user.doctorDetail?.qualification}
                />
                <DataField
                    icon={<Stethoscope className="size-4" />}
                    label="Speciality"
                    value={user.doctorDetail?.speciality}
                />
                <DataField
                    icon={<IdCard className="size-4" />}
                    label="Doctor Registration Number"
                    value={user.doctorDetail?.registrationNo}
                />
                <DataField
                    icon={<Calendar className="size-4" />}
                    label="Career Start Date"
                    value={user.doctorDetail?.careerStartDate as unknown as React.ReactNode}
                />
                <DataField
                    icon={<Award className="size-4" />}
                    label="Years of Experience"
                    value={user.doctorDetail?.yearsOfExperience}
                />
            </div>
        </ProfileCard>
    );
}

function DataField({
    icon,
    label,
    value
}: {
    icon: React.ReactNode;
    label: string;
    value: React.ReactNode;
}) {
    return (
        <div>
            <label className="flex items-center gap-1.5 text-sm-m font-medium text-secondary mb-2">
                {icon}
                {label}
            </label>
            <div className="text-base-m text-default font-medium">
                {value || "-"}
            </div>
        </div>
    );
}
