import { makeObservable, observable, computed, action } from "mobx";

export interface Patient {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    dateOfBirth: string;
    gender: 'male' | 'female' | 'other';
    address: {
        street: string;
        city: string;
        state: string;
        zipCode: string;
        country: string;
    };
    emergencyContact: {
        name: string;
        relationship: string;
        phone: string;
    };
    medicalInfo: {
        bloodType?: string;
        allergies: string[];
        medications: string[];
        chronicConditions: string[];
        insuranceProvider?: string;
        insuranceNumber?: string;
    };
    registrationDate: string;
    lastVisit?: string;
    totalVisits: number;
    status: 'active' | 'inactive' | 'deceased';
    profileImage?: string;
}

export type PatientFilter = 'all' | 'active' | 'inactive' | 'recent';

export class PatientsStore {
    patients: Patient[] = [];
    selectedFilter: PatientFilter = 'all';
    searchQuery: string = '';
    sortBy: 'name' | 'lastVisit' | 'registrationDate' | 'totalVisits' = 'name';
    sortOrder: 'asc' | 'desc' = 'asc';
    currentPage: number = 1;
    pageSize: number = 10;

    constructor() {
        makeObservable(this, {
            patients: observable,
            selectedFilter: observable,
            searchQuery: observable,
            sortBy: observable,
            sortOrder: observable,
            currentPage: observable,
            pageSize: observable,
            filteredPatients: computed,
            paginatedPatients: computed,
            totalPages: computed,
            patientStats: computed,
            recentPatients: computed,
            setFilter: action,
            setSearchQuery: action,
            setSort: action,
            setPage: action,
            setPageSize: action,
            loadPatients: action,
        });

        this.loadPatients();
    }

    get filteredPatients(): Patient[] {
        let filtered = this.patients;

        // Apply filter
        switch (this.selectedFilter) {
            case 'active':
                filtered = filtered.filter(p => p.status === 'active');
                break;
            case 'inactive':
                filtered = filtered.filter(p => p.status === 'inactive');
                break;
            case 'recent':
                const thirtyDaysAgo = new Date();
                thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
                filtered = filtered.filter(p => new Date(p.registrationDate) > thirtyDaysAgo);
                break;
            case 'all':
            default:
                break;
        }

        // Apply search
        if (this.searchQuery.trim()) {
            const query = this.searchQuery.toLowerCase();
            filtered = filtered.filter(patient =>
                `${patient.firstName} ${patient.lastName}`.toLowerCase().includes(query) ||
                patient.email.toLowerCase().includes(query) ||
                patient.phone.includes(query) ||
                patient.id.toLowerCase().includes(query)
            );
        }

        // Apply sorting
        filtered = filtered.slice().sort((a, b) => {
            let aValue: any, bValue: any;

            switch (this.sortBy) {
                case 'name':
                    aValue = `${a.firstName} ${a.lastName}`.toLowerCase();
                    bValue = `${b.firstName} ${b.lastName}`.toLowerCase();
                    break;
                case 'lastVisit':
                    aValue = a.lastVisit ? new Date(a.lastVisit).getTime() : 0;
                    bValue = b.lastVisit ? new Date(b.lastVisit).getTime() : 0;
                    break;
                case 'registrationDate':
                    aValue = new Date(a.registrationDate).getTime();
                    bValue = new Date(b.registrationDate).getTime();
                    break;
                case 'totalVisits':
                    aValue = a.totalVisits;
                    bValue = b.totalVisits;
                    break;
                default:
                    return 0;
            }

            if (aValue < bValue) return this.sortOrder === 'asc' ? -1 : 1;
            if (aValue > bValue) return this.sortOrder === 'asc' ? 1 : -1;
            return 0;
        });

        return filtered;
    }

    get paginatedPatients(): Patient[] {
        const startIndex = (this.currentPage - 1) * this.pageSize;
        const endIndex = startIndex + this.pageSize;
        return this.filteredPatients.slice(startIndex, endIndex);
    }

    get totalPages(): number {
        return Math.ceil(this.filteredPatients.length / this.pageSize);
    }

    get patientStats() {
        const total = this.patients.length;
        const active = this.patients.filter(p => p.status === 'active').length;
        const inactive = this.patients.filter(p => p.status === 'inactive').length;
        const recent = this.patients.filter(p => {
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
            return new Date(p.registrationDate) > thirtyDaysAgo;
        }).length;

        const totalVisits = this.patients.reduce((sum, p) => sum + p.totalVisits, 0);
        const avgVisits = total > 0 ? Math.round(totalVisits / total) : 0;

        return {
            total,
            active,
            inactive,
            recent,
            avgVisits,
            totalVisits
        };
    }

    get recentPatients(): Patient[] {
        return this.patients
            .filter(p => p.status === 'active')
            .slice()
            .sort((a, b) => new Date(b.registrationDate).getTime() - new Date(a.registrationDate).getTime())
            .slice(0, 5);
    }

    setFilter(filter: PatientFilter) {
        this.selectedFilter = filter;
    }

    setSearchQuery(query: string) {
        this.searchQuery = query;
    }

    setSort(sortBy: 'name' | 'lastVisit' | 'registrationDate' | 'totalVisits') {
        if (this.sortBy === sortBy) {
            this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
        } else {
            this.sortBy = sortBy;
            this.sortOrder = 'asc';
        }
    }

    setPage(page: number) {
        this.currentPage = page;
    }

    setPageSize(size: number) {
        this.pageSize = size;
        this.currentPage = 1; // Reset to first page when changing page size
    }

    loadPatients() {
        // Mock data
        const mockPatients: Patient[] = [
            {
                id: "P001",
                firstName: "John",
                lastName: "Doe",
                email: "john.doe@email.com",
                phone: "+1-555-0123",
                dateOfBirth: "1985-03-15",
                gender: "male",
                address: {
                    street: "123 Main St",
                    city: "New York",
                    state: "NY",
                    zipCode: "10001",
                    country: "USA"
                },
                emergencyContact: {
                    name: "Jane Doe",
                    relationship: "Wife",
                    phone: "+1-555-0124"
                },
                medicalInfo: {
                    bloodType: "O+",
                    allergies: ["Penicillin", "Peanuts"],
                    medications: ["Lisinopril 10mg"],
                    chronicConditions: ["Hypertension"],
                    insuranceProvider: "Blue Cross",
                    insuranceNumber: "BC123456789"
                },
                registrationDate: "2024-01-15",
                lastVisit: "2025-10-01",
                totalVisits: 12,
                status: "active"
            },
            {
                id: "P002",
                firstName: "Sarah",
                lastName: "Johnson",
                email: "sarah.j@email.com",
                phone: "+1-555-0125",
                dateOfBirth: "1990-07-22",
                gender: "female",
                address: {
                    street: "456 Oak Ave",
                    city: "Los Angeles",
                    state: "CA",
                    zipCode: "90210",
                    country: "USA"
                },
                emergencyContact: {
                    name: "Mike Johnson",
                    relationship: "Husband",
                    phone: "+1-555-0126"
                },
                medicalInfo: {
                    bloodType: "A-",
                    allergies: ["Shellfish"],
                    medications: ["Metformin 500mg"],
                    chronicConditions: ["Type 2 Diabetes"],
                    insuranceProvider: "Aetna",
                    insuranceNumber: "AE987654321"
                },
                registrationDate: "2024-03-10",
                lastVisit: "2025-09-28",
                totalVisits: 8,
                status: "active"
            },
            {
                id: "P003",
                firstName: "Michael",
                lastName: "Brown",
                email: "m.brown@email.com",
                phone: "+1-555-0127",
                dateOfBirth: "1978-11-08",
                gender: "male",
                address: {
                    street: "789 Pine St",
                    city: "Chicago",
                    state: "IL",
                    zipCode: "60601",
                    country: "USA"
                },
                emergencyContact: {
                    name: "Lisa Brown",
                    relationship: "Wife",
                    phone: "+1-555-0128"
                },
                medicalInfo: {
                    bloodType: "B+",
                    allergies: [],
                    medications: ["Atorvastatin 20mg", "Aspirin 81mg"],
                    chronicConditions: ["High Cholesterol", "Coronary Artery Disease"],
                    insuranceProvider: "United Healthcare",
                    insuranceNumber: "UH456789123"
                },
                registrationDate: "2023-08-20",
                lastVisit: "2025-09-15",
                totalVisits: 24,
                status: "active"
            },
            {
                id: "P004",
                firstName: "Emily",
                lastName: "Davis",
                email: "emily.davis@email.com",
                phone: "+1-555-0129",
                dateOfBirth: "1995-05-30",
                gender: "female",
                address: {
                    street: "321 Elm St",
                    city: "Houston",
                    state: "TX",
                    zipCode: "77001",
                    country: "USA"
                },
                emergencyContact: {
                    name: "Robert Davis",
                    relationship: "Father",
                    phone: "+1-555-0130"
                },
                medicalInfo: {
                    bloodType: "AB+",
                    allergies: ["Latex"],
                    medications: [],
                    chronicConditions: [],
                    insuranceProvider: "Cigna",
                    insuranceNumber: "CI789123456"
                },
                registrationDate: "2024-06-01",
                lastVisit: "2025-10-03",
                totalVisits: 3,
                status: "active"
            },
            {
                id: "P005",
                firstName: "David",
                lastName: "Wilson",
                email: "d.wilson@email.com",
                phone: "+1-555-0131",
                dateOfBirth: "1982-12-12",
                gender: "male",
                address: {
                    street: "654 Maple Ave",
                    city: "Phoenix",
                    state: "AZ",
                    zipCode: "85001",
                    country: "USA"
                },
                emergencyContact: {
                    name: "Maria Wilson",
                    relationship: "Sister",
                    phone: "+1-555-0132"
                },
                medicalInfo: {
                    bloodType: "O-",
                    allergies: ["Sulfa drugs"],
                    medications: ["Albuterol inhaler"],
                    chronicConditions: ["Asthma"],
                    insuranceProvider: "Humana",
                    insuranceNumber: "HU321654987"
                },
                registrationDate: "2023-11-15",
                lastVisit: "2025-08-20",
                totalVisits: 6,
                status: "inactive"
            }
        ];

        this.patients = mockPatients;
    }

    getPatientById(id: string): Patient | undefined {
        return this.patients.find(p => p.id === id);
    }

    updatePatientStatus(id: string, status: 'active' | 'inactive' | 'deceased') {
        const patient = this.patients.find(p => p.id === id);
        if (patient) {
            patient.status = status;
        }
    }
}