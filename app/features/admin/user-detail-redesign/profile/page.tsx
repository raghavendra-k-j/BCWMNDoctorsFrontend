import { Gender } from "@/domain/common/models/gender";
import type { RoleLookupItem } from "@/domain/common/models/role-lookup-item";
import { Card, CardContent, CardHeader } from "@/ui/components/card/card";
import { Button } from "@/ui/components/button/button";
import { Avatar } from "@/ui/components/avatar/avatar";
import { SaveButton } from "@/features/shared/components/button/save-button";
import { EasyRetriableErrorState } from "@/features/shared/components/states/easy-retriable-error-state";
import { Center } from "@/ui/components/center";
import { SelectField } from "@/ui/components/select-field";
import { Spinner } from "@/ui/components/spinner";
import { TextField } from "@/ui/components/text-field";
import { Edit, UserMinus } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useRef, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { AdminUserProfileContext, useAdminUserProfileStore } from "./context";
import { AdminUserProfileStore } from "./store";

export default function UserProfilePage() {
    const { userId } = useParams<{ userId: string }>();
    const navigate = useNavigate();
    if (!userId) {
        throw new Error("User ID is required");
    }
    const storeRef = useRef<AdminUserProfileStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new AdminUserProfileStore({ userId: parseInt(userId), navigate });
    }
    const [editMode, setEditMode] = useState(false);

    return (
        <AdminUserProfileContext.Provider value={storeRef.current}>
            <Observer>
                {() => {
                    const store = storeRef.current;
                    if (!store) return null;
                    if (store.initLoadState.isLoading) {
                        return <Center><Spinner /></Center>;
                    }
                    if (store.initLoadState.isError) {
                        return <EasyRetriableErrorState error={store.initLoadState.error} onClickRetry={() => store.loadData()} />;
                    }
                    if (!editMode) {
                        return <ProfileViewCard onEdit={() => setEditMode(true)} />;
                    }
                    return <ProfileEditForm onCancel={() => setEditMode(false)} />;
                }}
            </Observer>
        </AdminUserProfileContext.Provider>
    );
}

function ProfileViewCard({ onEdit }: { onEdit: () => void }) {
    const store = useAdminUserProfileStore();
    const user = store.userDetail!;
    return (
        <div className="max-w-4xl mx-auto">
            <Card className="shadow-sm border">
                <CardHeader className="pb-4">
                    <div className="flex items-center justify-between">
                        <div className="flex gap-2">
                            <Button variant="default" size="sm" onClick={onEdit}>
                                <Edit className="w-4 h-4 mr-2" /> Edit Profile
                            </Button>
                            <Button variant="destructive" size="sm" onClick={() => {/* TODO: deactivate logic */}}>
                                <UserMinus className="w-4 h-4 mr-2" /> Deactivate Account
                            </Button>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <h3 className="text-lg font-semibold text-slate-900 mb-6">Personal Information</h3>
                    <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-6">
                        <div><dt className="text-sm font-medium text-slate-500">First Name</dt><dd className="mt-1 text-sm text-slate-900">{user.firstName}</dd></div>
                        <div><dt className="text-sm font-medium text-slate-500">Last Name</dt><dd className="mt-1 text-sm text-slate-900">{user.lastName || 'Not provided'}</dd></div>
                        <div><dt className="text-sm font-medium text-slate-500">Username</dt><dd className="mt-1 text-sm text-slate-900">{user.username}</dd></div>
                        <div><dt className="text-sm font-medium text-slate-500">Email Address</dt><dd className="mt-1 text-sm text-slate-900">{user.email}</dd></div>
                        <div><dt className="text-sm font-medium text-slate-500">Mobile Number</dt><dd className="mt-1 text-sm text-slate-900">{user.phone?.formatted || 'Not provided'}</dd></div>
                        <div><dt className="text-sm font-medium text-slate-500">Gender</dt><dd className="mt-1 text-sm text-slate-900">{user.gender.label}</dd></div>
                        <div><dt className="text-sm font-medium text-slate-500">Role</dt><dd className="mt-1 text-sm text-slate-900 font-medium">{user.role.name}</dd></div>
                    </dl>
                </CardContent>
            </Card>
        </div>
    );
}

function ProfileEditForm({ onCancel }: { onCancel: () => void }) {
    const store = useAdminUserProfileStore();
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        store.submitForm().then(() => onCancel());
    };
    return (
        <form onSubmit={handleSubmit} className="max-w-4xl mx-auto">
            <Card className="shadow-sm border">
                <CardHeader>
                    <h2 className="text-lg font-semibold">Edit Profile</h2>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5">
                        <TextField label="First Name" required field={store.firstName} placeholder="Enter first name" />
                        <TextField label="Last Name" required field={store.lastName} placeholder="Enter last name" />
                        <TextField label="Username" required field={store.username} placeholder="Enter username" />
                        <TextField label="Email" required field={store.email} placeholder="Enter email address" type="email" />
                        <TextField label="Mobile Number" required field={store.mobile} placeholder="Enter mobile number" />
                        <SelectField label="Gender" required field={store.gender} placeholder="Select gender" options={[Gender.FEMALE, Gender.MALE, Gender.OTHER]} valueGetter={(v: Gender | null) => v?.value || ""} valueSetter={(value: string) => value === "" ? null : Gender.fromValue(value)} optionValueGetter={(g: Gender) => g.value} optionLabelGetter={(g: Gender) => g.label} clearable={true} />
                        <SelectField 
                            label="Role" 
                            required 
                            field={store.role} 
                            placeholder="Select role" 
                            options={store.roles} 
                            valueGetter={(r: RoleLookupItem | null) => r?.id ?? ""} 
                            valueSetter={(value: number) => { 
                                const role = store.roles.find((r: RoleLookupItem) => r.id === Number(value)); 
                                return role || null; 
                            }} 
                            optionValueGetter={(r: RoleLookupItem) => r.id} 
                            optionLabelGetter={(r: RoleLookupItem) => r.name} 
                            clearable={true} 
                        />
                        <Observer>
                            {() => {
                                if (!store.isDoctorRoleSelected) return null;
                                return (<>
                                    <TextField label="Speciality" field={store.speciality} placeholder="Enter speciality" />
                                    <TextField label="Qualification" field={store.qualification} placeholder="Enter qualification" />
                                    <TextField label="Registration Number" field={store.registrationNo} placeholder="Enter registration number" />
                                    <TextField label="Career Start Date" field={store.careerStartDate} placeholder="Enter career start date" type="date" />
                                </>);
                            }}
                        </Observer>
                    </div>
                    <div className="mt-8 pt-5 border-t border-slate-200 flex justify-end gap-3">
                        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
                        <SaveButton text={store.submitState.isLoading ? "Saving..." : "Save Changes"} type="submit" loading={store.submitState.isLoading} disabled={store.submitState.isLoading} />
                    </div>
                </CardContent>
            </Card>
        </form>
    );
}
