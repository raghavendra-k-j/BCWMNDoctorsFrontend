import { useRef } from "react";
import { MyApptsListContext, MyApptsListStore } from "./store";

export default function MyApptsListPage() {
    const storeRef = useRef<MyApptsListStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new MyApptsListStore({});
    }
    const store = storeRef.current;
    return (
        <MyApptsListContext.Provider value={store}>
            <div>My Appointments Page</div>
        </MyApptsListContext.Provider>
    );
}