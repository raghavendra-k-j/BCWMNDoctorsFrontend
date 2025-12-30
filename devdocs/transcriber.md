# Transcribe Feature Documentation

The Transcribe feature provides a robust, reusable component for recording audio and transcribing it via a backend service. It includes error handling, internationalization, and support for contextual prompts.

## Key Components

- **`RecordButton`**: The main UI component handling recording state, timers, and user interaction.
- **`BackendTranscriber`**: Implementation of `Transcriber` interface that communicates with the backend API.
- **`AudioRecorder`**: Helper class managing the browser's MediaRecorder API and permissions.
- **`TranscriptionService`**: Domain service handling API calls.

## Basic Usage

To use the transcription feature, render the `RecordButton` and provide a `prompt`. By default, it uses the `BackendTranscriber` to communicate with the API.

```tsx
import { RecordButton } from "@/features/transcribe";
import { AppError } from "@/core/error/app-error";

export function PatientNoteRecorder() {
    
    // Handle successful transcription
    const handleResult = (result: TranscribeResult) => {
        console.log("Transcription text:", result.data._text);
        console.log("Structured data:", result.data);
    };

    // Handle errors (optional)
    const handleError = (error: AppError) => {
        console.error(error.message);
    };

    return (
        <RecordButton
            // 1. Provide a prompt (Mandatory) mechanism to guide the AI
            // Can be a static string or a function returning a string
            prompt={() => `Extract patient symptoms/vitals for patient ID: ${patientId}`}
            
            // 2. Callbacks
            onResult={handleResult}
            onError={handleError}
            
            // 3. Configuration (Optional)
            // transcriber={new CustomTranscriber()} // Defaults to BackendTranscriber
            maxDurationSeconds={300} // 5 minutes
            minDurationSeconds={2}
        />
    );
}
```

## Configuration & Prompts

The `prompt` is **mandatory** and critical for accurate transcriptions. It tells the backend AI what to expect or how to format the output.

### Static Prompt
Use when the context is fixed.
```tsx
<RecordButton 
    prompt="Record patient vitals: BP, Heart Rate, Temp" 
    />
```

### Dynamic Prompt (Recommended)
Use a function to inject current state/values into the prompt.
```tsx
<RecordButton 
    prompt={() => `Draft a follow-up email for ${currentPatient.name}`} 
    />
```

## Internationalization (i18n)

The component uses specific keys for aria-labels, status messages, and errors. ensure `transcribe.json` is loaded in your `namespaces.ts`.

**Namespace:** `transcribe`

**Key Structure:**
- `recording.actions.*`: start, pause, resume, stop, discard
- `recording.status.*`: processing
- `recording.errors.*`: microphoneBlocked, startFailed, noAudio, tooShort, recordingError

Example `transcribe.json`:
```json
{
    "recording": {
        "status": {
            "processing": "Transcribing..."
        },
        "errors": {
            "microphoneBlocked": {
                "message": "Microphone blocked",
                "description": "Please separate permissions."
            }
        }
    }
}
```

## Backend Integration

The features uses `BackendTranscriber` which calls:
- **POST** `/dev/api/transcription/transcribe`
- **Body**: `Multipart/FormData`
    - `audioFile`: The recorded audio blob (webm)
    - `prompt`: The context string

The response is parsed and passed to `onResult`.

## Custom Transcribers

You can implement the `Transcriber` interface to use a different backend or service.

```typescript
import { Transcriber, TranscribeInput, TranscribeResult } from "@/features/transcribe";
import { ResEither } from "@/core/utils/res-either";

class MyCustomTranscriber implements Transcriber {
    async transcribe(input: TranscribeInput): Promise<ResEither<AppError, TranscribeResult>> {
        const { audio, prompt } = input;
        // ... perform transcription ...
        return ResEither.data({ data: { text: "..." } });
    }
}
```
