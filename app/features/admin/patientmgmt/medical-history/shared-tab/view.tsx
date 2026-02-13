import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { MedicalHistoryCategory } from "../domain/models/medical-history-master";
import type { MedicalHistoryEditable } from "../medical-history-editable";
import { useMedicalHistoryStore } from "../store";
import { Checkbox, Select, TextArea, TextInput } from "./components";
import { SharedMedicalHistoryContext, SharedMedicalHistoryStore, useSharedMedicalHistoryStore } from "./store";
import { MhTable, MhTbody, MhTd, MhTh, MhThead, MhTr } from "./table";


//#region Main Component
export default function SharedMedicalHistoryView({ category }: { category: MedicalHistoryCategory }) {
    const medicalHistoryStore = useMedicalHistoryStore();
    const store = useMemo(() => new SharedMedicalHistoryStore({
        medicalHistoryStore,
        category
    }), [medicalHistoryStore, category]);

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    return (
        <SharedMedicalHistoryContext.Provider value={store}>
            <SharedMedicalHistoryTable />
        </SharedMedicalHistoryContext.Provider>
    );
}
//#endregion


function SharedMedicalHistoryTableHeader() {
    return (
        <MhThead>
            <MhTr className="bg-gray-100">
                <MhTh>Condition</MhTh>
                <MhTh>Options</MhTh>
                <MhTh>Since</MhTh>
                <MhTh>Notes</MhTh>
                <MhTh>Risk</MhTh>
                <MhTh>Plan of Management</MhTh>
            </MhTr>
        </MhThead>
    );
}

function SharedMedicalHistoryTableRow({ item }: { item: MedicalHistoryEditable }) {
    return (
        <Observer>
            {() => (
                <MhTr key={item.medicalHistoryMasterId} className={item.isSelected ? "bg-yellow-50/80" : ""}>
                    <MhTd>
                        {item.name}
                    </MhTd>
                    <MhTd>
                        <Observer>
                            {() => {
                                const isMultiSelect = item.inputType === "Multi Select";
                                return (
                                    <Select
                                        options={item.options}
                                        value={isMultiSelect ? item.selectedOptions : (item.selectedOptions[0] ?? "")}
                                        onChange={(value) => item.setSelectedOptions(value)}
                                        placeholder={isMultiSelect ? "Select options" : "Select option"}
                                        multiple={isMultiSelect}
                                    />
                                );
                            }}
                        </Observer>
                    </MhTd>
                    <MhTd>
                        <Observer>
                            {() => (<TextInput
                                value={item.since}
                                onChange={(value) => item.setSince(value)}
                                placeholder="Since"
                                disabled={!item.isSelected}
                            />)}
                        </Observer>
                    </MhTd>
                    <MhTd>
                        <Observer>
                            {() => (<TextArea
                                value={item.notes}
                                onChange={(value) => item.setNotes(value)}
                                placeholder="Notes"
                                minRows={1}
                                disabled={!item.isSelected}
                            />)}
                        </Observer>
                    </MhTd>
                    <MhTd>
                        <Observer>
                            {() => (
                                <div className="flex items-center justify-center h-full w-full">
                                    <Checkbox
                                        checked={item.isRisk.isTrue}
                                        onChange={() => item.toggleRisk()}
                                        disabled={!item.isSelected}
                                    />
                                </div>
                            )}
                        </Observer>
                    </MhTd>
                    <MhTd>
                        <Observer>
                            {() => (<TextArea
                                value={item.planOfManagement}
                                onChange={(value) => item.setPlanOfManagement(value)}
                                placeholder="Plan of management"
                                minRows={1}
                                disabled={!item.isSelected}
                            />)}
                        </Observer>
                    </MhTd>
                </MhTr>
            )}
        </Observer>
    );
}


function SharedMedicalHistoryTable() {
    const store = useSharedMedicalHistoryStore();
    return (
        <MhTable>
            <SharedMedicalHistoryTableHeader />
            <Observer>
                {() => (<MhTbody>
                    {store.initDataState.isLoaded && store.editableData.map((item) => (
                        <SharedMedicalHistoryTableRow key={item.medicalHistoryMasterId} item={item} />
                    ))}
                </MhTbody>)}
            </Observer>
        </MhTable>
    );
}