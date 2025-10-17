import { Gender } from "@/domain/common/models/gender"
import type { RoleLookupItem } from "@/domain/common/models/role-lookup-item"
import { SelectField } from "@/ui/components/select-field"
import { TextField } from "@/ui/components/text-field"
import { Observer } from "mobx-react-lite"
import type { AdminUserProfileEditStore } from "../stores/edit-store"

export interface ProfileEditFormProps {
  store: AdminUserProfileEditStore
}

export function ProfileEditForm({ store }: ProfileEditFormProps) {
  return (
    <div className="bg-surface shadow-sm p-6 rounded grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-6">
      <TextField
        label="First Name"
        required
        field={store.firstName}
        placeholder="Enter first name"
      />
      <TextField
        label="Last Name"
        required
        field={store.lastName}
        placeholder="Enter last name"
      />
      <TextField
        label="Username"
        required
        field={store.username}
        placeholder="Enter username"
      />
      <SelectField
        label="Gender"
        required
        field={store.gender}
        placeholder="Select gender"
        options={[Gender.FEMALE, Gender.MALE, Gender.OTHER]}
        valueGetter={(v: Gender | null) => v?.value || ""}
        valueSetter={(value: string) => value === "" ? null : Gender.fromValue(value)}
        optionValueGetter={(g: Gender) => g.value}
        optionLabelGetter={(g: Gender) => g.label}
        clearable={true}
      />
      <TextField
        label="Email"
        required
        field={store.email}
        placeholder="Enter email address"
        type="email"
      />
      <TextField
        label="Mobile Number"
        required
        field={store.mobile}
        placeholder="Enter mobile number"
      />
      <SelectField
        label="Role"
        required
        field={store.role}
        placeholder="Select role"
        options={store.roles}
        valueGetter={(r: RoleLookupItem | null) => r?.id ?? ""}
        valueSetter={(value: number) => {
          const role = store.roles.find(r => r.id === Number(value));
          return role || null;
        }}
        optionValueGetter={(r: RoleLookupItem) => r.id}
        optionLabelGetter={(r: RoleLookupItem) => r.name}
        clearable={true}
      />
      <Observer>
        {() => {
          if (!store.isDoctorRoleSelected) {
            return null;
          }
          return (
            <>
              <TextField
                label="Qualification"
                required
                field={store.qualification}
                placeholder="Enter qualification"
              />
              <TextField
                label="Speciality"
                required
                field={store.speciality}
                placeholder="Enter speciality"
              />
              <TextField
                label="Registration Number"
                required
                field={store.registrationNo}
                placeholder="Enter registration number"
              />
              <TextField
                label="Career Start Date"
                required
                field={store.careerStartDate}
                placeholder="Enter career start date"
                type="date"
              />
            </>
          );
        }}
      </Observer>
    </div>
  )
}
