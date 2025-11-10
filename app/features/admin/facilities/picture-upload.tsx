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


export type ImageUploadContainerProps = {
    className?: string;
    onFileSelected: (file: File) => void;
    render: ({ open, getInputProps }: { open: () => void; getInputProps: () => any }) => React.ReactNode;
}

export function ImageUploadContainer(props: ImageUploadContainerProps) {
    const onFileDrop = (acceptedFiles: File[]) => {
        const file = acceptedFiles[0];
        if (!file) return;
        props.onFileSelected(file);
    };
    const { getInputProps, open } = useDropzone({
        onDrop: onFileDrop,
        maxFiles: 1,
        multiple: false,
    });
    return props.render({ open, getInputProps });
}
