import { Observer } from "mobx-react-lite";
import { useStaffProfileStore } from "./context";
import { ImagePickerWithCropper, useImagePickerWithCropper } from "@/features/shared/components/picture-upload";
import { Button } from "@/ui/components/button";
import { cn } from "@/ui/utils/cn";
import { CircleUserRound, Edit } from "lucide-react";
import { serverFileUrl } from "@/infra/api/server-file";
import { authNamespace } from "@/i18n/namespaces";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/ui/components/card";

export function StaffProfileForm() {
    const store = useStaffProfileStore();
    const { t } = store;

    return (
        <Observer>
            {() => (
                 <Card className="w-full max-w-md mx-auto shadow-sm border-0 bg-transparent">
                    <CardHeader className="text-center px-0">
                        <CardTitle className="text-2xl font-bold">{t("staffProfile.title", { ns: authNamespace })}</CardTitle>
                        <CardDescription>{t("staffProfile.description", { ns: authNamespace })}</CardDescription>
                    </CardHeader>
                    <CardContent className="px-0 flex flex-col items-center space-y-8">
                        
                        <StaffProfilePictureView />

                        <div className="pt-2 w-full">
                            <Button 
                                className="w-full" 
                                size="lg" 
                                onClick={() => {/* Usually just uploading the pic is enough, but maybe a 'Done' button to signal completion to parent */}}
                                // If the "Save" is just for moving forward, we handle that in the parent or add a specific action here.
                                // For now, let's assume the upload is independent and we just need a "Continue" or "Save" button that might not do much if upload is already done.
                            >
                                {t("staffProfile.actions.save", { ns: authNamespace })}
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            )}
        </Observer>
    );
}

function StaffProfilePictureView() {
    const store = useStaffProfileStore();
    const config = store.getFileConfig();
    
    return (
        <ImagePickerWithCropper
            onImageSelected={file => store.uploadProfilePicture(file)}
            extensions={config.exts}
            maxFileSizeInBytes={config.max}
        >
            <StaffProfilePictureContent />
        </ImagePickerWithCropper>
    );
}

function StaffProfilePictureContent() {
    const { open: openFileDialog, getInputProps, getRootProps, isDragActive } = useImagePickerWithCropper();
    const store = useStaffProfileStore();
    const { t } = store;

    return (
        <Observer>
            {() => {
                const url = store.profileUrl;
                
                return (
                    <div className="flex flex-col items-center">
                        <input {...getInputProps()} />
                        <div className="size-40 rounded-full overflow-hidden border-2 border-gray-100 shadow-sm relative group cursor-pointer" onClick={openFileDialog}>
                             {url ? (
                                <img src={serverFileUrl(url)} className="size-full object-cover" />
                             ) : (
                                <div className={cn("size-full bg-gray-50 flex items-center justify-center", isDragActive && "bg-primary-50")}>
                                    <CircleUserRound className="size-16 text-gray-300" />
                                </div>
                             )}
                             <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <Edit className="size-8 text-white" />
                             </div>
                        </div>
                        <div className="mt-4 text-center">
                            <Button variant="outline" size="sm" onClick={openFileDialog}>
                                {t("staffProfile.media.photo.change", { ns: authNamespace })}
                            </Button>
                        </div>
                    </div>
                );
            }}
        </Observer>
    );
}
