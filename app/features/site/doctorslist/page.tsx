import { Button } from "@/ui/components/button";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { DoctorsListPageContext, useDoctorsListPageStore } from "./context";
import { DoctorsListPageStore, type TodoItem } from "./store";
import { logger } from "@/core/utils/logger";

export default function DoctorsListPage() {
    const storeRef = useRef<DoctorsListPageStore | null>(null);
    if (storeRef.current === null) {
        storeRef.current = new DoctorsListPageStore();
    }
    const store = storeRef.current;

    useEffect(() => {
        store.loadDoctors();
    }, []);

    return (
        <DoctorsListPageContext.Provider value={store}>
            <Header />
        </DoctorsListPageContext.Provider>
    );
}


function Header() {
    const store = useDoctorsListPageStore();
    return (
        <div>
            <h1>Doctors List Page</h1>
            <Observer>{() => (<div>Logged in user is: {store.userName}</div>)}</Observer>
            <Button onClick={() => { store.changeUserName("Pallavi") }}>Change user Name</Button>
            <Button onClick={() => { store.loadDoctors() }}>Reload Doctors</Button>
            <TodoList />

        </div>
    );
}


function TodoList() {
    const store = useDoctorsListPageStore();

    const copyToClipboard = async (text: string) => {
        try {
            await navigator.clipboard.writeText(text);
            alert("Copied to clipboard");
        }
        catch (err) {
            logger.error("Failed to copy to clipboard", err);
            alert("Failed to copy to clipboard");
        }
    }


    return (
        <Observer>
            {() => {
                if (store.todosState.isLoading) {
                    return (<div>Loading..</div>);
                }
                else if (store.todosState.isError) {
                    const error = store.todosState.error;
                    return (<div>
                        <div>{error.message}</div>
                        <div>{error.description}</div>
                        <Button onClick={() => { store.loadDoctors() }}>Retry</Button>
                    </div>);
                }
                else if (store.todosState.isLoaded) {
                    return (<ul>
                        {store.todosState.value.map((item) => (
                            <TodoItem key={item.id} item={item} />
                        ))}
                    </ul>);
                }
                return null;
            }}
        </Observer>
    );
}



function TodoItem({ item }: { item: TodoItem }) {
    return (
        <li className="bg-fuchsia-50 shadow-sm m-3 p-3">
            <h3>{item.title}</h3>
            <p>Completed: {item.completed ? "Yes" : "No"}</p>
        </li>
    );
}