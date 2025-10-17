import { Button } from "@/ui/components/button"
import { RotateCw, ZoomIn, ZoomOut, Upload } from "lucide-react"

export interface ImageCropperControlsProps {
  onRotate: () => void
  onZoomIn: () => void
  onZoomOut: () => void
  onChangeImage: () => void
  disabled?: boolean
}

export function ImageCropperControls({
  onRotate,
  onZoomIn,
  onZoomOut,
  onChangeImage,
  disabled = false,
}: ImageCropperControlsProps) {
  return (
    <div className="flex items-center justify-center gap-2 flex-wrap">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onRotate}
        disabled={disabled}
        aria-label="Rotate image 90 degrees"
      >
        <RotateCw className="size-4" />
        Rotate
      </Button>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onZoomIn}
        disabled={disabled}
        aria-label="Zoom in"
      >
        <ZoomIn className="size-4" />
        Zoom In
      </Button>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onZoomOut}
        disabled={disabled}
        aria-label="Zoom out"
      >
        <ZoomOut className="size-4" />
        Zoom Out
      </Button>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onChangeImage}
        disabled={disabled}
        aria-label="Select different image"
      >
        <Upload className="size-4" />
        Change Image
      </Button>
    </div>
  )
}
