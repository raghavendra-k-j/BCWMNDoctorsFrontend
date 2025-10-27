Here is a MobX 6+ cheatsheet focusing on basic usage with React.

-----

## 1\. Defining State (The Store)

Use `makeObservable` in a class constructor to define **state**, **actions**, and **computed values**.

### `makeObservable` (Standard)

This is the explicit, recommended approach.

```javascript
import { makeObservable, observable, computed, action, runInAction } from "mobx";

class UserStore {
    // 1. Observable State (Data that drives your app)
    firstName = "Jane";
    lastName = "Doe";
    
    // Use .ref for complex/external objects to prevent deep observation
    userState = DataState.init(); 

    constructor() {
        // 2. Annotate properties in the constructor
        makeObservable(this, {
            // Observables (State)
            firstName: observable,
            lastName: observable,
            userState: observable.ref, // Shallow observation

            // Computed Values (Derived State)
            fullName: computed,

            // Actions (State-mutating methods)
            setFirstName: action,
            loadUser: action
        });
    }

    // 3. Computed Values (Getters)
    // Caches its value. Only re-runs when dependencies change.
    get fullName() {
        return `${this.firstName} ${this.lastName}`;
    }

    // 4. Actions (Synchronous)
    // Any method that changes state.
    setFirstName(name) {
        this.firstName = name;
    }

    // 5. Actions (Asynchronous)
    // Wrap state changes *after* an await in runInAction.
    async loadUser() {
        const user = await api.fetchUser();
        
        runInAction(() => {
            this.firstName = user.firstName;
            this.lastName = user.lastName;
        });
    }
}
```

### `makeAutoObservable` (Simple)

Automatically infers all properties. Less explicit, but faster.

```javascript
import { makeAutoObservable } from "mobx";

class UserStore {
    firstName = "Jane";
    lastName = "Doe";

    constructor() {
        // Automatically marks:
        // - firstName, lastName as 'observable'
        // - fullName as 'computed'
        // - setFirstName as 'action'
        makeAutoObservable(this);
    }

    get fullName() {
        return `${this.firstName} ${this.lastName}`;
    }

    setFirstName(name) {
        this.firstName = name;
    }
}
```

-----

## 2\. Reacting to State (The View)

Use `mobx-react-lite` to make your React components "observe" the state.

### `<Observer>` Component (Granular)

Use this to wrap *specific parts* of your component that need to react to state changes. This is useful for performance and is used in the provided example code.

```javascript
import { Observer } from "mobx-react-lite";
import { useUserStore } from "./my-store-context";

function UserProfile() {
    const store = useUserStore();

    return (
        <div>
            {/* This <h1> will re-render if fullName changes */}
            <h1>
                <Observer>
                    {() => <span>{store.fullName}</span>}
                </Observer>
            </h1>

            {/* This <p> will re-render if userState changes */}
            <p>
                <Observer>
                    {() => <span>Status: {store.userState.status}</span>}
                </Observer>
            </p>
            
            {/* Actions are just regular event handlers */}
            <button onClick={() => store.loadUser()}>Load User</button>
        </div>
    );
}
```

### `observer` HOC (Component-Level)

Use this to wrap your *entire* component function. The component will now re-render if *any* observable it uses changes.

```javascript
import { observer } from "mobx-react-lite";
import { useUserStore } from "./my-store-context";

// Wrap the entire component function with observer()
const UserProfile = observer(() => {
    const store = useUserStore();

    return (
        <div>
            {/* No <Observer> tags needed inside */}
            <h1>{store.fullName}</h1>
            <p>Status: {store.userState.status}</p>
            
            <button onClick={() => store.loadUser()}>Load User</button>
        </div>
    );
});
```

-----

## 3\. Core API Summary

| API | Type | Description |
| :--- | :--- | :--- |
| **`observable`** | Annotation | Marks a property as observable state. MobX tracks changes. |
| **`observable.ref`** | Annotation | Marks a property as observable, but only tracks re-assignment (shallow). |
| **`computed`** | Annotation | Marks a *getter* as derived state. Caches the result. |
| **`action`** | Annotation | Marks a *method* as an action. Batches state changes. |
| **`makeObservable`** | Function | Applies explicit annotations (`observable`, `action`, etc.) to a class. |
| **`makeAutoObservable`**| Function | Automatically infers annotations for all properties in a class. |
| **`runInAction`** | Function | Creates a one-time action. Use to wrap state changes after `await`. |
| **`<Observer>`** | React Component | Re-renders its render-prop children when observables change. |
| **`observer(Comp)`** | React HOC | Wraps a component, making it automatically re-render on changes. |