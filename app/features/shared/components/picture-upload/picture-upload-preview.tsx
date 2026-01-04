import { useEffect, useState } from "react";
import { useDropzone } from "react-dropzone";

interface ImageUploadPreviewProps {
    src: string | File | null;
    alt: string;
    className?: string;
    onClick?: () => void;
}

export function ImageUploadPreview({ src, alt, className, onClick }: ImageUploadPreviewProps) {
    const [imageSrc, setImageSrc] = useState<string | null>(null);
    useEffect(() => {
        if (src instanceof File) {
            const url = URL.createObjectURL(src);
            setImageSrc(url);
            return () => URL.revokeObjectURL(url);
        } else {
            setImageSrc(src);
        }
    }, [src]);

    if (!imageSrc) return null;

    return (
        <img src={imageSrc} alt={alt} className={className} onClick={onClick} />
    );
}


export type ImageUploadContainerRenderProps = {
    open: () => void;
    getInputProps: () => any;
    getRootProps: () => any;
    isDragActive: boolean;
};

export type ImageUploadContainerProps = {
    className?: string;
    onFileSelected: (file: File) => void;
    render: (props: ImageUploadContainerRenderProps) => React.ReactNode;
    accept?: Record<string, string[]>;
    maxSize?: number;
}

export function ImageUploadContainer(props: ImageUploadContainerProps) {
    const onFileDrop = (acceptedFiles: File[]) => {
        const file = acceptedFiles[0];
        if (!file) return;
        props.onFileSelected(file);
    };
    const { getInputProps, getRootProps, isDragActive, open } = useDropzone({
        onDrop: onFileDrop,
        maxFiles: 1,
        multiple: false,
        accept: props.accept,
        maxSize: props.maxSize,
    });
    return props.render({ open, getInputProps, getRootProps, isDragActive });
}



/* 

function ImageContainerView({ children }: { children: ReactNode }) {
    const store = useStaffUpsertStore();

    const onFileDrop = (acceptedFiles: File[]) => {
        const file = acceptedFiles[0];
        if (!file) return;
        store.handleFileSelect(file);
    };

    const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
        onDrop: onFileDrop,
        maxFiles: 1,
        multiple: false,
    });

    return (
        <>
            <div className="w-full h-64 flex flex-col" {...getRootProps()}>
                <input {...getInputProps()} />
                {children}
            </div>
            <div className="flex flex-row gap-2 w-full">
                <Observer>
                    {() => {
                        const hasPicture = store.currentProfilePictureUrl !== null;
                        return (
                            <>
                                <Button type="button" variant="outline" onClick={open} className="flex-1">
                                    {hasPicture ? "Change Picture" : "Choose Picture"}
                                </Button>
                                {hasPicture && (
                                    <Button type="button" className="flex-1" variant="destructive" onClick={() => store.handleRemovePicture()}>Remove Picture</Button>
                                )}
                            </>
                        );
                    }}
                </Observer>
            </div>
        </>
    );
}
*/