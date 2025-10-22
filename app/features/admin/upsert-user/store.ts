import { AppError } from "@/core/error/app-error";
import { getBrowserFileDetails } from "@/core/utils/browser-file-utils";
import { formatFileSize } from "@/core/utils/file-size-fmt";
import { PROFILE_PICTURE_ALLOWED_FILE_EXTENSIONS, PROFILE_PICTURE_MAX_SIZE_IN_BYTES } from "@/domain/common/const/user-const";
import { Gender } from "@/domain/common/models/gender";
import type { RoleLookupItem } from "@/domain/common/models/role-lookup-item";
import { RolesLookupReq } from "@/domain/common/models/roles-lookup-models";
import { UserRoleType } from "@/domain/common/models/user-role-type";
import type { UserDetails } from "@/domain/usermgmt/models/user-detail";
import { lookupRoles } from "@/domain/usermgmt/services/roles-services";
import { getUserDetailById } from "@/domain/usermgmt/services/users-service";
import { DataState } from "@/ui/utils/data-state";
import { InputValue } from "@/ui/utils/input-value";
import { computed, makeObservable, observable, runInAction } from "mobx";
import { toast } from "sonner";
import type { UpsertFormCallbacks, UpsertFormData } from "./models";

export class UpsertUserStore {

    data: UpsertFormData;
    callbacks: UpsertFormCallbacks;

    // Basic Information
    firstName = new InputValue<string>("");
    lastName = new InputValue<string>("");
    username = new InputValue<string>("");
    email = new InputValue<string>("");
    phone = new InputValue<string>("");
    gender = new InputValue<Gender | null>(null);
    role = new InputValue<RoleLookupItem | null>(null);
    password = new InputValue<string>("");

    // Professional Information
    speciality = new InputValue<string>("");
    qualification = new InputValue<string>("");
    registrationNo = new InputValue<string>("");
    careerStartDate = new InputValue<string>("");
    experience = new InputValue<string>("");

    // Profile Picture
    isEditPictureModelOpen: boolean = false;
    selectedPictureFile: File | null = null;
    confirmedPictureFile: File | null = null;
    isOrginalPictureChanged: boolean = false;

    // States and Data
    initLoadState: DataState<undefined> = DataState.init();
    saveState: DataState<undefined> = DataState.init();
    updatePictureState: DataState<undefined> = DataState.init();
    roles: RoleLookupItem[] = [];

    get isEdit(): boolean {
        return this.data.userDetails !== null;
    }

    get userDetails() {
        return this.data.userDetails!;
    }

    get isDoctorRoleSelected(): boolean {
        if (this.role.value === null) return false;
        return this.role.value.type === UserRoleType.DOCTOR;
    }

    constructor({ data, callbacks }: { data: UpsertFormData; callbacks: UpsertFormCallbacks }) {
        this.data = data;
        this.callbacks = callbacks;
        makeObservable(this, {
            isDoctorRoleSelected: computed,
            initLoadState: observable.ref,
            saveState: observable.ref,
            updatePictureState: observable.ref,
            selectedPictureFile: observable.ref,
            confirmedPictureFile: observable.ref,
            isOrginalPictureChanged: observable,
            isEditPictureModelOpen: observable,
        });
    }

    setIsEditPictureModelOpen(isOpen: boolean) {
        runInAction(() => {
            this.isEditPictureModelOpen = isOpen;
        });
    }

    async loadInitData() {
        try {
            runInAction(() => {
                this.initLoadState = DataState.loading();
            });

            // load all the roles for selection
            const rolesLookUpReq = new RolesLookupReq({ searchQuery: null });
            const rolesLookupRes = (await lookupRoles(rolesLookUpReq)).getOrThrow();

            let resolvedUserDetails: UserDetails | null = null;
            if (this.isEdit) {
                // Get the fresh user details
                resolvedUserDetails = (await getUserDetailById(this.userDetails.id)).getOrThrow();
            }

            this.roles = rolesLookupRes.items;
            runInAction(() => {
                if (this.isEdit && resolvedUserDetails) {
                    this.data.userDetails = resolvedUserDetails;
                    this.callbacks.onLoadFreshUserDetails(resolvedUserDetails);
                }
                this.initLoadState = DataState.data(undefined);
            });
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.initLoadState = DataState.error(appError);
            });
        }
    }

    async submitForm() {
        await new Promise<void>(resolve => setTimeout(() => resolve(), 500));
        // Our Developer Implement Manually(AI Will not Implement)
    }

    async updatePicture() {
        await new Promise<void>(resolve => setTimeout(() => resolve(), 500));
        // Our Developer Implement Manually(AI Will not Implement)
    }

    async handleFileSelect(file: File | null) {
        if (!file) {
            // No file selected, clear the selected file
            runInAction(() => {
                this.selectedPictureFile = null;
                this.confirmedPictureFile = null;
                if (this.userDetails && this.userDetails.profileUrl) {
                    this.isOrginalPictureChanged = true;
                }
            });
            return;
        }

        const browserFile = getBrowserFileDetails(file);

        // Check for file extension
        if (
            !browserFile.extension ||
            !PROFILE_PICTURE_ALLOWED_FILE_EXTENSIONS.includes(browserFile.extension)
        ) {
            toast.error("Unsupported file type", {
                description: `Only ${PROFILE_PICTURE_ALLOWED_FILE_EXTENSIONS.map(ext => ext.toUpperCase()).join(", ")} files are supported. You uploaded a ${browserFile.extension?.toUpperCase() || "UNKNOWN"
                    } file. Please upload a supported image format.`,
            });
            return;
        }

        // Check for file size
        if (browserFile.sizeInBytes > PROFILE_PICTURE_MAX_SIZE_IN_BYTES) {
            toast.error("File size too large", {
                description: `The file size is ${formatFileSize(
                    browserFile.sizeInBytes
                )}, which exceeds the maximum limit of ${formatFileSize(
                    PROFILE_PICTURE_MAX_SIZE_IN_BYTES
                )}. Please upload a smaller file.`,
            });
            return;
        }

        // Open the image cropper dialog
        runInAction(() => {
            this.selectedPictureFile = file;
            this.isEditPictureModelOpen = true;
        });
    }

    async handleEditImageCompleted(blob: Blob) {
        runInAction(() => {
            this.isEditPictureModelOpen = false;
            this.selectedPictureFile = null;
            this.confirmedPictureFile = new File([blob], "profile-picture.jpg", { type: "image/jpeg" });
            this.isOrginalPictureChanged = true;
        });
    }

    async handleEditImageCancelled() {
        runInAction(() => {
            this.isEditPictureModelOpen = false;
            this.selectedPictureFile = null;
            this.confirmedPictureFile = null;
        });
    }
}
