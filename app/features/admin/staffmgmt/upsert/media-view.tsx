import { DocumentUpload } from "@/features/common/shared/components/document-upload";
import { ProfilePictureUpload } from "@/features/common/shared/components/profile-upload";
import { SignatureUpload } from "@/features/common/shared/components/signature-upload"; // Updated import
import { staffMgmtNamespace } from '@/i18n/namespaces';
import { FieldLabel } from "@/ui/components/field/field";
import { Observer } from "mobx-react-lite";
import { useStaffUpsertStore } from "./store";


export function StaffProfilePictureView() {
    const store = useStaffUpsertStore();
    return (
        <Observer>
            {() => (<ProfilePictureUpload
                image={store.staffDetails?.profilePictureUrl}
                onImageSelected={file => store.handleProfilePictureSelect(file)}
                onImageRemoved={() => store.handleProfilePictureSelect(null)}
                extensions={store.profilePictureAllowedExtensions}
                maxFileSizeInBytes={store.profilePictureMaxFileSize}
                translations={{
                    placeholder: 'staffUpsert.photoUpload.placeholder',
                    supportedFormats: 'staffUpsert.photoUpload.supportedFormats',
                    maxSize: 'staffUpsert.photoUpload.maxSize',
                    change: 'staffUpsert.photoUpload.change',
                    remove: 'staffUpsert.photoUpload.remove',
                    ns: staffMgmtNamespace
                }}
                confirmRemove={!!store.staffDetails?.profilePictureUrl}
                confirmRemoveTitle={store.t('staffUpsert.photoUpload.confirmDelete', { ns: staffMgmtNamespace })}
            />)}
        </Observer>
    );
}

//region Registration Certificate View
export function StaffRegistrationCertificateView() {
    const store = useStaffUpsertStore();
    return (
        <Observer>
            {() => (<DocumentUpload
                label={store.t('staffUpsert.certUpload.label', { ns: staffMgmtNamespace })}
                fileUrl={store.staffDetails?.doctorDetails?.registrationCertificateUrl}
                onFileSelected={(file) => store.handleRegistrationCertificateSelect(file)}
                onDelete={() => store.handleRegistrationCertificateSelect(null)}

                changeLabel={store.t('staffUpsert.certUpload.change', { ns: staffMgmtNamespace })}
                deleteTooltip={store.t('staffUpsert.certUpload.delete', { ns: staffMgmtNamespace })}
                viewLabel={store.t('staffUpsert.certUpload.view', { ns: staffMgmtNamespace })}

                allowedFileTypes={store.registrationCertificateAllowedExtensions}
                maxSize={store.registrationCertificateMaxFileSize}
                confirmDelete={!!store.staffDetails?.doctorDetails?.registrationCertificateUrl}
                confirmDeleteTitle={store.t('staffUpsert.certUpload.confirmDelete', { ns: staffMgmtNamespace })}
            />)}
        </Observer>
    );
}
//endregion

//region Digital Signature View
export function StaffDigitalSignatureView() {
    const store = useStaffUpsertStore();

    return (
        <Observer>
            {() => (
                <div className="flex flex-col gap-2">
                    <FieldLabel>{store.t('staffUpsert.signUpload.label', { ns: staffMgmtNamespace })}</FieldLabel>
                    <SignatureUpload
                        image={store.staffDetails?.doctorDetails?.digitalSignatureUrl ?? null}
                        onImageSelected={(file) => store.handleDigitalSignatureSelect(file)}
                        onImageRemoved={() => store.handleDigitalSignatureSelect(null)}

                        translations={{
                            placeholder: 'staffUpsert.photoUpload.placeholder',
                            supportedFormats: 'staffUpsert.photoUpload.supportedFormats',
                            maxSize: 'staffUpsert.photoUpload.maxSize',
                            change: 'staffUpsert.signUpload.change',
                            remove: 'staffUpsert.signUpload.delete',
                            view: 'staffUpsert.signUpload.view',
                            ns: staffMgmtNamespace
                        }}

                        extensions={store.digitalSignatureAllowedExtensions}
                        maxFileSizeInBytes={store.digitalSignatureMaxFileSize}
                        confirmRemove={!!store.staffDetails?.doctorDetails?.digitalSignatureUrl}
                        confirmRemoveTitle={store.t('staffUpsert.signUpload.confirmDelete', { ns: staffMgmtNamespace })}
                    />
                </div>
            )}
        </Observer>
    );
}
//endregion
