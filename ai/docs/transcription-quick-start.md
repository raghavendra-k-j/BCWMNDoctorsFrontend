# Transcription Quick Start

Copy-paste template for implementing transcription.

## Complete Template (transcription-utils.ts)

```typescript
import { logger } from "@/core/utils/logger";
import type { TranscribeResult } from "@/features/transcribe";
import { showApplyTranscriptionError } from "@/features/transcribe/toast";
import { runInAction } from "mobx";
import { z } from "zod";

// ─────────────────────────────────────────────────────────────
// 1. Schema
// ─────────────────────────────────────────────────────────────
export const YourItemSchema = z.object({
    id: z.string(),
    option: z.union([z.string(), z.array(z.string())]).nullable().catch(null),
    field1: z.string().nullable().optional(),
    field2: z.boolean().nullable().optional(),
});

export const YourResponseSchema = z.object({
    clearExistingData: z.boolean().optional().default(false),
    items: z.array(YourItemSchema),
});

// ─────────────────────────────────────────────────────────────
// 2. Prompt Builder
// ─────────────────────────────────────────────────────────────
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
Extract items from dictation into JSON.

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

// ─────────────────────────────────────────────────────────────
// 3. Result Handler
// ─────────────────────────────────────────────────────────────
export function handleTranscriptionResult(
    data: TranscribeResult,
    editableData: YourEditableData[]
): boolean {
    try {
        const response = YourResponseSchema.parse(data.data);

        runInAction(() => {
            if (response.clearExistingData) {
                editableData.forEach(item => {
                    if (!item.isNoDataItem) item.clear();
                });
            }

            response.items.forEach(item => {
                const editable = editableData.find(e => e.id === item.id);
                if (!editable) return;

                const options = Array.isArray(item.option) ? item.option : [item.option || ""];
                
                if (editable.inputType === "Free Text") {
                    editable.setOptions(options);
                } else {
                    const valid = options.filter(opt => editable.options.includes(opt));
                    editable.setOptions(valid);
                }

                if (editable.selectedOptions.length === 0) return;
                if (item.field1 != null) editable.setField1(item.field1);
                if (item.field2 != null) editable.setField2(item.field2);
            });
        });

        return true;
    } catch (error) {
        logger.error("Transcription failed", error);
        showApplyTranscriptionError(error);
        return false;
    }
}
```

## Store Integration

```typescript
class YourStore {
    getTranscriptionPrompt(): string {
        return buildTranscriptionPrompt(this.editableData, this.config);
    }

    handleTranscriptionResult(result: TranscribeResult): void {
        handleTranscriptionResult(result, this.editableData);
    }
}
```

## UI Integration

```tsx
<RecordButton
    key={store.category}
    prompt={() => store.getTranscriptionPrompt()}
    onResult={(r) => store.handleTranscriptionResult(r)}
/>
```

## Checklist

- [ ] Schema defines all fields
- [ ] Prompt includes master data
- [ ] Handler wraps updates in `runInAction`
- [ ] Store has both methods
- [ ] RecordButton has `key` prop
