import { Button } from "@/ui/components/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/ui/components/dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { Camera, CameraOff, RefreshCw, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

export interface CameraCaptureDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onCapture: (file: File) => void;
}

type PermissionState = "idle" | "requesting" | "granted" | "denied" | "unavailable";

export function CameraCaptureDialog({ open, onOpenChange, onCapture }: CameraCaptureDialogProps) {
    const { t } = useTranslation();
    const videoRef = useRef<HTMLVideoElement>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const facingModeRef = useRef<"user" | "environment">("user");

    const [permission, setPermission] = useState<PermissionState>("idle");
    const [isCapturing, setIsCapturing] = useState(false);
    const [hasMultipleCameras, setHasMultipleCameras] = useState(false);

    const stopStream = useCallback(() => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach((t) => t.stop());
            streamRef.current = null;
        }
        if (videoRef.current) {
            videoRef.current.srcObject = null;
        }
    }, []);

    const startStream = useCallback(async (mode: "user" | "environment") => {
        stopStream();
        setPermission("requesting");
        try {
            if (!navigator.mediaDevices?.getUserMedia) {
                setPermission("unavailable");
                return;
            }
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: mode, width: { ideal: 1280 }, height: { ideal: 720 } },
                audio: false,
            });
            streamRef.current = stream;
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                await videoRef.current.play();
            }
            setPermission("granted");
        } catch (err: any) {
            stopStream();
            if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
                setPermission("denied");
            } else if (err.name === "NotFoundError" || err.name === "DevicesNotFoundError") {
                setPermission("unavailable");
            } else {
                setPermission("unavailable");
            }
        }
    }, [stopStream]);

    // Start/stop stream when dialog opens/closes
    useEffect(() => {
        if (open) {
            setPermission("idle");

            // Detect available cameras
            navigator.mediaDevices.enumerateDevices?.().then(devices => {
                const cameras = devices.filter(d => d.kind === 'videoinput');
                setHasMultipleCameras(cameras.length > 1);
            });

            startStream(facingModeRef.current);
        } else {
            stopStream();
            setPermission("idle");
        }
        return () => {
            stopStream();
        };
    }, [open, startStream, stopStream]);

    const handleFlipCamera = () => {
        const next = facingModeRef.current === "user" ? "environment" : "user";
        facingModeRef.current = next;
        startStream(next);
    };

    const handleCapture = () => {
        if (!videoRef.current || permission !== "granted") return;
        setIsCapturing(true);

        const video = videoRef.current;

        // Add dimension validation before capture
        if (!video.videoWidth || !video.videoHeight) {
            setIsCapturing(false);
            toast.error(t("camera.notReady"));
            return;
        }

        const canvas = document.createElement("canvas");
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext("2d");
        if (!ctx) { setIsCapturing(false); return; }

        // Mirror horizontally for front camera so the captured image matches what the user saw
        if (facingModeRef.current === "user") {
            ctx.translate(canvas.width, 0);
            ctx.scale(-1, 1);
        }
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        canvas.toBlob((blob) => {
            if (blob) {
                const file = new File([blob], `camera-capture-${Date.now()}.jpg`, { type: "image/jpeg" });
                stopStream();
                onCapture(file);
                onOpenChange(false);
            }
            setIsCapturing(false);
        }, "image/jpeg", 0.92);
    };

    const handleClose = () => {
        stopStream();
        onOpenChange(false);
    };

    const handleRetry = () => {
        startStream(facingModeRef.current);
    };

    return (
        <Dialog open={open} onOpenChange={(v) => { if (!v) handleClose(); }}>
            <DialogContent className="w-full max-w-xl p-4 flex flex-col gap-3" style={{ maxHeight: "90vh" }}>
                <VisuallyHidden>
                    <DialogHeader>
                        <DialogTitle>{t("camera.takePhoto")}</DialogTitle>
                        <DialogDescription>{t("camera.accessDeniedHint")}</DialogDescription>
                    </DialogHeader>
                </VisuallyHidden>

                {/* Header row */}
                <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-secondary flex items-center gap-1.5">
                        <Camera className="size-4" />
                        {t("camera.takePhoto")}
                    </span>
                    <button
                        type="button"
                        className="size-7 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
                        onClick={handleClose}
                    >
                        <X className="size-3.5 text-gray-600" />
                    </button>
                </div>

                {/* Camera viewport */}
                <div className="relative bg-black rounded-lg overflow-hidden flex items-center justify-center" style={{ minHeight: 280 }}>

                    {/* Live video — mirrored for front cam */}
                    <video
                        ref={videoRef}
                        muted
                        playsInline
                        className="w-full h-full object-cover"
                        style={{
                            display: permission === "granted" ? "block" : "none",
                            transform: facingModeRef.current === "user" ? "scaleX(-1)" : "none",
                            maxHeight: 360,
                        }}
                    />

                    {/* Requesting permission overlay */}
                    {permission === "requesting" && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-white gap-3">
                            <RefreshCw className="size-10 animate-spin opacity-60" />
                            <p className="text-sm opacity-80">{t("camera.starting")}</p>
                        </div>
                    )}

                    {/* Denied overlay */}
                    {permission === "denied" && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-white gap-3 px-6 text-center">
                            <CameraOff className="size-12 opacity-60" />
                            <p className="text-sm font-semibold">{t("camera.accessDenied")}</p>
                            <p className="text-xs opacity-70">
                                {t("camera.accessDeniedHint")}
                            </p>
                            <Button variant="outline" size="sm" onClick={handleRetry} className="mt-1 bg-white/10 border-white/30 text-white hover:bg-white/20">
                                {t("camera.tryAgain")}
                            </Button>
                        </div>
                    )}

                    {/* Unavailable overlay */}
                    {(permission === "unavailable" || permission === "idle") && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-white gap-3 px-6 text-center">
                            <CameraOff className="size-12 opacity-60" />
                            <p className="text-sm font-semibold">{t("camera.notAvailable")}</p>
                            <p className="text-xs opacity-70">{t("camera.notFound")}</p>
                        </div>
                    )}

                    {/* Flip camera button (top-right, only when streaming) */}
                    {permission === "granted" && hasMultipleCameras && (
                        <button
                            type="button"
                            className="absolute top-2 right-2 size-8 rounded-full bg-black/40 hover:bg-black/60 flex items-center justify-center text-white transition-colors backdrop-blur-sm"
                            onClick={handleFlipCamera}
                            title={t("camera.flip")}
                        >
                            <RefreshCw className="size-4" />
                        </button>
                    )}
                </div>

                {/* Capture button row */}
                <div className="flex items-center justify-center gap-3">
                    <Button variant="outline" onClick={handleClose} disabled={isCapturing}>
                        {t("camera.cancel")}
                    </Button>
                    <Button
                        onClick={handleCapture}
                        disabled={permission !== "granted" || isCapturing}
                        loading={isCapturing}
                        className="gap-2"
                    >
                        <Camera className="size-4" />
                        {t("camera.capture")}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
