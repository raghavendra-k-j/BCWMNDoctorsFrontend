import { AppError } from "@/core/error/app-error";
import { ResEither } from "@/core/utils/res-either";
import { PatientsLookupReq, PatientsLookupRes } from "../models/lookup-patient-models";
import { PatientLookupItem } from "../models/patient-lookup-item";
import { PhoneNumber } from "../../common/models/phone-number";
import { PageInfo } from "../../common/models/page-info";
import type { FacilityId } from "../../common/types/facility-id";
import type { PatientId } from "../../common/types/patient-id";

const SAMPLE_PATIENTS: PatientLookupItem[] = [
    new PatientLookupItem({
        id: 1 as PatientId,
        facilityId: 1 as FacilityId,
        fullName: "Amit Sharma",
        dateOfBirth: new Date("1985-05-15"),
        phone: new PhoneNumber({ number: "9876543210" }),
        email: "amit.sharma@example.com",
        address: "123 Main St, City, State"
    }),
    new PatientLookupItem({
        id: 2 as PatientId,
        facilityId: 1 as FacilityId,
        fullName: "Priya Patel",
        dateOfBirth: new Date("1990-08-22"),
        phone: new PhoneNumber({ number: "9876543211" }),
        email: "priya.patel@example.com",
        address: "456 Oak Ave, City, State"
    }),
    new PatientLookupItem({
        id: 3 as PatientId,
        facilityId: 1 as FacilityId,
        fullName: "Rajesh Kumar",
        dateOfBirth: new Date("1978-12-10"),
        phone: new PhoneNumber({ number: "9876543212" }),
        email: "rajesh.kumar@example.com",
        address: "789 Pine Rd, City, State"
    }),
    new PatientLookupItem({
        id: 4 as PatientId,
        facilityId: 1 as FacilityId,
        fullName: "Sunita Singh",
        dateOfBirth: new Date("1982-03-05"),
        phone: new PhoneNumber({ number: "9876543213" }),
        email: "sunita.singh@example.com",
        address: "321 Elm St, City, State"
    }),
    new PatientLookupItem({
        id: 5 as PatientId,
        facilityId: 1 as FacilityId,
        fullName: "Vikram Joshi",
        dateOfBirth: new Date("1995-11-30"),
        phone: new PhoneNumber({ number: "9876543214" }),
        email: "vikram.joshi@example.com",
        address: "654 Maple Ln, City, State"
    }),
    new PatientLookupItem({
        id: 6 as PatientId,
        facilityId: 1 as FacilityId,
        fullName: "Anjali Gupta",
        dateOfBirth: new Date("1988-07-18"),
        phone: new PhoneNumber({ number: "9876543215" }),
        email: "anjali.gupta@example.com",
        address: "987 Cedar Blvd, City, State"
    }),
    new PatientLookupItem({
        id: 7 as PatientId,
        facilityId: 1 as FacilityId,
        fullName: "Suresh Reddy",
        dateOfBirth: new Date("1975-09-25"),
        phone: new PhoneNumber({ number: "9876543216" }),
        email: "suresh.reddy@example.com",
        address: "147 Birch Ave, City, State"
    }),
    new PatientLookupItem({
        id: 8 as PatientId,
        facilityId: 1 as FacilityId,
        fullName: "Meera Iyer",
        dateOfBirth: new Date("1992-01-12"),
        phone: new PhoneNumber({ number: "9876543217" }),
        email: "meera.iyer@example.com",
        address: "258 Spruce St, City, State"
    }),
    new PatientLookupItem({
        id: 9 as PatientId,
        facilityId: 1 as FacilityId,
        fullName: "Karan Bansal",
        dateOfBirth: new Date("1980-06-08"),
        phone: new PhoneNumber({ number: "9876543218" }),
        email: "karan.bansal@example.com",
        address: "369 Willow Rd, City, State"
    }),
    new PatientLookupItem({
        id: 10 as PatientId,
        facilityId: 1 as FacilityId,
        fullName: "Ritu Kapoor",
        dateOfBirth: new Date("1987-04-20"),
        phone: new PhoneNumber({ number: "9876543219" }),
        email: "ritu.kapoor@example.com",
        address: "741 Poplar Ln, City, State"
    })
];

export async function lookupPatients(req: PatientsLookupReq): Promise<ResEither<AppError, PatientsLookupRes>> {
    try {
        await new Promise(resolve => setTimeout(resolve, 1000));
        let filteredPatients = SAMPLE_PATIENTS;
        if (req.searchQuery) {
            const query = req.searchQuery.toLowerCase();
            filteredPatients = SAMPLE_PATIENTS.filter(patient =>
                patient.fullName.toLowerCase().includes(query) ||
                (patient.email && patient.email.toLowerCase().includes(query)) ||
                (patient.phone && patient.phone.number.includes(query))
            );
        }
        const totalItems = filteredPatients.length;
        const pageInfo = new PageInfo({
            totalItems,
            pageSize: totalItems,
            currentPage: 1
        });
        const result = new PatientsLookupRes({
            items: filteredPatients,
            pageInfo
        });
        return ResEither.data(result);
    }
    catch (error) {
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}