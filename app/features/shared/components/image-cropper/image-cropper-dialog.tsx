import { Button } from "@/ui/components/button"
import { ButtonGroup } from "@/ui/components/button-group"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle
} from "@/ui/components/dialog"
import { VisuallyHidden } from "@radix-ui/react-visually-hidden"
import { max } from "date-fns"
import { Check, RotateCcw, RotateCw, ZoomIn, ZoomOut } from "lucide-react"
import { useRef } from "react"
import { Cropper, ImageRestriction, type CropperRef } from "react-advanced-cropper"
import "react-advanced-cropper/dist/style.css"

export interface ImageCropperDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    image: string
    aspectRatio?: number
    onCropComplete: (blob: Blob) => void
    title?: string
    description?: string
}

export function ImageCropperDialog({
    open,
    onOpenChange,
    image,
    aspectRatio = 1,
    onCropComplete,
}: ImageCropperDialogProps) {
    const cropperRef = useRef<CropperRef>(null)

    const handleDone = async () => {
        if (cropperRef.current) {
            try {
                const canvas = cropperRef.current.getCanvas()
                if (canvas) {
                    canvas.toBlob(
                        (blob) => {
                            if (blob) {
                                onCropComplete(blob)
                                onOpenChange(false)
                            }
                        },
                        "image/jpeg",
                        0.9
                    )
                }
            } catch (error) {
                console.error("Failed to crop image:", error)
            }
        }
    }

    const handleCancel = () => {
        onOpenChange(false)
    }

    const handleRotateLeft = () => {
        cropperRef.current?.rotateImage(-90)
    }

    const handleRotateRight = () => {
        cropperRef.current?.rotateImage(90)
    }

    const handleZoomIn = () => {
        cropperRef.current?.zoomImage(1.1)
    }

    const handleZoomOut = () => {
        cropperRef.current?.zoomImage(0.9)
    }
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                className="w-full max-w-xl p-4 h-full max-h-[400px] flex flex-col"
            >
                <VisuallyHidden>
                    <DialogHeader>
                        <DialogTitle>Crop Image</DialogTitle>
                        <DialogDescription>Adjust the image cropping area and click Done when satisfied.</DialogDescription>
                    </DialogHeader>
                </VisuallyHidden>
                <div className="flex-1 border border-default rounded overflow-hidden">
                    <Cropper
                        ref={cropperRef}
                        src={image}
                        className="w-full h-full"
                        style={{ maxHeight: "100%" }}
                        stencilProps={{
                            aspectRatio,
                            movable: true,
                            resizable: true,
                        }}
                        backgroundWrapperProps={{
                            move: true,
                            scaleImage: true,
                        }}
                    />
                </div>

                <div className="flex flex-row justify-between items-center">
                    <ButtonGroup>
                        <Button onClick={handleZoomOut} variant="outline" size="icon" title="Zoom Out">
                            <ZoomOut className="size-4" />
                        </Button>
                        <Button onClick={handleZoomIn} variant="outline" size="icon" title="Zoom In">
                            <ZoomIn className="size-4" />
                        </Button>
                        <Button onClick={handleRotateLeft} variant="outline" size="icon" title="Rotate Left">
                            <RotateCcw className="size-4" />
                        </Button>
                        <Button onClick={handleRotateRight} variant="outline" size="icon" title="Rotate Right">
                            <RotateCw className="size-4" />
                        </Button>
                    </ButtonGroup>
                    <div className="flex flex-row gap-2">
                        <Button variant="outline" onClick={handleCancel}>
                            Cancel
                        </Button>
                        <Button onClick={handleDone}>
                            Done
                            <Check className="size-4" />
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}