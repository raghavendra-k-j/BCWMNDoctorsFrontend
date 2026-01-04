# Voice-to-Form Data Flow Specification

## Overview
Audio input is processed by Gemini 2.5 Flash (Native Audio) to generate structured JSON that directly populates form fields.

**Flow:** `Audio + Schema → Gemini 2.5 Flash → Structured JSON → Form Population`

---

## Scenario A: Simple Form Fields

### Input to Model

**1. Context Schema:**
```json
[
  { "field": "patient_name", "type": "string" },
  { "field": "dob", "type": "date" },
  { "field": "blood_group", "type": "select", "options": ["A+", "A-", "B+", "O+"] }
]
```

**2. System Instruction:**
```
Analyze the audio and extract information matching the provided field schema.

Task: Map spoken content to corresponding fields.

Output JSON object with:
- Keys matching the "field" names from schema
- Values extracted from audio in appropriate format
- For select fields, use only provided option values
- For dates, use format: YYYY-MM-DD
```

### Output from Model
**Response JSON:**
```json
{
  "patient_name": "John Doe",
  "dob": "1985-10-12",
  "blood_group": "A+"
}
```

---

## Scenario B: Complex Master Data Fields

### Input to Model

**1. Master Data Schema:**
```json
{
  "master_data": [
    {
      "field": "diabetes",
      "options": ["type_1", "type_2", "no"]
    },
    {
      "field": "hypertension",
      "options": ["grade_1", "grade_2", "no"]
    }
  ]
}
```

**2. System Instruction:**
```
Analyze the audio against the provided master_data.

Task: Identify mentioned conditions and map them to option keys.

Output JSON Array with this structure:
- field: Parent condition (e.g., "diabetes")
- selected_value: Specific option key (e.g., "type_1")
- since: Duration/onset (e.g., "5 years", "since 2020")
- notes: Additional details mentioned
- is_risk: Boolean indicating risk factor status
- plan_of_management: Treatment/management plan mentioned
```

### Output from Model
**Response JSON:**
```json
[
  {
    "field": "diabetes",
    "selected_value": "type_1",
    "since": "5 years",
    "notes": "Patient is compliant with medication.",
    "is_risk": true,
    "plan_of_management": "Continue insulin, review in 3 months."
  },
  {
    "field": "hypertension",
    "selected_value": "grade_2",
    "since": "2018",
    "notes": "Occasional dizziness reported.",
    "is_risk": true,
    "plan_of_management": "Monitor BP daily."
  }
]
```

---

## Key Principles

1. **Schema-First**: Always provide field schema before audio processing
2. **Key-Based Mapping**: Use only keys (identifiers), not display labels
3. **Structured Output**: Model returns strict JSON matching defined schema
4. **Direct Hydration**: Response JSON directly populates form fields