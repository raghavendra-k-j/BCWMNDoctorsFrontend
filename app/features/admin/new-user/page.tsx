import { AppError } from "@/core/error/app-error";
import { CreateUserReq } from "@/domain/usermgmt/models/create-user-models";
import { createUser } from "@/domain/usermgmt/services/users-service";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { SaveButton } from "@/features/shared/components/button/save-button";
import { adminUsersListRoute } from "@/features/shared/routes/admin-routes";
import { UserPlus, Users } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useRef } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { UpsertUserForm } from "../upsert-user/form";
import { AdminNewUserContext } from "./context";
import { AdminNewUserStore } from "./store";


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
    const navigate = useNavigate();
    const formStoreRef = useRef<any>(null);

    const handleSave = async () => {
        if (formStoreRef.current) {
            await formStoreRef.current.submitForm();
        }
    };

    const handleFormSave = async (data: any) => {
        try {
            const req = new CreateUserReq({
                firstName: data.firstName,
                lastName: data.lastName,
                username: data.username,
                email: data.email,
                mobile: data.phone,
                gender: data.gender,
                roleId: data.role.id,
                password: data.password!,
                speciality: data.speciality || null,
                qualification: data.qualification || null,
                registrationNo: data.registrationNo || null,
                careerStartDate: data.careerStartDate || null,
            });

            const userId = (await createUser(req)).getOrThrow();
            toast.success("User created successfully!");
            navigate(`/admin/users/${userId}`);
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            toast.error(appError.message);
            throw error;
        }
    };

    return (<AdminFixedMain>

        {/* Header */}
        <AdminPageHeaderBar>

            {/* Title and BreadCrumbs */}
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

            {/* Action Buttons */}
            <Observer>
                {() => (
                    <SaveButton
                        text="Save"
                        type="button"
                        onClick={handleSave}
                    />
                )}
            </Observer>

        </AdminPageHeaderBar>

        {/* Main Content */}
        <AdminScrollableContainer>

            <UpsertUserForm
                data={{
                    userDetails: null,
                }}
                callbacks={{
                    onSave: handleFormSave
                }}
                onStoreReady={(store) => {
                    formStoreRef.current = store;
                }}
            />

        </AdminScrollableContainer>

    </AdminFixedMain>);
}




// function PageInner() {
//     const store = useAdminNewUserStore();

//     const handleSave = async (data: UpsertUserData): Promise<boolean> => {
//         try {
//             const req = new CreateUserReq({
//                 firstName: data.firstName,
//                 lastName: data.lastName,
//                 username: data.username,
//                 email: data.email,
//                 mobile: data.mobile,
//                 gender: data.gender!,
//                 roleId: data.role!.id,
//                 password: data.password!,
//                 speciality: data.speciality || null,
//                 qualification: data.qualification || null,
//                 registrationNo: data.registrationNo || null,
//                 careerStartDate: data.careerStartDate || null,
//             });
//             const userId = (await createUser(req)).getOrThrow();
//             toast.success("User created successfully!");
//             store.navigate(`/admin/users/${userId}`);
//             return true;
//         }
//         catch (error) {
//             const appError = AppError.fromAny(error);
//             toast.error(appError.message);
//             return false;
//         }
//     };

//     return (
//         <UpsertUserForm
//             callbacks={{ onSave: handleSave }}
//             isEditMode={false}
//             title="New User"
//             showHeader={true}
//         />
//     );
// }