---
trigger: always_on
---

# Translation Key Naming Reference

## Format
**Pattern:** `section.element.variant`
**Style:** lowercase with dots (`.`) as separators

## Rules
1. Use **lowercase only**
2. Use **dots** as separators (never underscores or hyphens)
3. Keep **2-4 levels deep**
4. **Don't repeat filename** in keys (file is `auth.ts` → use `login.title`, not `auth.login.title`)
5. Be **consistent** across all files

## Standard Sections
```typescript
{
  title / subtitle / description    // Content
  fields: { ... }                   // Form fields
  actions: { ... }                  // Buttons/actions
  errors: { ... }                   // Error messages
  success: { ... }                  // Success messages
  status: { ... }                   // Status messages
}
```

## Examples

### ✅ Correct
```typescript
// File: auth.ts
{
  login: {
    title: "Sign In",
    fields: {
      email: "Email",
      password: "Password"
    },
    actions: {
      submit: "Sign In",
      forgot: "Forgot Password?"
    },
    errors: {
      invalid: "Invalid credentials"
    }
  }
}

// Usage: t('login.title'), t('login.fields.email')
```

### ❌ Incorrect
```typescript
// Don't repeat filename
auth.login.title          // ❌ (file already named auth.ts)
login.title               // ✅

// Don't use camelCase or underscores
loginTitle                // ❌
login_title               // ❌
login.title               // ✅

// Don't be too generic or too verbose
title                     // ❌ (which title?)
loginScreenMainTitleText  // ❌ (too long)
login.title               // ✅
```

## Special Cases

### Variables
```typescript
greeting: "Hello, {{name}}"
validation: {
  minlength: "At least {{min}} characters"
}

// Usage: t('greeting', { name: 'User' })
```

### Pluralization
```typescript
count_one: "{{count}} item"
count_other: "{{count}} items"

// Usage: t('count', { count: 5 })
```

## Quick Patterns

| Use Case | Pattern | Example |
|----------|---------|---------|
| Page title | `feature.title` | `login.title` |
| Form field | `feature.fields.name` | `register.fields.email` |
| Button | `feature.actions.verb` | `profile.actions.save` |
| Error | `feature.errors.type` | `login.errors.invalid` |
| Success | `feature.success.type` | `upload.success.complete` |

## Checklist
- [ ] Lowercase with dots only
- [ ] 2-4 levels deep
- [ ] No filename repetition
- [ ] Follows standard sections
- [ ] Consistent with existing keys