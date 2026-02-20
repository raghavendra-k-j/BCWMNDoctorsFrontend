# Transcription Implementation Guide

**Reference:** `app/features/admin/patientmgmt/medical-history/shared-tab/transcription-utils.ts`

## Flow

```
RecordButton → Backend API → AI Response → handleTranscriptionResult() → Update Forms
```

## Implementation Pattern

### 1. Define Schema (Zod)

```typescript
import { z } from "zod";

export const YourItemSchema = z.object({
    id: z.string(),
    option: z.union([z.string(), z.array(z.string())]).nullable(),
    field1: z.string().nullable().optional(),
    field2: z.boolean().nullable().optional(),
});

export const YourResponseSchema = z.object({
    clearExistingData: z.boolean().optional().default(false),
    items: z.array(YourItemSchema),
});
```

### 2. Build Prompt

```typescript
export function buildTranscriptionPrompt(editableData, config): string {
    const masterData = JSON.stringify(editableData.map(item => ({
        id: item.id,
        name: item.name,
        options: item.options,
        isMultiSelect: item.inputType === "Multi Select",
        isFreeText: item.inputType === "Free Text"
    }));

    return `
# Task
Extract items from doctor's dictation into JSON format.

# Master Data
${masterData}

# Output Format
{
    "clearExistingData": true/false,
    "items": [{ "id": "...", "option": [...], "field1": "..." }]
}

# Rules
1. clearExistingData=true only if doctor says clear/remove/replace
2. Only include mentioned items
3. ID must match master data exactly
4. Use array for options, null for unmentioned fields
`;
}
```

### 3. Handle Result

```typescript
import { logger } from "@/core/utils/logger";
import { showApplyTranscriptionError } from "@/features/transcribe/toast";
import { runInAction } from "mobx";
import type { TranscribeResult } from "@/features/transcribe";

export function handleTranscriptionResult(
    data: TranscribeResult,
    editableData: YourEditableData[]
): boolean {
    try {
        const response = YourResponseSchema.parse(data.data);

        runInAction(() => {
            // Clear if requested
            if (response.clearExistingData) {
                editableData.forEach(item => {
                    if (!item.isNoDataItem) {
                        item.clearAllFields();
                    }
                });
            }

            // Apply new data
            response.items.forEach(item => {
                const editable = editableData.find(e => e.id === item.id);
                if (!editable) return;

                // Apply options
                const options = Array.isArray(item.option) ? item.option : [item.option || ""];

                if (editable.inputType === "Free Text") {
                    editable.setOptions(options);
                } else {
                    const valid = options.filter(opt => editable.options.includes(opt));
                    editable.setOptions(valid);
                }

                // Apply other fields only if option selected
                if (editable.selectedOptions.length === 0) return;

                if (item.field1 != null) editable.setField1(item.field1);
                if (item.field2 != null) editable.setField2(item.field2);
            });
        });

        return true;
    } catch (error) {
        logger.error("Failed to apply transcription", error);
        showApplyTranscriptionError(error);
        return false;
    }
}
```

### 4. Store Methods

```typescript
class YourStore {
    getTranscriptionPrompt(): string {
        return buildTranscriptionPrompt(this.editableData, this.columnConfig);
    }

    handleTranscriptionResult(result: TranscribeResult): void {
        handleTranscriptionResult(result, this.editableData, this.columnConfig);
    }
}
```

### 5. RecordButton in UI

```tsx
import { RecordButton } from "@/features/transcribe";
import { Observer } from "mobx-react-lite";

function YourView() {
    const store = useYourStore();

    return (
        <Observer>
            {() => (
                <RecordButton
                    key={store.category}
                    prompt={() => store.getTranscriptionPrompt()}
                    onResult={(r) => store.handleTranscriptionResult(r)}
                />
            )}
        </Observer>
    );
}
```

## Key Points

- **clearExistingData**: Set to `true` when doctor says "clear/replace/remove all"
- **Options validation**: Filter against master data for typed inputs
- **Free text**: Accept any value, skip validation
- **MobX updates**: Always wrap in `runInAction()`
- **Error handling**: Use `showApplyTranscriptionError()` for user feedback

## Imports

```typescript
import { RecordButton } from "@/features/transcribe";
import type { TranscribeResult } from "@/features/transcribe";
import { showApplyTranscriptionError } from "@/features/transcribe/toast";
import { logger } from "@/core/utils/logger";
import { runInAction } from "mobx";
import { z } from "zod";
import { Observer } from "mobx-react-lite";
```

## Testing Checklist

- [ ] Record button visible and clickable
- [ ] Recording starts with visual feedback
- [ ] "Clear all" command removes existing data
- [ ] Partial updates work (only mentioned fields)
- [ ] Invalid options are filtered
- [ ] Errors show toast notification
