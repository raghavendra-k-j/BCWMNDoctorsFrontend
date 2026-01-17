---
trigger: manual
---

# TypeScript Commenting Style Guide

## Core Principles
- **Explain why, not what** - Never describe what the code does (the code shows that). Explain business logic, edge cases, and non-obvious decisions.
- **Assume competence** - The reader understands TypeScript. No obvious explanations.
- **Be concise** - Use minimal words. No filler phrases.

## Formatting
- **Use regions for organization**
```typescript
//#region Authentication Logic
...
//#endregion
```

- **Use TSDoc/JSDoc** - Standard `/** */` syntax for functions and classes
```typescript
/** Validates JWT token against Redis cache to prevent replay attacks */
```

- **Component headers** - Add 1-2 line summary at the top of each component/class/module
```typescript
/** 
 * Handles user authentication flow with OAuth2 and session management.
 */
export class AuthService {
  ...
}
```

- **No emojis** - Ever. They signal AI-generated code.

## Examples

❌ **Bad:**
```typescript
// This increments the counter by 1
counter++;
```

✅ **Good:**
```typescript
// Cache miss penalty applied per SLA requirements
counter++;
```

### React Component Example

```typescript
/**
 * Displays user dashboard with real-time notifications via WebSocket.
 * Handles automatic reconnection on network failure.
 */
export const UserDashboard: React.FC<DashboardProps> = ({ userId }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  
  // Debounced to prevent API hammering during rapid filter changes
  const handleFilterChange = useMemo(
    () => debounce((filter) => fetchData(filter), 300),
    []
  );

  return (
    <div>
      {/* Content */}
    </div>
  );
};
```