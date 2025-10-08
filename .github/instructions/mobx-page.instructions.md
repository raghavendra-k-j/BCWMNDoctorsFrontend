# MobX Page Scaffolding — AI brief

**Goal:** Create an empty MobX page for scaffolding new features in the clinic management app.

## Structure
Each MobX page consists of three files in a dedicated folder under `app/features/`:
- `store.ts`: MobX store class for state management
- `context.ts`: React context provider for the store
- `page.tsx`: Page component that instantiates and provides the store

## Creating an Empty MobX Page

### 1. Create the Store (`store.ts`)
```typescript
import { makeObservable } from "mobx";

export class YourPageStore {
    constructor() {
        makeObservable(this, {
            // Add observable properties here
        });
    }
}
```

### 2. Create the Context (`context.ts`)
```typescript
import { createContext, useContext } from "react";
import { YourPageStore } from "./store";

export const YourPageContext = createContext<YourPageStore | null>(null);

export const useYourPageStore = () => {
    const store = useContext(YourPageContext);
    if (!store) {
        throw new Error("useYourPageStore must be used within a YourPageContext.Provider");
    }
    return store;
};
```

### 3. Create the Page Component (`page.tsx`)
```tsx
import { useRef } from "react";
import { YourPageContext } from "./context";
import { YourPageStore } from "./store";

export default function YourPage() {
    const storeRef = useRef<YourPageStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new YourPageStore();
    }

    return (
        <YourPageContext.Provider value={storeRef.current}>
            <PageInner />
        </YourPageContext.Provider>
    );
}

function PageInner() {
    return (
        <div>
            Main Content of the page
        </div>
    );
}
```

## Adding to Router
To add the page to the routing system, update `app/routes.ts`:

1. Import the route functions if needed
2. Add the route in the appropriate layout section, e.g.:
   ```typescript
   route("your-page", "./features/admin/your-page/page.tsx")
   ```

Example addition to admin routes:
```typescript
route("admin", "./features/admin-shell/shell.tsx", [
    // ... existing routes ...
    route("your-page", "./features/admin/your-page/page.tsx"),
    // ... more routes ...
])
```

## Usage in Components
Within the page, use the store hook:
```tsx
function PageInner() {
    const store = useYourPageStore();
    // Use store properties and methods
    return <div>Content</div>;
}
```