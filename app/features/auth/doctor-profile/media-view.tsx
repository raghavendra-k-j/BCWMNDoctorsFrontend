import { Observer } from "mobx-react-lite";
import { useDoctorProfileStore } from "./context";
import { ImagePickerWithCropper, useImagePickerWithCropper, ImageUploadContainer } from "@/features/shared/components/picture-upload";
import { Button } from "@/ui/components/button";
import { TooltipView } from "@/ui/components/tooltip";
import { cn } from "@/ui/utils/cn";
import { CircleUserRound, Trash2, FileText, Edit } from "lucide-react";
import { serverFileUrl } from "@/infra/api/server-file";
import { formatFileSize } from "@/core/utils/file-size-fmt";
import { authNamespace } from "@/i18n/namespaces";

// --- Profile Picture ---
export function DoctorProfilePictureView() {
    const store = useDoctorProfileStore();
    const config = store.getFileConfig().photo;
    
    return (
        <ImagePickerWithCropper
            onImageSelected={file => store.uploadProfilePicture(file)}
            extensions={config.exts}
            maxFileSizeInBytes={config.max}
        >
            <DoctorProfilePictureContent />
        </ImagePickerWithCropper>
    );
}

function DoctorProfilePictureContent() {
    const { open: openFileDialog, getInputProps, getRootProps, isDragActive } = useImagePickerWithCropper();
    const store = useDoctorProfileStore();
    const { t } = store;

    return (
        <Observer>
            {() => {
                const url = store.staffDetails?.profilePictureUrl;
                const config = store.getFileConfig().photo;

                return (
                    <div className="flex flex-col items-center">
                        <input {...getInputProps()} />
                        <div className="size-32 rounded-full overflow-hidden border-2 border-gray-100 shadow-sm relative group cursor-pointer" onClick={openFileDialog}>
                             {url ? (
                                <img src={serverFileUrl(url)} className="size-full object-cover" />
                             ) : (
                                <div className={cn("size-full bg-gray-50 flex items-center justify-center", isDragActive && "bg-primary-50")}>
                                    <CircleUserRound className="size-12 text-gray-300" />
                                </div>
                             )}
                             <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <Edit className="size-6 text-white" />
                             </div>
                        </div>
                        <div className="mt-2 text-center">
                            <h4 className="text-sm font-medium text-gray-700">{t("doctorProfile.media.photo.label", { ns: authNamespace })}</h4>
                            {url && (
                                <Button variant="link" size="sm" className="text-destructive h-auto p-0 mt-1" onClick={(e) => { e.stopPropagation(); store.uploadProfilePicture(null); }}>
                                    {t("doctorProfile.media.photo.remove", { ns: authNamespace })}
                                </Button>
                            )}
                        </div>
                    </div>
                );
            }}
        </Observer>
    );
}

// --- Registration Certificate ---
export function DoctorCertificateView() {
    const store = useDoctorProfileStore();
    const config = store.getFileConfig().cert;

    return (
         <ImageUploadContainer
            onFileSelected={(file) => store.uploadCertificate(file)}
            accept={{ 'application/pdf': ['.pdf'], 'image/jpeg': ['.jpg', '.jpeg'], 'image/png': ['.png'] }}
            maxSize={config.max}
            render={({ open, getInputProps }) => (
                <DoctorCertificateContent open={open} getInputProps={getInputProps} />
            )}
        />
    );
}

function DoctorCertificateContent({ open, getInputProps }: { open: () => void; getInputProps: () => any }) {
    const store = useDoctorProfileStore();
    const { t } = store;

    return (
        <Observer>
            {() => {
                 const url = store.staffDetails?.doctorDetails?.registrationCertificateUrl;
                 const isImage = url && (url.endsWith('.jpg') || url.endsWith('.jpeg') || url.endsWith('.png'));

                 return (
                    <div className="w-full">
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t("doctorProfile.media.certificate.label", { ns: authNamespace })}</label>
                        <input {...getInputProps()} />
                        {url ? (
                             <div className="flex items-center gap-3 p-3 border rounded-md bg-gray-50">
                                <FileText className="size-8 text-primary" />
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium truncate">Certificate Uploaded</p>
                                    <a href={serverFileUrl(url)} target="_blank" rel="noreferrer" className="text-xs text-primary hover:underline">
                                        {t("doctorProfile.media.certificate.view", { ns: authNamespace })}
                                    </a>
                                </div>
                                <Button variant="ghost" size="icon" onClick={() => store.uploadCertificate(null)}>
                                    <Trash2 className="size-4 text-destructive" />
                                </Button>
                             </div>
                        ) : (
                            <div 
                                onClick={open}
                                className="border-2 border-dashed border-gray-200 rounded-md p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:border-primary hover:bg-primary-50/10 transition-colors"
                            >
                                <FileText className="size-8 text-gray-300 mb-2" />
                                <p className="text-sm text-gray-500">{t("doctorProfile.media.certificate.placeholder", { ns: authNamespace })}</p>
                            </div>
                        )}
                    </div>
                 );
            }}
        </Observer>
    );
}


// --- Digital Signature ---
export function DoctorSignatureView() {
    const store = useDoctorProfileStore();
    const config = store.getFileConfig().sign;
     return (
        <ImagePickerWithCropper
            onImageSelected={file => store.uploadSignature(file)}
            extensions={config.exts.map(e => e.replace('.', ''))}
            maxFileSizeInBytes={config.max}
            aspectRatio={4}
        >
            <DoctorSignatureContent />
        </ImagePickerWithCropper>
    );
}

function DoctorSignatureContent() {
    const { open, getInputProps, isDragActive } = useImagePickerWithCropper();
    const store = useDoctorProfileStore();
    const { t } = store;

    return (
        <Observer>
            {() => {
                const url = store.staffDetails?.doctorDetails?.digitalSignatureUrl;
                
                return (
                    <div className="w-full">
                         <label className="block text-sm font-medium text-gray-700 mb-1">{t("doctorProfile.media.signature.label", { ns: authNamespace })}</label>
                         <input {...getInputProps()} />
                         
                         <div 
                            onClick={open}
                            className={cn(
                                "border-2 rounded-md h-24 flex items-center justify-center cursor-pointer overflow-hidden relative",
                                url ? "border-solid border-gray-200" : "border-dashed border-gray-200 hover:border-primary"
                            )}
                         >
                            {url ? (
                                <>
                                    <img src={serverFileUrl(url)} className="h-full object-contain" />
                                    <div className="absolute top-1 right-1">
                                         <Button variant="ghost" size="icon" className="size-6 bg-white/80 rounded-full" onClick={(e) => { e.stopPropagation(); store.uploadSignature(null); }}>
                                            <Trash2 className="size-3 text-destructive" />
                                        </Button>
                                    </div>
                                </>
                            ) : (
                                <p className="text-sm text-gray-400">{t("doctorProfile.media.signature.placeholder", { ns: authNamespace })}</p>
                            )}
                         </div>
                    </div>
                );
            }}
        </Observer>
    );
}
