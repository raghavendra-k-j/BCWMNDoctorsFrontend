import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { Checkbox, Select, TextArea, TextInput } from ".";
import type { MedicalHistoryEditable } from "../medical-history-editable";
import { useMedicalHistoryStore } from "../store";
import { SharedMedicalHistoryContext, SharedMedicalHistoryStore, useSharedMedicalHistoryStore } from "./store";
import { MedicalHistoryCategory } from "../domain/models/medical-history-master";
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


function OptionsCell({ inputType, options }: { inputType: string; options: string[] }) {
    return (
        <Select
            options={options}
            value={inputType === "Multi Select" ? [] : ""}
            onChange={() => { }}
            placeholder={inputType === "Multi Select" ? "Select options" : "Select option"}
            multiple={inputType === "Multi Select"} />
    );
}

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
        <MhTr key={item.medicalHistoryMasterId}>
            <MhTd>
                <TextInput
                    value=""
                    onChange={() => { }}
                    placeholder="Enter condition" />
            </MhTd>
            <MhTd>
                <OptionsCell
                    inputType={item.inputType}
                    options={item.options}
                />
            </MhTd>
            <MhTd>
                <TextInput
                    value=""
                    onChange={() => { }}
                    placeholder="Since" />
            </MhTd>
            <MhTd>
                <TextArea
                    value=""
                    onChange={() => { }}
                    placeholder="Notes"
                    rows={2} />
            </MhTd>
            <MhTd>
                <Observer>
                    {() => (<Checkbox
                        checked={item.isRisk.isTrue}
                        onChange={() => item.toggleRisk()}
                    />)}
                </Observer>
            </MhTd>
            <MhTd>
                <TextArea
                    value=""
                    onChange={() => { }}
                    placeholder="Plan of management"
                    rows={2} />
            </MhTd>
        </MhTr>
    );
}

function SharedMedicalHistoryTable() {
    const store = useSharedMedicalHistoryStore();
    return (
        <MhTable>
            <SharedMedicalHistoryTableHeader />
            <MhTbody>
                {store.initDataState.isLoaded && store.editableData.map((item) => (
                    <SharedMedicalHistoryTableRow key={item.medicalHistoryMasterId} item={item} />
                ))}
            </MhTbody>
        </MhTable>
    );
}