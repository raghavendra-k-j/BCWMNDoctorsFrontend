import { AdminHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { SearchInput } from "@/ui/components/search-input";
import { Calendar } from "lucide-react";
import { useAppointmentsListStore } from "./context";
import { useNavigate } from "react-router";

export function Header() {
    const store = useAppointmentsListStore();
    const navigate = useNavigate();
    return (
        <AdminHeaderContainer>
            <AdminPageTitle title="Appointments List" icon={Calendar} />
            <div className="flex items-center gap-3">
                <SearchInput
                    onTextChanged={(text) => {
                        store.changeSearchQuery(text);
                    }}
                />
                <CreateButton
                    onClick={() => navigate('/admin/new-appointment')}
                    text="Create Appointment"
                />
            </div>
        </AdminHeaderContainer>
    );
}