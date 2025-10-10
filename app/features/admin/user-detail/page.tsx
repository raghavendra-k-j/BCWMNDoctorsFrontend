import { useRef } from "react";
import { useParams } from 'react-router';
import { AdminUserDetailContext, useAdminUserDetailStore } from "./context";
import { AdminUserDetailStore } from "./store";
import { Header } from "./components/header";


function Field({ label, value, labelClass = "block text-xs font-medium text-tertiary uppercase", valueClass = "text-sm text-default" }: { label: string; value: string | number | React.ReactNode; labelClass?: string; valueClass?: string }) {
    return (
        <div>
            <label className={labelClass}>{label}</label>
            <p className={valueClass}>{value}</p>
        </div>
    );
}


export default function AdminUserDetailPage() {
    const { userId } = useParams<{ userId: string }>();
    if (!userId) {
        throw new Error("User ID is required");
    }
    const storeRef = useRef<AdminUserDetailStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new AdminUserDetailStore({ userId: parseInt(userId) });
    }
    return (
        <AdminUserDetailContext.Provider value={storeRef.current}>
            <PageInner />
        </AdminUserDetailContext.Provider>
    );
}


function PageInner() {
    const store = useAdminUserDetailStore();
    const user = {
        user_id: 3,
        first_name: "Samuel",
        last_name: "Wilson",
        username: "samuel.wilson",
        email: "wilson@gmail.com",
        phone: "+91-9876543210",
        gender: "Male",
        role: "Admin",
        facility: "City General Hospital and Medical Center",
        status: "active now"
    };
    return (
        <div>
            <Header user={user} />
        </div>
    );
}
