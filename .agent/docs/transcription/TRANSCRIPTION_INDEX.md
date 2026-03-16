# Transcription Feature Docs Index

**For AI Models implementing transcription in new screens.**

## Documentation Files

1. **[transcription-implementation-guide.md](./transcription-implementation-guide.md)**  
   Complete reference with all implementation steps and examples.

2. **[transcription-quick-start.md](./transcription-quick-start.md)**  
   Copy-paste template for quick implementation.

## Quick Summary

### What It Does
- Record voice → Backend AI → Structured JSON → Auto-populate forms

### 3 Steps to Implement

1. **Create `transcription-utils.ts`** with schema, prompt builder, and result handler
2. **Add 2 methods to store**: `getTranscriptionPrompt()` and `handleTranscriptionResult()`
3. **Add RecordButton to UI** with prompt and onResult props

### Reference Implementation
`app/features/admin/patientmgmt/medical-history/shared-tab/transcription-utils.ts`

---

**Start with:** [transcription-quick-start.md](./transcription-quick-start.md)  
**Full details:** [transcription-implementation-guide.md](./transcription-implementation-guide.md)
