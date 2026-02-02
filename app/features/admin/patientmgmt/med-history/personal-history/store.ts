import { makeObservable, observable, action, runInAction } from "mobx";
import type { JsonObject } from '@/core/types/json';
import { logger } from '@/core/utils/logger';
import {
    PersonalHistoryService,
    type MedicalHistoryMasterItem,
    type MedicalHistoryDataPayload,
    type MedicalHistoryDataItem
} from './services/personal-history-service';

export interface HabitEntry {
    medicalHistoryMasterId: number;
    medicalHistoryDataId?: number;
    habit: string;
    type: "yesno";
    status: "No" | "Yes";
    duration: string;
    notes: string;
    displayOrder: number;
}

export interface SavedPersonalHistory {
    id: string;
    date: Date;
    habits: HabitEntry[];
}

export class PersonalHistoryStore {
    habits: HabitEntry[] = [];
    activeTab: "ADD" | "LIST" = "ADD";
    savedRecords: SavedPersonalHistory[] = [];
    isSaving: boolean = false;
    newHabitName: string = "";
    duplicateError: string = "";
    isLoading: boolean = false;
    loadError: string | null = null;

    patientId: string | number = ""; // ✅ Changed to string | number with empty default
    facilityId: number = 1;
    branchId: number = 0;
    visitId: number = 1;
    visitType: string = 'Pers';

    editingRecordId: string | null = null;

    private noPersonalHistoryEntry: MedicalHistoryMasterItem | null = null;

    constructor() {
        makeObservable(this, {
            habits: observable,
            activeTab: observable,
            savedRecords: observable,
            isSaving: observable,
            newHabitName: observable,
            duplicateError: observable,
            isLoading: observable,
            loadError: observable,
            patientId: observable,
            facilityId: observable,
            branchId: observable,
            editingRecordId: observable,
            updateHabitStatus: action,
            updateHabitDuration: action,
            updateHabitNotes: action,
            setActiveTab: action,
            savePersonalHistory: action,
            setNewHabitName: action,
            addCustomHabit: action,
            clearForm: action,
            loadRecordForEditing: action,
        });
    }

    async loadMasterData() {
        runInAction(() => {
            this.isLoading = true;
            this.loadError = null;
        });

        const result = await PersonalHistoryService.getMasterData();

        runInAction(() => {
            if (result.isData()) {
                const masterData = result.getData();
                this.initializeHabitsFromAPI(masterData);
            } else {
                this.loadError = result.getError().message;
                logger.error("[PersonalHistoryStore] Failed to load master data:", this.loadError);
            }
            this.isLoading = false;
        });
    }

    private initializeHabitsFromAPI(masterData: MedicalHistoryMasterItem[]) {
        this.noPersonalHistoryEntry = masterData.find(
            item => item.name.toLowerCase() === "no personal history"
        ) || null;

        const actualHabits = masterData.filter(
            item => item.name.toLowerCase() !== "no personal history"
        );

        const sortedData = [...actualHabits].sort((a, b) => a.displayOrder - b.displayOrder);

        const habitMap = new Map<number, HabitEntry>();

        sortedData.forEach(item => {
            if (habitMap.has(item.medicalHistoryMasterId)) {
                return;
            }

            habitMap.set(item.medicalHistoryMasterId, {
                medicalHistoryMasterId: item.medicalHistoryMasterId,
                medicalHistoryDataId: undefined,
                habit: item.name,
                type: "yesno",
                status: "No",
                duration: "",
                notes: "",
                displayOrder: item.displayOrder
            });
        });

        this.habits = Array.from(habitMap.values());

        logger.debug("[PersonalHistoryStore] Initialized habits from API:", this.habits.length, "unique habits");
    }

    async loadPatientData() {
        if (!this.patientId || this.patientId === "") {
            logger.warn("[PersonalHistoryStore] Cannot load patient data: invalid patientId");
            return;
        }

        runInAction(() => {
            this.isLoading = true;
        });


        const result = await PersonalHistoryService.getPatientData(this.patientId, this.visitId, this.visitType);

        runInAction(() => {
            if (result.isData()) {
                const patientData = result.getData();

                if (patientData.length > 0) {
                    const recordsMap = new Map<string, any[]>();

                    patientData.forEach(item => {
                        const timestamp = item.updatedAt || item.createdAt;
                        if (!recordsMap.has(timestamp)) {
                            recordsMap.set(timestamp, []);
                        }
                        recordsMap.get(timestamp)!.push(item);
                    });

                    const sortedEntries = Array.from(recordsMap.entries()).sort((a, b) => {
                        return new Date(b[0]).getTime() - new Date(a[0]).getTime();
                    });

                    this.savedRecords = sortedEntries.map(([timestamp, items]) => {
                        return {
                            id: timestamp,
                            date: new Date(timestamp),
                            habits: items
                                .filter(item => item.medicalHistoryMasterId !== this.noPersonalHistoryEntry?.medicalHistoryMasterId)
                                .map(item => {
                                    const masterItem = this.habits.find(
                                        h => h.medicalHistoryMasterId === item.medicalHistoryMasterId
                                    );

                                    // ✅ FIX: Sanitize duration when loading
                                    const cleanDuration = this.sanitizeDuration(item.meddSince || "");

                                    return {
                                        medicalHistoryMasterId: item.medicalHistoryMasterId,
                                        medicalHistoryDataId: item.medicalHistoryDataId,
                                        habit: masterItem?.habit || "Unknown",
                                        type: "yesno" as const,
                                        status: item.meddSelectedOption === "Yes" ? "Yes" : "No",
                                        duration: cleanDuration,  // ✅ Use cleaned duration
                                        notes: item.meddNotes || "",
                                        displayOrder: masterItem?.displayOrder || 999
                                    };
                                })
                        };
                    });

                    logger.info("[PersonalHistoryStore] Loaded patient data from backend:", this.savedRecords.length, "records");
                } else {
                    logger.info("[PersonalHistoryStore] No patient data found in backend");
                }
            } else {
                logger.warn("[PersonalHistoryStore] Failed to load patient data:", result.getError().message);
                logger.info("[PersonalHistoryStore] Keeping existing records:", this.savedRecords.length);
            }
            this.isLoading = false;
        });
    }
    // In personal-history-store.ts

    loadRecordForEditing(record: SavedPersonalHistory) {
        this.editingRecordId = record.id;

        this.habits.forEach(habit => {
            habit.status = "No";
            habit.duration = "";
            habit.notes = "";
            habit.medicalHistoryDataId = undefined;
        });

        record.habits.forEach(savedHabit => {
            const habitIndex = this.habits.findIndex(
                h => h.medicalHistoryMasterId === savedHabit.medicalHistoryMasterId
            );

            if (habitIndex !== -1) {
                // ✅ FIX: Clean up duration field - convert dates to empty string
                const cleanDuration = this.sanitizeDuration(savedHabit.duration);

                this.habits[habitIndex] = {
                    ...savedHabit,
                    duration: cleanDuration  // ✅ Use cleaned duration
                };
            } else {
                const cleanDuration = this.sanitizeDuration(savedHabit.duration);
                this.habits.push({
                    ...savedHabit,
                    duration: cleanDuration  // ✅ Use cleaned duration
                });
            }
        });

        this.activeTab = "ADD";

        logger.debug("[PersonalHistoryStore] Loaded record for editing:", record.id);
    }

    // ✅ ADD THIS NEW METHOD
    private sanitizeDuration(duration: string): string {
        if (!duration) return "";

        // Check if it looks like a date (YYYY-MM-DD format)
        const datePattern = /^\d{4}-\d{2}-\d{2}$/;
        if (datePattern.test(duration)) {
            logger.warn("[PersonalHistoryStore] Found date in duration field, clearing:", duration);
            return ""; // Clear date values
        }

        return duration;
    }

    updateHabitStatus(index: number, status: "No" | "Yes") {
        this.habits[index].status = status;

        if (status === "No") {
            this.habits[index].duration = "";
            this.habits[index].notes = "";
        }
    }

    updateHabitDuration(index: number, value: string) {
        this.habits[index].duration = value;
    }

    updateHabitNotes(index: number, value: string) {
        this.habits[index].notes = value;
    }

    setActiveTab(tab: "ADD" | "LIST") {
        this.activeTab = tab;
    }

    async savePersonalHistory() {
        this.isSaving = true;

        try {
            const activeHabits = this.habits.filter(h => h.status === "Yes");

            if (activeHabits.length === 0) {
                logger.warn("[PersonalHistoryStore] No active habits to save");
                runInAction(() => {
                    this.loadError = "Please select at least one habit";
                });
                return false;
            }

            // ✅ FIXED: Only set isEditing if we have BOTH editingRecordId AND the record exists with valid medicalHistoryDataId
            const isEditing = this.editingRecordId !== null &&
                activeHabits.some(h => h.medicalHistoryDataId && h.medicalHistoryDataId > 0);

            logger.info('[PersonalHistoryStore] Save mode:', isEditing ? 'UPDATE' : 'CREATE');

            const backendPayload: MedicalHistoryDataPayload[] = activeHabits.map(h => {
                return {
                    medicalHistoryDataId: h.medicalHistoryDataId || 0,
                    facilityId: this.facilityId,
                    branchId: this.branchId,
                    patientId: this.patientId,
                    visitId: this.visitId,
                    visitType: this.visitType,
                    medicalHistoryMasterId: h.medicalHistoryMasterId,
                    meddSelectedOption: h.status,
                    meddSince: h.duration || "",
                    meddIsRisk: false,
                    meddNotes: h.notes || "",
                    meddPlanOfManagement: "",
                    meddComments: ""
                };
            });

            // ✅ Log the payload to debug
            logger.debug('[PersonalHistoryStore] Payload:', backendPayload);

            let result;
            if (isEditing) {
                logger.info('[PersonalHistoryStore] Calling UPDATE API');
                result = await PersonalHistoryService.update(
                    this.patientId,
                    this.visitId,
                    this.visitType,
                    backendPayload
                );
            } else {
                logger.info('[PersonalHistoryStore] Calling SAVE API');
                result = await PersonalHistoryService.save(backendPayload);
            }

            if (result.isError()) {
                throw new Error(result.getError().message);
            }

            const saveResponse = result.getData();

            runInAction(() => {
                this.loadError = null;
                this.editingRecordId = null;
            });

            if (Array.isArray(saveResponse) && saveResponse.length > 0) {
                const mappedHabits: HabitEntry[] = saveResponse
                    .map((responseItem: any, index: number) => {
                        const originalHabit = activeHabits[index];

                        if (!originalHabit) {
                            return null;
                        }

                        return {
                            medicalHistoryMasterId: originalHabit.medicalHistoryMasterId,
                            medicalHistoryDataId: responseItem.medicalHistoryDataId,
                            habit: originalHabit.habit,
                            type: "yesno" as const,
                            status: responseItem.meddSelectedOption === "Yes" ? "Yes" : "No",
                            duration: responseItem.meddSince || originalHabit.duration || "",
                            notes: responseItem.meddNotes || originalHabit.notes || "",
                            displayOrder: originalHabit.displayOrder
                        };
                    })
                    .filter((item): item is HabitEntry => item !== null);

                if (mappedHabits.length > 0) {
                    const savedRecord: SavedPersonalHistory = {
                        id: saveResponse[0].medicalHistoryDataId?.toString() || Date.now().toString(),
                        date: new Date(),
                        habits: mappedHabits
                    };

                    runInAction(() => {
                        if (isEditing && this.editingRecordId) {
                            const recordIndex = this.savedRecords.findIndex(r => r.id === this.editingRecordId);
                            if (recordIndex !== -1) {
                                this.savedRecords[recordIndex] = savedRecord;
                            } else {
                                this.savedRecords.unshift(savedRecord);
                            }
                        } else {
                            this.savedRecords.unshift(savedRecord);
                        }
                    });
                }
            }

            runInAction(() => {
                this.habits.forEach(habit => {
                    habit.status = "No";
                    habit.duration = "";
                    habit.notes = "";
                    habit.medicalHistoryDataId = undefined;
                });

                this.newHabitName = "";
                this.duplicateError = "";
                this.editingRecordId = null;

                this.setActiveTab("LIST");
            });

            return true;

        } catch (error) {
            logger.error("[PersonalHistoryStore] Failed to save:", error);
            runInAction(() => {
                this.loadError = error instanceof Error ? error.message : "Failed to save";
            });
            return false;
        } finally {
            runInAction(() => {
                this.isSaving = false;
            });
        }
    }

    async resetForm() {
        runInAction(() => {
            this.habits.forEach(habit => {
                habit.status = "No";
                habit.duration = "";
                habit.notes = "";
                habit.medicalHistoryDataId = undefined;
            });

            this.newHabitName = "";
            this.duplicateError = "";
            this.editingRecordId = null;
        });
    }

    async clearForm() {
        await this.resetForm();
    }

    deleteSavedRecord(id: string) {
        this.savedRecords = this.savedRecords.filter(r => r.id !== id);
    }

    setNewHabitName(name: string) {
        this.newHabitName = name;
        if (this.duplicateError) {
            this.duplicateError = "";
        }
    }

    addCustomHabit() {
        if (this.newHabitName.trim()) {
            const existingHabit = this.habits.find(
                h => h.habit.toLowerCase() === this.newHabitName.trim().toLowerCase()
            );

            if (existingHabit) {
                this.duplicateError = `"${existingHabit.habit}" is already in the list`;
                setTimeout(() => {
                    this.duplicateError = "";
                }, 3000);
                return false;
            }

            const newHabit: HabitEntry = {
                medicalHistoryMasterId: 0,
                medicalHistoryDataId: undefined,
                habit: this.newHabitName.trim(),
                type: "yesno",
                status: "No",
                duration: "",
                notes: "",
                displayOrder: 999
            };
            this.habits.push(newHabit);
            this.newHabitName = "";
            this.duplicateError = "";
            return true;
        }
        return false;
    }

    getTranscriptionPrompt(): string {
        const habitsDescription = this.habits
            .map(item => `- ${item.habit}: "Yes" or "No"`)
            .join('\n');

        return `You are a medical form-filling assistant. The user will describe their personal habits and lifestyle. Extract the relevant habits from their speech.

Available habits:
${habitsDescription}

For each habit mentioned, extract:
- habit: The habit name (must match one from the list above)
- status: "Yes" or "No" (does the patient have this habit?)
- duration: Duration or frequency (e.g., "5 years", "daily", "occasionally")
- notes: Any additional notes mentioned

Return ONLY a valid JSON object with this structure:
{
    "habits": {
        "<habit_name>": {
            "status": "Yes" | "No",
            "duration": "<duration or frequency>",
            "notes": "<any notes>"
        }
    }
}`;
    }

    handleTranscriptionData(data: JsonObject): void {
        logger.debug("[PersonalHistoryStore] Received transcription data:", data);

        const habits = data.habits as JsonObject | undefined;
        if (!habits || typeof habits !== 'object') {
            logger.warn("[PersonalHistoryStore] No habits found in transcription data");
            return;
        }

        runInAction(() => {
            for (const [habitName, habitData] of Object.entries(habits)) {
                if (!habitData || typeof habitData !== 'object') continue;

                const habitIndex = this.habits.findIndex(
                    h => h.habit.toLowerCase() === habitName.toLowerCase()
                );

                if (habitIndex === -1) {
                    logger.warn(`[PersonalHistoryStore] Unknown habit: ${habitName}`);
                    continue;
                }

                const hab = habitData as JsonObject;
                const habit = this.habits[habitIndex];

                if (hab.status === 'Yes' || hab.status === 'No') {
                    habit.status = hab.status;
                }

                if (habit.status === 'Yes') {
                    if (hab.duration && typeof hab.duration === 'string') {
                        habit.duration = hab.duration;
                    }
                    if (hab.notes && typeof hab.notes === 'string') {
                        habit.notes = hab.notes;
                    }
                }
            }
        });
    }

    async mount(
        patientId: string | number,
        facilityId: number = 1,
        branchId: number = 0,
        visitId: number = 1,
        visitType: string = 'Pers'
    ) {
        this.patientId = patientId;
        this.facilityId = facilityId;
        this.branchId = branchId;
        this.visitId = visitId;
        this.visitType = visitType;

        // Only load master data if not already loaded (preserves state for cached stores e.g. Gynae mode)
        if (this.habits.length === 0) {
            await this.loadMasterData();
        }
    }

    unmount() {
        // Nothing to do on unmount
    }
}