import { Gender } from "@/domain/common/models/gender";
import { Card, CardContent, CardHeader } from "@/ui/components/card/card";
import { Button } from "@/ui/components/button/button";
import { Avatar } from "@/ui/components/avatar/avatar";
import { SaveButton } from "@/features/shared/components/button/save-button";
import { EasyRetriableErrorState } from "@/features/shared/components/states/easy-retriable-error-state";
import { Center } from "@/ui/components/center";
import { SelectField } from "@/ui/components/select-field";
import { Spinner } from "@/ui/components/spinner";
import { TextField } from "@/ui/components/text-field";
import { Edit, UserMinus, User } from "lucide-react";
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
        <div className="max-w-2xl mx-auto mt-8">
            <Card className="shadow-sm border">
                <CardHeader className="pb-4">
                    <div className="flex items-center gap-4">
                        <Avatar
                            id={user.id.toString()}
                            name={user.fullName}
                            imageUrl={user.profileUrl}
                            sizeClass="w-20 h-20"
                            textSizeClass="text-2xl"
                        />
                        <div>
                            <div className="flex items-center gap-3">
                                <h1 className="text-2xl font-bold text-slate-900">{user.fullName}</h1>
                                <span className={`bg-green-100 text-green-800 text-xs font-semibold px-2.5 py-0.5 rounded-full`}>
                                    {user.status.label}
                                </span>
                            </div>
                            <p className="text-slate-500 mt-1">Role: <span className="font-medium text-slate-600">{user.role.name}</span>  |  ID: <span className="font-medium text-slate-600">#{user.id}</span></p>
                        </div>
                    </div>
                    <div className="flex gap-2 mt-4">
                        <Button variant="default" onClick={onEdit}>
                            <Edit className="w-4 h-4 mr-2" /> Edit
                        </Button>
                        <Button variant="destructive" onClick={() => {/* TODO: deactivate logic */}}>
                            <UserMinus className="w-4 h-4 mr-2" /> Deactivate
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    <h3 className="text-lg font-semibold text-slate-900 mb-6">Personal Information</h3>
                    <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-8">
                        <div><dt className="text-sm font-medium text-slate-500">First Name</dt><dd className="mt-1 text-sm text-slate-900">{user.firstName}</dd></div>
                        <div><dt className="text-sm font-medium text-slate-500">Last Name</dt><dd className="mt-1 text-sm text-slate-900">{user.lastName}</dd></div>
                        <div><dt className="text-sm font-medium text-slate-500">Username</dt><dd className="mt-1 text-sm text-slate-900">{user.username}</dd></div>
                        <div><dt className="text-sm font-medium text-slate-500">Email Address</dt><dd className="mt-1 text-sm text-slate-900">{user.email}</dd></div>
                        <div><dt className="text-sm font-medium text-slate-500">Mobile Number</dt><dd className="mt-1 text-sm text-slate-900">{user.phone?.formatted}</dd></div>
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
        store.submitForm();
    };
    return (
        <form onSubmit={handleSubmit} className="max-w-2xl mx-auto mt-8">
            <Card className="shadow-sm border">
                <CardHeader>
                    <div className="flex items-center gap-4">
                        <Avatar
                            id={store.userId.toString()}
                            name={store.firstName.value + ' ' + store.lastName.value}
                            imageUrl={store.userDetail?.profileUrl}
                            sizeClass="w-20 h-20"
                            textSizeClass="text-2xl"
                        />
                        <h2 className="text-xl font-bold">Edit Profile</h2>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
                        <TextField label="First Name" required field={store.firstName} placeholder="Enter first name" />
                        <TextField label="Last Name" required field={store.lastName} placeholder="Enter last name" />
                        <TextField label="Username" required field={store.username} placeholder="Enter username" />
                        <TextField label="Email" required field={store.email} placeholder="Enter email address" type="email" />
                        <TextField label="Mobile Number" required field={store.mobile} placeholder="Enter mobile number" />
                        <SelectField label="Gender" required field={store.gender} placeholder="Select gender" options={[Gender.FEMALE, Gender.MALE, Gender.OTHER]} valueGetter={(v: Gender | null) => v?.value || ""} valueSetter={(value: string) => value === "" ? null : Gender.fromValue(value)} optionValueGetter={(g: Gender) => g.value} optionLabelGetter={(g: Gender) => g.label} clearable={true} />
                        <SelectField label="Role" required field={store.role} placeholder="Select role" options={store.roles} valueGetter={(r: any | null) => r?.id ?? ""} valueSetter={(value: number) => { const role = store.roles.find(r => r.id === Number(value)); return role || null; }} optionValueGetter={(r: any) => r.id} optionLabelGetter={(r: any) => r.name} clearable={true} />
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

function EditUserForm() {
    const store = useAdminUserProfileStore();
    return (<>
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
            <SelectField
                label="Role"
                required
                field={store.role}
                placeholder="Select role"
                options={store.roles}
                valueGetter={(r: any | null) => r?.id ?? ""}
                valueSetter={(value: number) => {
                    const role = store.roles.find(r => r.id === Number(value));
                    return role || null;
                }}
                optionValueGetter={(r: any) => r.id}
                optionLabelGetter={(r: any) => r.name}
                clearable={true}
            />
            <Observer>
                {() => {
                    if (!store.isDoctorRoleSelected) {
                        return null;
                    }
                    return (<>
                        <TextField
                            label="Speciality"
                            field={store.speciality}
                            placeholder="Enter speciality"
                        />
                        <TextField
                            label="Qualification"
                            field={store.qualification}
                            placeholder="Enter qualification"
                        />
                        <TextField
                            label="Registration Number"
                            field={store.registrationNo}
                            placeholder="Enter registration number"
                        />
                        <TextField
                            label="Career Start Date"
                            field={store.careerStartDate}
                            placeholder="Enter career start date"
                            type="date"
                        />
                    </>);
                }}
            </Observer>
        </div>
    </>);
}