import { AdminHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { SearchInput } from "@/ui/components/search-input";
import { Calendar } from "lucide-react";
import { usePatientProfileStore } from "./context";
import { useNavigate } from "react-router";

export function Header() {
    const store = usePatientProfileStore();
    const navigate = useNavigate();
    return (
        <AdminHeaderContainer>
            <AdminPageTitle title="Visit history" icon={Calendar} />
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

                // {
                //     followup: "Lorem",
                //     risks: "Lorem",
                //     complaints: "Lorem",
                //     pulse: "Normal",
                //     bp: 120,
                //     weight: 50,
                //     visit_date: "20-05-2025"
                // },