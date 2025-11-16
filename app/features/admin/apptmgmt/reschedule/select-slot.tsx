import { Button } from "@/ui/components/button";
import { DateInput } from "@/ui/components/date-input";
import { DialogFooter } from "@/ui/components/dialog";
import { SearchInput } from "@/ui/components/search-input";
import { Observer } from "mobx-react-lite";
import { DoctorSlotList } from "../components/doctor-slot-list";
import { useRescheduleAppointmentStore } from "./context";


function Header() {
    const store = useRescheduleAppointmentStore();
    return (<div className="px-4 py-2 flex flex-row items-center gap-4 border-b border-default">

        {/* Date Selector */}
        <Observer>
            {() => (
                <DateInput
                    id="reschedule-date-input"
                    value={store.appointmentDate}
                    onDateChange={(date) => store.setDate(date)}
                    placeholder="Select Date"
                    className="w-40"
                />
            )}
        </Observer>

        {/* Search Input */}
        <Observer>
            {() => (<SearchInput
                value={store.searchQuery}
                onTextChanged={(query) => store.changeSearchQuery(query)}
                placeholder="Search doctors by name, email or phone number"
                className="flex-1"
            />)}
        </Observer>

    </div>);
}


function Footer() {
    const store = useRescheduleAppointmentStore();
    return (
        <DialogFooter className="border-t border-default px-6 py-3">
            <Button
                variant="outline"
                onClick={() => store.onClose()}
            >
                Close
            </Button>
            <Observer>
                {() => (<Button
                    onClick={() => store.gotoConfirmStep()}
                    loading={store.rescheduleState.isLoading}
                    disabled={!store.canGoToConfirmStep}
                >
                    Review & Confirm
                </Button>)}
            </Observer>
        </DialogFooter>
    );
}

function Main({ className }: { className?: string } = {}) {
    const store = useRescheduleAppointmentStore();
    return (
        <DoctorSlotList
            containerClassName={className}
            isInit={() => store.slotsListState.isInit}
            isLoading={() => store.slotsListState.isLoading}
            isError={() => store.slotsListState.isError}
            isLoaded={() => store.slotsListState.isLoaded}
            getError={() => store.slotsListState.error}
            getItems={() => store.doctorList}
            onSlotSelect={(item, slot) => store.selectSlot(item, slot)}
            isSlotSelected={(item, slot) => store.isSelectedSlot(item, slot)}
            isDoctorSelected={(item) => store.isSelectedDoctor(item)}
            currentPage={() => store.currentPage}
            totalItems={() => {
                if (store.slotsListState.isLoaded) {
                    return store.slotsQueryRes.pageInfo.totalItems;
                }
                return 0;
            }}
            onPageChange={(page) => store.changePage(page)}
            pageSize={() => store.pageSize}
            onPageSizeChange={(s) => store.changePageSize(s)}
            onRetry={() => store.loadDoctors()}
        />
    );
}


export function RescheduleSlotListView() {
    return (<>
        <Header />
        <Main />
        <Footer />
    </>);
}