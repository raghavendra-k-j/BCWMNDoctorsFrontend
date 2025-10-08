import { useRef, useState } from "react";
import { AdminRolesContext } from "./context";
import { AdminRolesStore } from "./store";
import { EasyPagination } from "@/ui/components/pagination";
import { SearchInput } from "@/ui/components/search-input";

export default function AdminRolesPage() {
    const storeRef = useRef<AdminRolesStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new AdminRolesStore();
    }

    return (
        <AdminRolesContext.Provider value={storeRef.current}>
            <PageInner />
        </AdminRolesContext.Provider>
    );
}


function PageInner() {
    const totalPages = 10;
    const [currentPage, setCurrentPage] = useState(1);
    return (<div>
        <SearchInput
            onTextChanged={() => {
                console.log("search text changed");
            }}
        />
        <EasyPagination
            totalPages={totalPages}
            currentPage={currentPage}
            onPageChange={(page) => {
                setCurrentPage(page);
            }}
        />
    </div>);
}