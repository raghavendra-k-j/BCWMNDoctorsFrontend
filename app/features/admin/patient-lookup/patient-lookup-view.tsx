import { PatientLookupItem } from "@/domain/patientmgmt/models/patient-lookup-item";
import { calculateAge } from "@/domain/common/utils/calender-util";
import { EasyAppErrorState } from "@/features/shared/components/states/easy-error-state";
import { ModelListFooter } from "@/features/shared/components/navigation/admin-model-list-footer";
import { Avatar } from "@/ui/components/avatar";
import { Button } from "@/ui/components/button";
import { Center } from "@/ui/components/center";
import { SearchInput } from "@/ui/components/search-input";
import { Spinner } from "@/ui/components/spinner";
import { X } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { PatientLookupContext, usePatientLookupStore } from "./patient-lookup-context";
import { PatientLookupStore } from "./patient-lookup-store";

interface PatientLookupListProps {
    onPatientSelect: (patient: PatientLookupItem) => void;
    onClose: () => void;
}

export function PatientLookupList(props: PatientLookupListProps) {
    const storeRef = useRef<PatientLookupStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new PatientLookupStore({
            onPatientSelect: props.onPatientSelect,
            onClose: props.onClose,
        });
    }
    return (
        <PatientLookupContext.Provider value={storeRef.current}>
            <PatientLookupContent />
        </PatientLookupContext.Provider>
    );
}

function PatientLookupContent() {
    const store = usePatientLookupStore();
    useEffect(() => {
        store.loadPatients();
    }, []);

    return (
        <div className="flex flex-col h-full">

            {/* Header */}
            <div className="px-6 py-4 border-b border-default flex-col items-center justify-between">
                <div className="flex flex-row items-center justify-between mb-2">
                    <h1 className="text-lg font-bold">Select Patient</h1>
                    <Button className="shadow-none" variant="ghost" size="icon" onClick={() => store.onClose()}><X /></Button>
                </div>
                <SearchInput
                    value={store.searchQuery}
                    onTextChanged={(text) => store.changeSearchQuery(text)}
                    placeholder="Search by patient ID, name, email, mobile number"
                />
            </div>

            {/* Body */}
            <div className="flex flex-col flex-1 overflow-hidden">
                <Observer>
                    {() => {
                        if (store.patientsListState.isLoaded) {
                            return (
                                <>
                                    <PatientList />
                                    <ModelListFooter
                                        currentPage={store.currentPage}
                                        totalItems={store.patientsQueryRes.pageInfo.totalItems}
                                        onPageChange={(page) => store.changePage(page)}
                                    />
                                </>
                            );
                        }
                        if (store.patientsListState.error) {
                            return (
                                <div className="px-6 py-4">
                                    <EasyAppErrorState error={store.patientsListState.error} />
                                </div>
                            );
                        }
                        return (<Center className="flex-1">
                            <Spinner className="size-8" />
                        </Center>);
                    }}
                </Observer>
            </div>
        </div>
    );
}


function PatientList() {
    const store = usePatientLookupStore();
    return (
        <div className="flex flex-col flex-1 overflow-y-auto">
            {store.patientsList.map((patient: PatientLookupItem, index: number) => (
                <PatientListItem
                    key={patient.id}
                    patient={patient}
                    store={store}
                    isLast={index === store.patientsList.length - 1}
                />
            ))}
        </div>
    );
}

function PatientListItem({ patient, store, isLast }: { patient: PatientLookupItem; store: PatientLookupStore; isLast: boolean }) {
    const age = patient.dateOfBirth
        ? calculateAge(patient.dateOfBirth)
        : null;

    return (
        <div
            className={`px-6 py-3 hover:bg-neutral-50 cursor-pointer transition-colors ${!isLast ? 'border-b border-default' : ''}`}
            onClick={() => store.onPatientSelect(patient)}
        >
            <div className="flex items-start gap-3">
                <Avatar
                    id={patient.id.toString()}
                    name={patient.fullName}
                    sizeClass="w-8 h-8"
                    textSizeClass="text-sm"
                />
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-medium text-default truncate">
                            {patient.fullName}
                            {age && (
                                <span className="text-sm text-secondary ml-1">
                                    ({age} years)
                                </span>
                            )}
                        </h3>
                    </div>
                    <div className="space-y-1 text-xs text-secondary">
                        {patient.email && (
                            <div>
                                <span className="truncate">{patient.email}</span>
                            </div>
                        )}

                        {patient.phone && (
                            <div>
                                <span className="truncate">{patient.phone.number}</span>
                            </div>
                        )}

                        {patient.address && (
                            <div>
                                <span className="line-clamp-3 wrap-break-word">{patient.address}</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
