# Camera Capture Feature - Handover Notes

## Overview

This feature allows users to capture profile photos directly from their device camera, instead of only uploading files.

**Commit:** `9bb0751e` - "camera upload option added"
**Branch:** `newfeature/camera-capture-option`

---

## Key Files

| File | Purpose |
|------|---------|
| `app/features/shared/components/camera-capture/camera-capture-dialog.tsx` | Main camera component with stream handling |
| `app/features/common/shared/components/image-picker-with-cropper.tsx` | Integrates camera with existing image picker |
| `app/features/common/shared/components/profile-upload.tsx` | UI buttons to trigger camera |

---

## Core Concepts

### 1. MediaStream API
Uses `navigator.mediaDevices.getUserMedia()` to access the device camera.

```tsx
const stream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: mode, width: { ideal: 1280 }, height: { ideal: 720 } },
    audio: false,
});
```

### 2. facingMode Constraint
- `"user"` = Front camera (selfie)
- `"environment"` = Rear camera

### 3. Stream Lifecycle
Must stop tracks when dialog closes to release the camera for other apps.

```tsx
streamRef.current.getTracks().forEach((t) => t.stop());
```

### 4. Canvas Capture
Draws video frame to canvas, exports as JPEG blob:

```tsx
ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
canvas.toBlob((blob) => { ... }, "image/jpeg", 0.92);
```

---

## Known Issues to Fix

### 1. Missing i18n Translations (High Priority)

**Location:** `camera-capture-dialog.tsx` - Multiple strings throughout the file

**Problem:**
All text strings in the camera dialog are hardcoded in English:
- "Take a Photo"
- "Camera access denied"
- "Starting camera…"
- "Camera not available"
- "No camera was found on this device."
- "Flip camera"
- "Capture"
- "Cancel"
- "Try Again"

**Why Fix is Required:**
- The application supports multiple languages via i18n
- Hardcoded strings break localization for non-English users
- Inconsistent with the rest of the codebase which uses `useTranslation()`

**Fix Required:**
1. Import `useTranslation` hook at the top of the file
2. Add translation keys to the common namespace JSON files
3. Replace all hardcoded strings with `t("camera.keyName")` calls

---

### 2. ESLint Disable for Dependencies (Medium Priority)

**Location:** `camera-capture-dialog.tsx:75-76`

**Problem:**
```tsx
// eslint-disable-next-line react-hooks/exhaustive-deps
}, [open]);
```
The `facingMode` state is intentionally excluded from the useEffect dependency array, requiring an eslint-disable comment.

**Why Fix is Required:**
- eslint-disable comments mask potential bugs
- Makes the code harder to maintain and understand
- Could hide genuine dependency issues in future changes
- Violates React hooks best practices

**Fix Required:**
Convert `facingMode` from useState to useRef since we don't need to trigger re-renders:

```tsx
// Before
const [facingMode, setFacingMode] = useState<"user" | "environment">("user");

// After
const facingModeRef = useRef<"user" | "environment">("user");

// Then in handleFlipCamera:
const next = facingModeRef.current === "user" ? "environment" : "user";
facingModeRef.current = next;
startStream(next);

// And in handleCapture:
if (facingModeRef.current === "user") { ... }
```

---

### 3. No Canvas Dimension Check (Medium Priority)

**Location:** `camera-capture-dialog.tsx:89-91`

**Problem:**
```tsx
canvas.width = video.videoWidth;
canvas.height = video.videoHeight;
```
No validation that `videoWidth` and `videoHeight` are valid (non-zero) before creating the canvas.

**Why Fix is Required:**
- If the video element hasn't loaded metadata, dimensions will be 0
- Creating a 0x0 canvas and capturing produces an invalid/corrupt image
- User gets a broken image with no error feedback
- Can occur on slow connections or when camera is initializing

**Fix Required:**
Add dimension validation before capture:

```tsx
const video = videoRef.current;

// Add this guard
if (!video.videoWidth || !video.videoHeight) {
    setIsCapturing(false);
    toast.error("Camera not ready. Please wait and try again.");
    return;
}

canvas.width = video.videoWidth;
canvas.height = video.videoHeight;
```

---

### 4. Flip Button Shown on Single-Camera Devices (Low Priority)

**Location:** `camera-capture-dialog.tsx:195-204`

**Problem:**
The flip camera button is always shown when camera permission is granted, regardless of whether the device has multiple cameras.

**Why Fix is Required:**
- On desktop PCs with only one webcam, the button does nothing
- Creates confusion - user clicks but sees no change
- Poor user experience - button should only appear when it's useful
- Makes the app feel broken on single-camera devices

**Fix Required:**
1. Detect available cameras using `enumerateDevices()`
2. Only show flip button if multiple cameras exist

```tsx
const [hasMultipleCameras, setHasMultipleCameras] = useState(false);

// Add to useEffect when dialog opens:
if (open) {
    navigator.mediaDevices.enumerateDevices?.().then(devices => {
        const cameras = devices.filter(d => d.kind === 'videoinput');
        setHasMultipleCameras(cameras.length > 1);
    });
    // ... rest of existing code
}

// Update JSX condition:
{permission === "granted" && hasMultipleCameras && (
    <button onClick={handleFlipCamera} ...>
```

---

## Quick Reference - Code Snippets

### Dimension Guard (Issue #3)

```tsx
const handleCapture = () => {
    if (!videoRef.current || permission !== "granted") return;
    setIsCapturing(true);

    const video = videoRef.current;

    // ADD THIS GUARD
    if (!video.videoWidth || !video.videoHeight) {
        setIsCapturing(false);
        toast.error("Camera not ready. Please wait and try again.");
        return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    // ... rest of capture logic
};
```

### Camera Detection (Issue #4)

```tsx
const [hasMultipleCameras, setHasMultipleCameras] = useState(false);

// Inside useEffect:
useEffect(() => {
    if (open) {
        setPermission("idle");

        // ADD THIS: Detect available cameras
        navigator.mediaDevices.enumerateDevices?.().then(devices => {
            const cameras = devices.filter(d => d.kind === 'videoinput');
            setHasMultipleCameras(cameras.length > 1);
        });

        startStream(facingMode);
    } else {
        stopStream();
        setPermission("idle");
    }
    return () => stopStream();
}, [open]);
```

### Translation Keys to Add

Add these keys to `public/locales/en/common.json` (and other language files):

```json
{
  "camera": {
    "takePhoto": "Take a Photo",
    "starting": "Starting camera…",
    "accessDenied": "Camera access denied",
    "accessDeniedHint": "Please allow camera access in your browser settings, then try again.",
    "notAvailable": "Camera not available",
    "notFound": "No camera was found on this device.",
    "flip": "Flip camera",
    "capture": "Capture",
    "cancel": "Cancel",
    "tryAgain": "Try Again",
    "notReady": "Camera not ready. Please wait and try again."
  }
}
```

---

## Mobile vs Desktop Behavior

| Scenario | Mobile | Desktop |
|----------|--------|---------|
| Default camera | Front selfie cam | Built-in webcam |
| Flip camera | Switches to rear cam | May return same camera |
| Camera unavailable | Shows error overlay | Shows error overlay |
| Permission denied | Shows error overlay with retry | Shows error overlay with retry |

### Important Notes

- On desktop with only one webcam, both `"user"` and `"environment"` may return the **same camera**
- The flip button will appear but may have no visible effect on single-camera devices
- Consider hiding the flip button if only one camera is detected (see fix above)

---

## Testing Checklist

- [ ] Opens camera when dialog opens
- [ ] Releases camera when dialog closes (browser camera indicator should turn off)
- [ ] Captures photo and passes to cropper
- [ ] Flip camera works on mobile devices
- [ ] Handles permission denied gracefully (shows error overlay)
- [ ] Handles no camera device gracefully (shows error overlay)
- [ ] Front camera preview is mirrored (selfie style)
- [ ] Captured front-camera image matches mirrored preview
- [ ] Works in Chrome, Firefox, Safari, Edge
- [ ] Works on iOS Safari and Android Chrome

---

## Reference Documentation

- [MDN: MediaDevices.getUserMedia()](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia)
- [MDN: MediaStreamTrack.stop()](https://developer.mozilla.org/en-US/docs/Web/API/MediaStreamTrack/stop)
- [MDN: MediaDevices.enumerateDevices()](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/enumerateDevices)
- [MDN: CanvasRenderingContext2D.drawImage()](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/drawImage)

---

## Architecture Flow

```
┌─────────────────┐     ┌──────────────────────┐     ┌────────────────────┐
│  ProfileUpload  │────▶│ ImagePickerWithCrop  │────▶│ CameraCaptureDialog│
│  (Camera btn)   │     │  (openCamera())      │     │  (Stream & Capture)│
└─────────────────┘     └──────────────────────┘     └────────────────────┘
                                                               │
                                                               ▼
                                                        ┌──────────────┐
                                                        │ ImageCropper │
                                                        │ (Edit photo) │
                                                        └──────────────┘
```

---

## Component Props

### CameraCaptureDialogProps

```tsx
interface CameraCaptureDialogProps {
    open: boolean;                    // Dialog open state
    onOpenChange: (open: boolean) => void;  // Dialog state setter
    onCapture: (file: File) => void;  // Callback with captured image file
}
```

### ImagePickerWithCropperHook (Updated)

```tsx
interface ImagePickerWithCropperHook {
    open: () => void;           // Open file picker
    openCamera: () => void;     // Open camera dialog (NEW)
    getInputProps: () => any;
    getRootProps: () => any;
    isDragActive: boolean;
}
```
