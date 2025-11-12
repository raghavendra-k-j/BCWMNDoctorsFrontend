import { formatDate } from "@/core/utils/date-fmt";
import type { PatientListItem } from "@/domain/patientmgmt/models/patient-list-item";
import { EasyAppErrorState } from "@/features/shared/components/states/easy-error-state";
import { ModelListFooter } from "@/features/shared/components/dialog-list/model-list-footer";
import { Avatar } from "@/ui/components/avatar";
import { Button } from "@/ui/components/button";
import { Center } from "@/ui/components/center";
import { SearchInput } from "@/ui/components/search-input";
import { Spinner } from "@/ui/components/spinner";
import { X } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { PatientLookupModalContext, usePatientLookupModalStore } from "./context";
import { PatientLookupModalStore } from "./store";

interface PatientLookupModalProps {
    onPatientSelect: (patient: PatientListItem) => void;
    onClose: () => void;
}

export function PatientLookupModal(props: PatientLookupModalProps) {
    const storeRef = useRef<PatientLookupModalStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new PatientLookupModalStore({
            onPatientSelect: props.onPatientSelect,
            onClose: props.onClose,
        });
    }

    return (
        <PatientLookupModalContext.Provider value={storeRef.current}>
            <PatientLookupModalContent />
        </PatientLookupModalContext.Provider>
    );
}

function PatientLookupModalContent() {
    const store = usePatientLookupModalStore();

    useEffect(() => {
        store.loadPatients();
    }, []);

    return (
        <div className="flex flex-col h-full">
            {/* Header */}
            <div className="px-6 py-4 border-b border-default">
                <div className="flex flex-row items-center justify-between mb-2">
                    <h1 className="text-lg font-bold">Select Patient</h1>
                    <Button
                        className="shadow-none"
                        variant="ghost"
                        size="icon"
                        onClick={() => store.onClose()}
                    >
                        <X />
                    </Button>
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
                                        currentPage={store.currentPage + 1} // Convert to 1-based for footer
                                        totalItems={store.totalItems}
                                        onPageChange={(page) => store.changePage(page - 1)} // Convert back to 0-based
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

                        return (
                            <Center className="flex-1">
                                <Spinner className="size-8" />
                            </Center>
                        );
                    }}
                </Observer>
            </div>
        </div>
    );
}

function PatientList() {
    const store = usePatientLookupModalStore();

    return (
        <div className="flex flex-col flex-1 overflow-y-auto">
            {store.patientsList.map((patient: PatientListItem, index: number) => (
                <PatientListItemComponent
                    key={patient.patientId}
                    patient={patient}
                    store={store}
                    isLast={index === store.patientsList.length - 1}
                />
            ))}
        </div>
    );
}

function PatientListItemComponent({
    patient,
    store,
    isLast
}: {
    patient: PatientListItem;
    store: PatientLookupModalStore;
    isLast: boolean;
}) {
    return (
        <div
            className={`px-6 py-3 hover:bg-neutral-50 cursor-pointer transition-colors ${
                !isLast ? 'border-b border-default' : ''
            }`}
            onClick={() => store.selectPatient(patient)}
        >
            <div className="flex items-start gap-3">
                <Avatar
                    id={patient.patientId.toString()}
                    name={patient.name}
                    sizeClass="w-8 h-8"
                    textSizeClass="text-sm"
                />
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-medium text-default truncate">
                            {patient.name}
                            <span className="text-sm text-secondary ml-1">
                                ({patient.age} years)
                            </span>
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
                                <span className="truncate">{patient.phone}</span>
                            </div>
                        )}

                        <div>
                            <span className="truncate">Hospital No: {patient.hospitalNo}</span>
                        </div>

                        {patient.dob && (
                            <div>
                                <span className="truncate">DOB: {formatDate(patient.dob)}</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}