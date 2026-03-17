import { ProfilePictureUpload as SharedProfilePictureUpload } from "@/features/common/shared/components/profile-upload";
import { patientManagementNamespace } from '@/i18n/namespaces';
import { Observer } from "mobx-react-lite";
import { usePatientUpsertStore } from "./store";

export function ProfilePictureUpload() {
    const store = usePatientUpsertStore();

    return (
        <Observer>
            {() => (
                <SharedProfilePictureUpload
                    image={store.profilePictureFile || store.patientDetails?.profilePictureUrl || null}
                    onImageSelected={(file) => store.handleFileSelect(file)}
                    onImageRemoved={() => store.handleFileSelect(null)}
                    extensions={store.profilePictureAllowedExtensions}
                    maxFileSizeInBytes={store.maxProfilePictureSize}
                    translations={{
                        placeholder: 'photoUpload.placeholder',
                        supportedFormats: 'photoUpload.supportedFormats',
                        maxSize: 'photoUpload.maxSize',
                        change: 'photoUpload.change',
                        remove: 'photoUpload.remove',
                        ns: patientManagementNamespace
                    }}
                    confirmRemove={!!(store.profilePictureFile || store.patientDetails?.profilePictureUrl)}
                    confirmRemoveTitle={store.t('photoUpload.confirmDelete', { ns: patientManagementNamespace })}
                />
            )}
        </Observer>
    );
}