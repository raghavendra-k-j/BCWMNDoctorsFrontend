import React, { useRef } from "react";
import { Observer } from "mobx-react-lite";
import { MobXExampleContext, useMobXExampleStore } from "./context";
import { MobXExampleStore } from "./store";
import { Button } from "@/ui/components/button/button";

export default function MobXExamplePage() {
    const storeRef = useRef<MobXExampleStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new MobXExampleStore();
    }

    return (
        <MobXExampleContext.Provider value={storeRef.current}>
            <PageInner />
        </MobXExampleContext.Provider>
    );
}

function PageInner() {
    return (
        <div className="p-6 max-w-4xl mx-auto">
            <h1 className="text-2xl font-bold mb-6">MobX Example Page</h1>

            <ObservableDemo />

            <RefDemo />

            <ShallowDemo />

            <ActionDemo />

            <BoundActionDemo />

            <ComputedDemo />
        </div>
    );
}

function ObservableDemo() {
    const store = useMobXExampleStore();
    return (
        <div className="mb-8 p-4 border rounded">
            <h2 className="text-xl font-semibold mb-2">observable</h2>
            <Observer>
                {() => <p className="mb-2">Count: {store.count}</p>}
            </Observer>
            <Button onClick={() => store.increment()}>
                Increment
            </Button>
            <p className="text-sm text-gray-600 mt-2">
                Changes to count trigger re-renders because it's observable.
            </p>
        </div>
    );
}

function RefDemo() {
    const store = useMobXExampleStore();
    return (
        <div className="mb-8 p-4 border rounded">
            <h2 className="text-xl font-semibold mb-2">observable.ref</h2>
            <Observer>
                {() => <p className="mb-2">Ref Value: {JSON.stringify(store.refValue)}</p>}
            </Observer>
            <Button
                variant="success"
                className="mr-2"
                onClick={() => {
                    // This won't trigger re-render
                    store.refValue.name = "modified name";
                    console.log("Modified ref name, but no re-render");
                }}
            >
                Modify Ref Property
            </Button>
            <Button
                variant="success"
                onClick={() => store.updateRef()}
            >
                Update Ref Reference
            </Button>
            <p className="text-sm text-gray-600 mt-2">
                observable.ref only triggers when the reference changes, not when properties change.
            </p>
        </div>
    );
}

function ShallowDemo() {
    const store = useMobXExampleStore();
    return (
        <div className="mb-8 p-4 border rounded">
            <h2 className="text-xl font-semibold mb-2">observable.shallow</h2>
            <Observer>
                {() => <p className="mb-2">Shallow Array: {JSON.stringify(store.shallowArray)}</p>}
            </Observer>
            <Button
                variant="outline"
                className="mr-2"
                onClick={() => store.updateShallowItem()}
            >
                Update Item Property
            </Button>
            <Button
                variant="outline"
                onClick={() => store.addToShallowArray()}
            >
                Add to Array
            </Button>
            <p className="text-sm text-gray-600 mt-2">
                observable.shallow observes the array reference, not item properties. Adding items triggers re-render, but changing item properties doesn't.
            </p>
        </div>
    );
}

function ActionDemo() {
    const store = useMobXExampleStore();
    return (
        <div className="mb-8 p-4 border rounded">
            <h2 className="text-xl font-semibold mb-2">action</h2>
            <Observer>
                {() => <p className="mb-2">Count: {store.count}</p>}
            </Observer>
            <Button
                variant="destructive"
                onClick={() => store.increment()}
            >
                Increment (Action)
            </Button>
            <p className="text-sm text-gray-600 mt-2">
                action ensures changes to observables are batched and tracked properly.
            </p>
        </div>
    );
}

function BoundActionDemo() {
    const store = useMobXExampleStore();
    return (
        <div className="mb-8 p-4 border rounded">
            <h2 className="text-xl font-semibold mb-2">action.bound</h2>
            <Observer>
                {() => <p className="mb-2">Count: {store.count}</p>}
            </Observer>
            <Button
                variant="default"
                onClick={store.boundIncrement}
            >
                Bound Increment (+10)
            </Button>
            <p className="text-sm text-gray-600 mt-2">
                action.bound automatically binds the method to the instance.
            </p>
        </div>
    );
}

function ComputedDemo() {
    const store = useMobXExampleStore();
    return (
        <div className="mb-8 p-4 border rounded">
            <h2 className="text-xl font-semibold mb-2">computed</h2>
            <Observer>
                {() => (
                    <>
                        <p className="mb-2">Count: {store.count}</p>
                        <p className="mb-2">Double Count: {store.doubleCount}</p>
                    </>
                )}
            </Observer>
            <Button
                variant="default"
                onClick={() => store.increment()}
            >
                Increment
            </Button>
            <p className="text-sm text-gray-600 mt-2">
                computed automatically updates when dependencies change.
            </p>
        </div>
    );
}