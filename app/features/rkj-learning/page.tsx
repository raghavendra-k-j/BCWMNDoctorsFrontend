import { useRef, useState } from "react";
import { RkjLearningContext } from "./context";
import { RkjLearningStore } from "./store";
import { ImageCropperDialog } from "@/features/shared/components/image-cropper";

export default function RkjLearning() {
    const storeRef = useRef<RkjLearningStore | null>(null);
    if (!storeRef.current) storeRef.current = new RkjLearningStore();

    return (
        <RkjLearningContext.Provider value={storeRef.current}>
            <PageInner />
        </RkjLearningContext.Provider>
    );
}

function PageInner() {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [croppedImage, setCroppedImage] = useState<string>("");
    const [dialogOpen, setDialogOpen] = useState(false);

    const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setSelectedFile(file);
            setDialogOpen(true); // Open dialog when image is selected
        }
    };

    const handleCropComplete = (blob: Blob) => {
        const croppedUrl = URL.createObjectURL(blob);
        setCroppedImage(croppedUrl);
        setSelectedFile(null); // Reset selected file
    };

    return (
        <div className="p-6 space-y-6">
            <h1 className="text-2xl font-bold">Image Cropper Dialog Demo</h1>

            {/* File Selection */}
            <div>
                <label className="block text-sm font-medium mb-2">Select Image:</label>
                <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="border rounded p-2"
                />
            </div>

            {/* Image Cropper Dialog */}
            <ImageCropperDialog
                open={dialogOpen}
                onOpenChange={setDialogOpen}
                image={selectedFile!}
                aspectRatio={1}
                onCropComplete={handleCropComplete}
            />

            {/* Cropped Result */}
            {croppedImage && (
                <div className="space-y-2">
                    <h2 className="text-lg font-semibold">Cropped Result:</h2>
                    <div className="border rounded-lg p-4 inline-block">
                        <img
                            src={croppedImage}
                            alt="Cropped"
                            className="max-w-xs max-h-xs object-contain"
                        />
                    </div>
                    <button
                        onClick={() => setCroppedImage("")}
                        className="ml-4 px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
                    >
                        Clear Result
                    </button>
                </div>
            )}
        </div>
    );
}