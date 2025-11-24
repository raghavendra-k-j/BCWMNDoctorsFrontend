import { formatFileSize } from "@/core/utils/file-size-fmt";
import { PROFILE_PICTURE_ALLOWED_FILE_EXTENSIONS, PROFILE_PICTURE_ALLOWED_FILE_TYPES, PROFILE_PICTURE_MAX_SIZE_IN_BYTES } from "@/domain/common/const/staff-const";
import { ImagePickerWithCropper, useImagePickerWithCropper, ImageUploadContainer } from "@/features/shared/components/picture-upload";
import { MEDICAL_CERT_ALLOWED_EXTENSIONS, MEDICAL_CERT_ALLOWED_FILE_TYPES, MEDICAL_CERT_MAX_SIZE, SIGNATURE_ALLOWED_EXTENSIONS, SIGNATURE_ALLOWED_FILE_TYPES, SIGNATURE_MAX_SIZE } from "@/domain/common/const/staff-const";
import { serverFileUrl } from "@/infra/api/server-file";
import { Button } from "@/ui/components/button";
import { TooltipView } from "@/ui/components/tooltip";
import { cn } from "@/ui/utils/cn";
import { CircleUserRound, Trash2, FileText, Edit } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useStaffUpsertStore } from "./store";
import { staffManagementNamespace } from '@/i18n/namespaces';


//region Profile Picture View
export function StaffProfilePictureView() {
    const store = useStaffUpsertStore();
    return (
        <ImagePickerWithCropper
            onImageSelected={file => store.handleProfilePictureSelect(file)}
            extensions={PROFILE_PICTURE_ALLOWED_FILE_EXTENSIONS}
            maxFileSizeInBytes={PROFILE_PICTURE_MAX_SIZE_IN_BYTES}
        >
            <StaffProfilePictureContent />
        </ImagePickerWithCropper>
    );
}

//region Registration Certificate View
export function StaffRegistrationCertificateView() {
    const store = useStaffUpsertStore();
    return (
        <ImageUploadContainer
            onFileSelected={(file) => store.handleRegistrationCertificateSelect(file)}
            accept={{ 'application/pdf': ['.pdf'], 'image/jpeg': ['.jpg', '.jpeg'], 'image/png': ['.png'] }}
            maxSize={MEDICAL_CERT_MAX_SIZE}
            render={({ open, getInputProps }) => <StaffRegistrationCertificateContent openFileDialog={open} getInputProps={getInputProps} />}
        />
    );
}

function StaffRegistrationCertificateContent({ openFileDialog, getInputProps }: { openFileDialog: () => void; getInputProps: () => any }) {
    const store = useStaffUpsertStore();
    return (
        <Observer>
            {() => {
                const staffDetails = store.staffDetails;
                const certUrl = staffDetails?.doctorDetails?.registrationCertificateUrl;
                const isImage = !!certUrl && (certUrl.endsWith('.jpg') || certUrl.endsWith('.jpeg') || certUrl.endsWith('.png'));
                return (
                    <div className="flex flex-col gap-3">
                        <label className="text-sm font-medium">{store.t('field_registration_certificate_label', { ns: staffManagementNamespace })}</label>
                        <input {...getInputProps()} />

                        {certUrl ? (
                            <div className="flex flex-col gap-3">
                                {/* Certificate Preview */}
                                <div className="border-2 border-dashed border-default rounded p-4 min-h-48 flex items-center justify-center">
                                    {isImage ? (
                                        <img src={serverFileUrl(certUrl)} className="max-h-44 object-contain rounded" />
                                    ) : (
                                        <div className="flex flex-col items-center gap-2 text-center">
                                            <FileText className="size-12 text-tertiary" />
                                            <a 
                                                className="text-primary underline font-medium" 
                                                href={serverFileUrl(certUrl)} 
                                                target="_blank" 
                                                rel="noreferrer"
                                            >
                                                {store.t('field_registration_certificate_view_download', { ns: staffManagementNamespace })}
                                            </a>
                                        </div>
                                    )}
                                </div>

                                {/* Action Buttons */}
                                <div className="flex gap-3">
                                    <TooltipView 
                                        trigger={
                                            <Button
                                                type="button"
                                                variant="destructive-outline"
                                                size="icon"
                                                onClick={() => store.handleRegistrationCertificateSelect(null)}
                                            >
                                                <Trash2 className="size-4" />
                                            </Button>
                                        } 
                                        content={store.t('field_registration_certificate_delete', { ns: staffManagementNamespace })}
                                    />
                                    <Button 
                                        type="button" 
                                        variant="outline" 
                                        onClick={openFileDialog} 
                                        className="flex-1"
                                    >
                                        {store.t('field_registration_certificate_change', { ns: staffManagementNamespace })}
                                    </Button>
                                </div>
                            </div>
                        ) : (
                            <div 
                                className="border-2 border-dashed border-default rounded p-6 min-h-48 flex flex-col items-center justify-center text-center cursor-pointer hover:border-primary transition-colors"
                                onClick={openFileDialog}
                            >
                                <FileText className="size-14 text-tertiary mb-3" />
                                <div className="text-tertiary text-sm">
                                    {`Supports ${MEDICAL_CERT_ALLOWED_FILE_TYPES.join(', ')} `}
                                    <span className="whitespace-nowrap">{`up to ${formatFileSize(MEDICAL_CERT_MAX_SIZE)}`}</span>
                                </div>
                                    <div className="text-tertiary text-sm font-semibold mt-3">
                                    {store.t('field_registration_certificate_upload', { ns: staffManagementNamespace })}
                                </div>
                            </div>
                        )}
                    </div>
                );
            }}
        </Observer>
    );
}
//endregion

//region Digital Signature View
export function StaffDigitalSignatureView() {
    const store = useStaffUpsertStore();
    return (
        <ImagePickerWithCropper
            onImageSelected={file => store.handleDigitalSignatureSelect(file)}
            extensions={SIGNATURE_ALLOWED_EXTENSIONS.map((e: string) => e.replace('.', ''))}
            maxFileSizeInBytes={SIGNATURE_MAX_SIZE}
            aspectRatio={4}
        >
            <StaffDigitalSignatureContent />
        </ImagePickerWithCropper>
    );
}

function StaffDigitalSignatureContent() {
    const { open: openFileDialog, getInputProps, getRootProps, isDragActive } = useImagePickerWithCropper();
    const store = useStaffUpsertStore();
    return (
        <Observer>
            {() => {
                const staffDetails = store.staffDetails;
                const url = staffDetails?.doctorDetails?.digitalSignatureUrl;
                return (
                    <div className="flex flex-col gap-3">
                        <label className="text-sm font-medium">{store.t('field_digital_signature_label', { ns: staffManagementNamespace })}</label>
                        <input {...getInputProps()} />

                        {url ? (
                            <div className="flex flex-col gap-3">
                                {/* Signature Preview */}
                                <div className="border-2 border-dashed border-default rounded p-4 h-48 flex items-center justify-center">
                                    <img src={serverFileUrl(url)} className="object-contain max-h-full max-w-full" />
                                </div>

                                {/* Action Buttons */}
                                <div className="flex gap-3">
                                    <TooltipView 
                                        trigger={
                                            <Button 
                                                type="button" 
                                                variant="destructive-outline" 
                                                size="icon" 
                                                onClick={() => store.handleDigitalSignatureSelect(null)}
                                            >
                                                <Trash2 className="size-4" />
                                            </Button>
                                        } 
                                        content={store.t('field_digital_signature_delete', { ns: staffManagementNamespace })}
                                    />
                                    <Button 
                                        type="button" 
                                        variant="outline" 
                                        className="flex-1" 
                                        onClick={openFileDialog}
                                    >
                                        {store.t('field_digital_signature_change', { ns: staffManagementNamespace })}
                                    </Button>
                                </div>
                            </div>
                        ) : (
                            <div 
                                {...getRootProps()}
                                className={cn(
                                    "border-2 border-dashed border-default rounded p-6 h-48 flex flex-col items-center justify-center text-center cursor-pointer transition-colors",
                                    isDragActive ? "border-primary bg-primary-50" : "hover:border-primary"
                                )}
                                onClick={openFileDialog}
                            >
                                <Edit className="size-14 text-tertiary mb-3" />
                                <div className="text-tertiary text-sm">
                                    {`Supports ${SIGNATURE_ALLOWED_FILE_TYPES.join(', ')} `}
                                    <span className="whitespace-nowrap">{`up to ${formatFileSize(SIGNATURE_MAX_SIZE)}`}</span>
                                </div>
                                <div className="text-tertiary text-sm font-semibold mt-3">
                                    {store.t('field_digital_signature_upload', { ns: staffManagementNamespace })}
                                </div>
                            </div>
                        )}
                    </div>
                );
            }}
        </Observer>
    );
}
//endregion

function StaffProfilePictureContent() {
    const { open: openFileDialog, getInputProps, getRootProps, isDragActive } = useImagePickerWithCropper();
    const store = useStaffUpsertStore();
    return (
        <Observer>
            {() => {
                const staffDetails = store.staffDetails;
                const profilePictureUrl = staffDetails?.profilePictureUrl;
                return (
                    <div className="flex flex-col">
                        <input {...getInputProps()} />

                        {/* Image Area */}
                        <div className="size-48 lg:size-56 shrink-0">
                            {profilePictureUrl ? (
                                <div className="size-full">
                                    <img
                                        className="object-cover rounded size-full"
                                        src={serverFileUrl(profilePictureUrl)}
                                    />
                                </div>
                            ) : (
                                <ProfilePicturePlaceholder
                                    openFileDialog={openFileDialog}
                                    getRootProps={getRootProps}
                                    getInputProps={getInputProps}
                                    isDragActive={isDragActive}
                                />
                            )}
                        </div>

                        {/* Action Buttons */}
                        {profilePictureUrl && (
                            <div className="flex gap-3 mt-3">
                                <TooltipView
                                    trigger={<Button
                                        type="button"
                                        variant="destructive-outline"
                                        size="icon"
                                        onClick={() => store.handleProfilePictureSelect(null)}
                                    >
                                        <Trash2 className="size-4" />
                                    </Button>}
                                    content={store.t('field_profile_picture_remove', { ns: staffManagementNamespace })}>
                                </TooltipView>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        className="flex-1"
                                        onClick={openFileDialog}
                                    >
                                        {store.t('field_profile_picture_choose_file', { ns: staffManagementNamespace })}
                                    </Button>
                            </div>
                        )}

                    </div>
                );
            }}
        </Observer>
    );
}

function ProfilePicturePlaceholder({
    openFileDialog,
    getRootProps,
    getInputProps,
    isDragActive,
}: {
    openFileDialog: () => void;
    getRootProps: () => any;
    getInputProps: () => any;
    isDragActive: boolean;
}) {
    const store = useStaffUpsertStore();
    return (
        <div
            {...getRootProps()}
            className={cn(
                "size-full border-2 border-dashed border-default rounded flex flex-col items-center justify-center p-5 text-center cursor-pointer",
                isDragActive && "border-primary bg-primary-50"
            )}
            onClick={openFileDialog}
            tabIndex={0}
        >
            <CircleUserRound className="size-18 text-tertiary mb-4" />
            <div className="text-tertiary text-sm mt-1">
                {`Supports ${PROFILE_PICTURE_ALLOWED_FILE_TYPES.join(", ")} `}
                <span className="whitespace-nowrap">{`up to ${formatFileSize(PROFILE_PICTURE_MAX_SIZE_IN_BYTES)}`}</span>
            </div>
            <div className="text-tertiary text-sm font-semibold mt-4">
                {store.t('field_profile_picture_upload_placeholder', { ns: staffManagementNamespace })}
                <button
                    type="button"
                    className="underline text-primary cursor-pointer"
                    tabIndex={-1}
                    onClick={e => {
                        e.stopPropagation();
                        openFileDialog();
                    }}
                >
                    click here
                </button>{" "}
                to upload
            </div>
        </div>
    );
}
//endregion