"use client"

import { forwardRef, useImperativeHandle, useRef } from "react"
import { Cropper, type CropperRef } from "react-advanced-cropper"
import "react-advanced-cropper/dist/style.css"

export interface ImageCropperProps {
  image: string
  aspectRatio?: number
  className?: string
}

export interface ImageCropperRef {
  rotateImage: (angle: number) => void
  zoomImage: (factor: number) => void
  getCanvas: () => HTMLCanvasElement | null
  getCroppedBlob: (type?: string, quality?: number) => Promise<Blob>
}

export const ImageCropper = forwardRef<ImageCropperRef, ImageCropperProps>(
  ({ image, aspectRatio = 1, className }, ref) => {
    const cropperRef = useRef<CropperRef>(null)

    useImperativeHandle(ref, () => ({
      rotateImage: (angle: number) => {
        cropperRef.current?.rotateImage(angle)
      },
      zoomImage: (factor: number) => {
        cropperRef.current?.zoomImage(factor)
      },
      getCanvas: () => {
        return cropperRef.current?.getCanvas() || null
      },
      getCroppedBlob: async (type = "image/jpeg", quality = 0.9) => {
        const canvas = cropperRef.current?.getCanvas()
        if (!canvas) {
          throw new Error("Canvas not available")
        }

        return new Promise<Blob>((resolve, reject) => {
          canvas.toBlob(
            (blob) => {
              if (blob) {
                resolve(blob)
              } else {
                reject(new Error("Failed to create blob"))
              }
            },
            type,
            quality
          )
        })
      },
    }))

    return (
      <div className={className}>
        <Cropper
          ref={cropperRef}
          src={image}
          className="w-full h-full"
          stencilProps={{
            aspectRatio,
            movable: true,
            resizable: true,
          }}
          backgroundWrapperProps={{
            scaleImage: false,
          }}
          imageRestriction="stencil"
        />
      </div>
    )
  }
)

ImageCropper.displayName = "ImageCropper"
