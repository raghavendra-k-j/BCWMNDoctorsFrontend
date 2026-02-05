# Calculations Module

Central location for **all calculation utilities** across the application.

## 📁 Structure

```
app/calculations/
├── pregnancy/                    # Pregnancy-related calculations
│   ├── gestational-age-calculation.ts
│   ├── edd-calculation.ts
│   └── index.ts
├── index.ts                      # Main export point
└── README.md                     # This file
```

## 🎯 Purpose

This folder contains **pure calculation functions** that can be reused anywhere in the application. All calculations are:
- ✅ **Pure functions** (no side effects)
- ✅ **Well-documented** (with JSDoc comments)
- ✅ **Testable** (easy to unit test)
- ✅ **Reusable** (can be used in any feature)

## 📦 Usage

### Import from top-level calculations:
```typescript
import { 
    calculateGestationalAge,
    formatGestationalAgeLong,
    calculateEDDFromLMP,
    getDisplayEDD 
} from "@/calculations";
```

### Import from specific domain:
```typescript
import { 
    calculateGestationalAge,
    formatGestationalAgeLong 
} from "@/calculations/pregnancy";
```

## 🆕 Adding New Calculations

### 1. Create a new calculation file in the appropriate domain folder:

```typescript
// app/calculations/pregnancy/bmi-calculation.ts

/**
 * Calculate BMI (Body Mass Index)
 * 
 * @param weightKg - Weight in kilograms
 * @param heightCm - Height in centimeters
 * @returns BMI value
 */
export function calculateBMI(weightKg: number, heightCm: number): number {
    const heightM = heightCm / 100;
    return weightKg / (heightM * heightM);
}
```

### 2. Export from domain index:

```typescript
// app/calculations/pregnancy/index.ts

export { calculateBMI } from "./bmi-calculation";
```

### 3. Export from main index:

```typescript
// app/calculations/index.ts

export { calculateBMI } from "./pregnancy";
```

## 🗂️ Future Domains

You can add new calculation domains as needed:

- `appointment/` - Appointment-related calculations (duration, fees, etc.)
- `billing/` - Billing calculations (discounts, taxes, refunds, etc.)
- `analytics/` - Analytics calculations (statistics, metrics, trends, etc.)
- `medication/` - Medication calculations (dosage, frequency, etc.)
- `lab/` - Lab result calculations (ranges, percentiles, etc.)

## ✅ Best Practices

1. **Keep functions pure** - No API calls, no state mutations
2. **Document thoroughly** - Add JSDoc comments with examples
3. **Use descriptive names** - File names should indicate what they calculate
4. **Group by domain** - Keep related calculations together
5. **Export from index** - Always export through index files for clean imports
