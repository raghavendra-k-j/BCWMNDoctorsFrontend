import { AdminFixedContainer, AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { AdminSubAppBar, AdminSubAppBarActions, AdminSubAppBarTitle } from "@/features/shared/components/admin-containers/admin-subappbar";
import { Button } from "@/ui/components/button";
import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { UpsertUserForm } from "../../upsert-user/form";
import { UpsertUserStore } from "../../upsert-user/store";
import { useAdminUserDetailsStore } from "../context";
import { useUserDetailsProfileStore } from "./context";
import { EditUserProfileContext, useEditUserProfileStore } from "./edit-context";
import { EditUserProfileStore } from "./edit-store";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";

export function EditModePageInner() {
    const userDetailsStore = useAdminUserDetailsStore();
    const profileStore = useUserDetailsProfileStore();
    const editProfileStoreRef = useRef<EditUserProfileStore | null>(null);
    if (!editProfileStoreRef.current) {
        const upsertStore = new UpsertUserStore({
            userDetails: userDetailsStore.userDetails,
            onLoadInitData: (userDetails) => {
                if (!userDetails) return;
                userDetailsStore.updateUserDetails(userDetails);
            }
        });
        editProfileStoreRef.current = new EditUserProfileStore({
            profileStore: profileStore,
            upsertUserStore: upsertStore,
        });
    }
    const editProfileStore = editProfileStoreRef.current;
    const upsertStore = editProfileStore.upsertUserStore;

    useEffect(() => {
        if (upsertStore.initDataLoadState.isInit) {
            upsertStore.loadInitData();
        }
    }, [upsertStore]);


    return (<EditUserProfileContext.Provider value={editProfileStoreRef.current}>
        <Observer>
            {() => {
                if (upsertStore.initDataLoadState.isLoaded) {
                    return <EditModePageInnerContent />;
                }
                else if (upsertStore.initDataLoadState.isError) {
                    return (<AdminPageError
                        appError={upsertStore.initDataLoadState.error!}
                        onRetry={() => upsertStore.loadInitData()}
                    />);
                }
                else if (upsertStore.initDataLoadState.isLoading) {
                    return <AdminPageLoader />;
                }
                return null;
            }}
        </Observer>
    </EditUserProfileContext.Provider>);
}

function EditModePageInnerContent() {
    const userDetailsStore = useAdminUserDetailsStore();
    const editStore = useEditUserProfileStore();

    return (
        <AdminFixedContainer>
            <AdminSubAppBar>
                <AdminSubAppBarTitle>Edit Profile</AdminSubAppBarTitle>
                <AdminSubAppBarActions>
                    <Button
                        size="sm"
                        variant="outline"
                        onClick={() => editStore.exitEditMode()}
                    >
                        Cancel
                    </Button>
                    <Observer>
                        {() => (<Button
                            loading={editStore.upsertUserStore.saveState.isLoading}
                            size="sm"
                            onClick={() => editStore.save()}
                        >
                            Save
                        </Button>)}
                    </Observer>
                </AdminSubAppBarActions>
            </AdminSubAppBar>
            <AdminScrollableContainer>
                <UpsertUserForm
                    userDetails={userDetailsStore.userDetails}
                    store={editStore.upsertUserStore}
                />
            </AdminScrollableContainer>
            <Observer>
                {() => (
                    <ConfirmationDialog
                        open={editStore.showConfirmExitEditModal}
                        onOpenChange={(open) => {
                            if (!open) {
                                editStore.showConfirmExitEditModal = false;
                            }
                        }}
                        title="Discard Changes?"
                        description="Unsaved changes will be lost. Do you want to continue?"
                        confirmLabel="Discard Changes"
                        cancelLabel="Cancel"
                        onConfirm={() => editStore.confirmExitEditMode()}
                        variant="destructive"
                    />
                )}
            </Observer>
        </AdminFixedContainer>
    );
}