# Code Review Checklist - Quick Reference

## Commit Message Standards ✅

Before committing, ensure your message follows:

```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

**Types:** `feat`, `fix`, `refactor`, `docs`, `test`, `chore`  
**Example:** `feat(diagnosis): add condition ID mapping to diagnosis rows`

### Spell Check Required! ❌
- ❌ "digonsis" → ✅ "diagnosis"
- ❌ "daignoid" → ✅ "diagnosis"
- ❌ "vsiits" → ✅ "visits"
- ❌ "payalod" → ✅ "payload"
- ❌ "trucate" → ✅ "truncate"

---

## Component Documentation Requirements

**EVERY component MUST have:**

```tsx
/*
 * Brief description of what this component does.
 * Additional context if needed (max 2 more lines).
 * Keep it simple, avoid technical jargon.
 */
export function ComponentName() {
```

### ❌ Common Mistakes:
- Missing comment entirely
- Including component name in comment (it's already visible!)
- Explaining HOW instead of WHAT
- Too long or too technical

---

## Type Safety Rules 🔒

### FORBIDDEN:
```tsx
(row as any)[field] = value;  // ❌ NEVER DO THIS
const columns: Column<any>[];  // ❌ Use specific types
```

### REQUIRED:
```tsx
// ✅ Type-safe property updates
type ValidFields = keyof MyType;
function update(field: ValidFields, value: unknown) {
    // Type guard + type assertion
}
```

### Null Handling:
```tsx
// ✅ Use nullish coalescing for null/undefined
diagId: item.diagId ?? 0

// ❌ Don't use logical OR for null/undefined
diagId: item.diagId || 0  // Falsy values (0, false) get replaced
```

---

## Naming Conventions 📝

### Variables & Functions: camelCase
```tsx
✅ diagnosisId, getPatientData, handleFormSubmit
❌ diagId, get_patient_data, HandleFormSubmit
```

### Types & Interfaces: PascalCase
```tsx
✅ DiagnosisRow, PatientData, ApiResponse
❌ diagnosisRow, patient_data, api_response
```

### Enums: PascalCase + SCREAMING_SNAKE_CASE
```tsx
enum FollowUpUnit {
    DAYS = "days",
    WEEKS = "weeks",
    SPECIFIC_DATE = "specificDate",
    NONE = "none"
}
```

### Constants: SCREAMING_SNAKE_CASE
```tsx
const UNMAPPED_DIAGNOSIS_ID = 0;
const MAX_DIAGNOSIS_COUNT = 10;
```

### Files & Folders: kebab-case
```tsx
✅ current-diagnosis.tsx
✅ diagnosis-search-cell.tsx
❌ CurrentDiagnosis.tsx
❌ diagnosis_search_cell.tsx
```

---

## React Best Practices ⚛️

### useEffect Cleanup Required

```tsx
// ❌ WRONG - No cleanup
useEffect(() => {
    const fetchData = async () => {
        const data = await api.getData();
        setState(data);  // Runs even if component unmounted!
    };
    fetchData();
}, []);

// ✅ CORRECT - With cleanup
useEffect(() => {
    let cancelled = false;
    
    const fetchData = async () => {
        const data = await api.getData();
        if (!cancelled) {
            setState(data);
        }
    };
    fetchData();
    
    return () => {
        cancelled = true;  // Cleanup on unmount
    };
}, []);
```

### Error Handling Required

```tsx
// ❌ WRONG - Silent failure
useEffect(() => {
    const fetchData = async () => {
        const result = await api.getData();
        if (result.isData()) {
            setData(result.getData());
        } else {
            console.error("Failed");  // User doesn't know!
        }
    };
    fetchData();
}, []);

// ✅ CORRECT - User notification
useEffect(() => {
    let cancelled = false;
    
    const fetchData = async () => {
        const result = await api.getData();
        if (!cancelled) {
            if (result.isData()) {
                setData(result.getData());
            } else {
                toast.error("Failed to load data", {
                    description: "Please refresh the page and try again."
                });
            }
        }
    };
    fetchData();
    
    return () => { cancelled = true; };
}, []);
```

---

## Code Quality Rules 📏

### No Magic Numbers
```tsx
// ❌ Magic number
diagId: item.diagId || 0

// ✅ Named constant
const UNMAPPED_DIAGNOSIS_ID = 0;
diagId: item.diagId ?? UNMAPPED_DIAGNOSIS_ID
```

### No Code Duplication
```tsx
// ❌ Repeated logic
const match1 = conditions.find(c => 
    c.conditionName.toLowerCase() === val1.toLowerCase().trim()
);
const match2 = conditions.find(c => 
    c.conditionName.toLowerCase() === val2.toLowerCase().trim()
);

// ✅ Extracted function
function findCondition(name: string, conditions: Condition[]) {
    return conditions.find(c => 
        c.conditionName.toLowerCase() === name.toLowerCase().trim()
    );
}
```

### DRY - Don't Repeat Yourself
- If you copy-paste code, extract it to a function
- If you have similar logic in 2+ places, create a utility
- If you transform data the same way multiple times, make a mapper

---

## Breaking Changes Policy 🚨

When changing API contracts, enum values, or data structures:

1. **Document the change** in commit body
2. **Update ALL usages** (grep for old values)
3. **Add migration script** if database changes
4. **Add backward compatibility** layer if needed
5. **Update version number** (semver)

### Example:
```tsx
// ❌ BAD - Silent breaking change
- "no_followup" → "none"

// ✅ GOOD - Proper migration
// 1. Commit: feat: normalize follow-up type values
//    BREAKING CHANGE: Renamed "no_followup" to "none"
// 2. Add migration in store:
function normalizeFollowUpType(value: string): string {
    const legacyMap = { "no_followup": "none", "date": "specificDate" };
    return legacyMap[value] || value;
}
// 3. Add DB migration script
// 4. Update all usages (grep -r "no_followup")
```

---

## Performance Considerations ⚡

### Debounce User Input
```tsx
// ❌ Expensive operation on every keystroke
onUpdate={(val) => {
    const match = conditions.find(/* ... */);  // O(n) search
}}

// ✅ Debounced search
const debouncedSearch = useMemo(
    () => debounce((val: string) => { /* ... */ }, 300),
    []
);
onUpdate={debouncedSearch}
```

### Memoize Expensive Computations
```tsx
// ❌ Recalculated on every render
const filtered = diagnoses.filter(d => d.status === 'ACTIVE');

// ✅ Memoized
const filtered = useMemo(
    () => diagnoses.filter(d => d.status === 'ACTIVE'),
    [diagnoses]
);
```

### Use Lookup Maps for Large Lists
```tsx
// ❌ O(n) search repeatedly
const match = conditions.find(c => c.id === targetId);

// ✅ O(1) lookup
const conditionMap = useMemo(
    () => new Map(conditions.map(c => [c.id, c])),
    [conditions]
);
const match = conditionMap.get(targetId);
```

---

## Testing Requirements 🧪

### Unit Tests Required For:
- ✅ Utility functions (truncate, mappers, validators)
- ✅ Complex transformations (diagnosis mapping)
- ✅ Error scenarios (null handling, edge cases)

### Integration Tests For:
- ✅ Multi-step flows (diagnosis → save → display)
- ✅ Store interactions
- ✅ API service calls

### E2E Tests For:
- ✅ Critical user paths (create visit, add diagnosis)
- ✅ Form submissions
- ✅ Error recovery

---

## Code Review Flow 🔄

### Before Creating PR:
1. ✅ Run: `npm run lint` - Fix all errors
2. ✅ Run: `npm run type-check` - Fix all type errors
3. ✅ Run: `npm run test` - All tests passing
4. ✅ Review your own changes (git diff)
5. ✅ Update documentation if needed

### Commit Checklist:
- [ ] Message follows conventional commit format
- [ ] Message is spell-checked
- [ ] Message describes WHAT changed (not how)
- [ ] Breaking changes documented
- [ ] All files saved
- [ ] No console.log left in production code
- [ ] No debug toasts with technical info

### Code Review Checklist:
- [ ] Component documentation present
- [ ] Naming conventions followed
- [ ] Type safety maintained (no `as any`)
- [ ] Error handling added
- [ ] Memory leaks prevented (useEffect cleanup)
- [ ] No code duplication
- [ ] Performance considered
- [ ] Tests added if needed
- [ ] Breaking changes handled properly

---

## Quick Reference Links

- [Naming Conventions](.github/instructions/naming-conventions.instructions.md)
- [Component Documentation](.github/instructions/react-documenting-rules.instructions.md)
- [MobX Usage](.github/instructions/mobx-basic-usage.instructions.md)
- [Plan and Implement](.github/instructions/plan-and-implement.instructions.md)
- [Routing Conventions](.github/instructions/routing.instructions.md)
- [ShadCN Components](.github/instructions/shadcn.instructions.md)
- [Sonner Toasts](.github/instructions/sonner.instructions.md)

---

## Common Patterns ✅

### Safe Property Update
```tsx
function updateField<T extends object, K extends keyof T>(
    obj: T, 
    field: K, 
    value: T[K]
): void {
    obj[field] = value;
}
```

### Safe Array Operations
```tsx
// Add
array.push({ ...newItem });

// Update
const index = array.findIndex(item => item.id === id);
if (index !== -1) {
    array[index] = { ...array[index], ...updates };
}

// Delete
const filtered = array.filter(item => item.id !== id);
```

### Safe Async in useEffect
```tsx
useEffect(() => {
    let cancelled = false;
    
    const asyncOperation = async () => {
        try {
            const result = await apiCall();
            if (!cancelled) {
                setState(result);
            }
        } catch (error) {
            if (!cancelled) {
                toast.error("Operation failed");
            }
        }
    };
    
    asyncOperation();
    
    return () => {
        cancelled = true;
    };
}, []);
```

---

**Remember:** Code quality prevents bugs and makes maintenance easier. When in doubt, favor clarity over cleverness.
