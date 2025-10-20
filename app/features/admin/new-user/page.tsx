import { AppError } from "@/core/error/app-error";
import { Gender } from "@/domain/common/models/gender";
import type { RoleLookupItem } from "@/domain/common/models/role-lookup-item";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { SaveButton } from "@/features/shared/components/button/save-button";
import { EasyRetriableErrorState } from "@/features/shared/components/states/easy-retriable-error-state";
import { adminUsersListRoute } from "@/features/shared/routes/admin-routes";
import { Center } from "@/ui/components/center";
import { SelectField } from "@/ui/components/select-field";
import { Spinner } from "@/ui/components/spinner";
import { TextField } from "@/ui/components/text-field";
import { UserPlus, Users } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useRef } from "react";
import { useNavigate } from "react-router";
import { AdminNewUserContext, useAdminNewUserStore } from "./context";
import { AdminNewUserStore } from "./store";


export default function AdminNewUserPage() {
    const navigate = useNavigate();
    const storeRef = useRef<AdminNewUserStore | null>(null);
export default function AdminNewUserPage() {
    const navigate = useNavigate();
    const storeRef = useRef<AdminNewUserStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new AdminNewUserStore({
            navigate: navigate,
        });
    }
    return (<AdminNewUserContext.Provider value={storeRef.current}>
        <PageInner />
    </AdminNewUserContext.Provider>);
}

function PageInner() {
    const store = useAdminNewUserStore();
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        store.submitForm();
    }
    return (
        <AdminFixedMain asChild>
            <form onSubmit={handleSubmit}>
                <Header />
                <AdminScrollableContainer className="p-6">
                    <Observer>
                        {() => {
                            if (store.initLoadState.isLoaded) {
                                return <NewUserForm />;
                            }
                            else if (store.initLoadState.isError) {
                                const appError = AppError.fromAny(store.initLoadState.error);
                                return (<EasyRetriableErrorState
                                    error={appError}
                                    onClickRetry={() => store.loadInitData()}
                                />);
                            }
                            return (<Center><Spinner /></Center>);
                        }}
                    </Observer>
                </AdminScrollableContainer>
            </form>
        </AdminFixedMain >
    );
}



function Header() {
    const store = useAdminNewUserStore();
    return (<AdminPageHeaderBar>
        <AdminTitleGroup>
            <AdminPageCrumb
                title="Users"
                variant="inactive"
                to={adminUsersListRoute}
                icon={Users}
            />
            <AdminPageCrumbSeparator />
            <AdminPageCrumb
                title="New User"
                variant="active"
                icon={UserPlus}
            />
        </AdminTitleGroup>
        <Observer>
            {() => (
                <SaveButton
                    text="Save"
                    type="submit"
                    loading={store.submitState.isLoading}
                    disabled={store.submitState.isLoading}
                />
            )}
        </Observer>
    </AdminPageHeaderBar>);
}


function NewUserForm() {
    const store = useAdminNewUserStore();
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
                    return (<>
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
                    </>);
                }}
            </Observer>
        </div>
    </>);
}