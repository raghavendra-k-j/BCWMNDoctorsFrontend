import { Outlet } from "react-router";
import { SessionProvider } from "../session/provider";

export default function AppShell() {
    return (
        <SessionProvider>
            <Outlet />
        </SessionProvider>
    );
}