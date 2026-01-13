# React MobX Scaffolding Pattern

Use this pattern when scaffolding new feature pages.

## Files
1. `store.ts`: Contains Store Class, Context, and Hook.
2. `view.tsx`: Contains the View Component.

## 1. store.ts
Combine Store, Context, and Hook in one file. **Context and Hook must be defined at the top of the file.**

```typescript
import { makeObservable } from "mobx";
import { createContext, useContext } from "react";

export const FeatureContext = createContext<FeatureStore | null>(null);

export const useFeatureStore = () => {
    const context = useContext(FeatureContext);
    if (!context) {
        throw new Error("useFeatureStore must be used within FeatureContext.Provider");
    }
    return context;
}

export class FeatureStore {
    constructor() {
        makeObservable(this, {
            // observables and actions
        });
    }

    mount() {
        // Init logic
    }

    unmount() {
        // Cleanup logic
    }
}
```

## 2. view.tsx
Use `useMemo` for store creation and `useEffect` for lifecycle.

```tsx
import { Observer } from "mobx-react-lite";
import { useMemo, useEffect } from "react";
import { FeatureContext, FeatureStore } from "./store";

export default function FeatureView() {
    const store = useMemo(() => new FeatureStore(), []);

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    return (
        <FeatureContext.Provider value={store}>
            <Observer>
                {() => (
                    <div>Feature Content</div>
                )}
            </Observer>
        </FeatureContext.Provider>
    );
}
```
