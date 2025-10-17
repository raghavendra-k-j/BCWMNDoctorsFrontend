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
        email: "amit.sharma85@gmail.com",
        address: "No. 123, 4th Cross, 2nd Main Road, Rajajinagar, Bangalore - 560010, Karnataka, India"
    }),
    new PatientLookupItem({
        id: 2 as PatientId,
        facilityId: 1 as FacilityId,
        fullName: "Priya Patel",
        dateOfBirth: new Date("1990-08-22"),
        phone: new PhoneNumber({ number: "8765432109" }),
        email: "priya.patel1990@yahoo.com",
        address: "Flat No. 5B, Building A, Brigade Garden Apartments, Whitefield, Bangalore - 560066, Karnataka, India"
    }),
    new PatientLookupItem({
        id: 3 as PatientId,
        facilityId: 1 as FacilityId,
        fullName: "Rajesh Kumar",
        dateOfBirth: new Date("1978-12-10"),
        phone: new PhoneNumber({ number: "7654321098" }),
        email: "rajesh.kumar78@outlook.com",
        address: "Door No. 45, 1st Floor, Above SBI Bank, Commercial Street, Bangalore - 560001, Karnataka, India"
    }),
    new PatientLookupItem({
        id: 4 as PatientId,
        facilityId: 1 as FacilityId,
        fullName: "Sunita Singh",
        dateOfBirth: new Date("1982-03-05"),
        phone: new PhoneNumber({ number: "6543210987" }),
        email: "sunita.singh82@rediffmail.com",
        address: "Plot No. 78, 3rd Cross, 5th Main, Koramangala 4th Block, Bangalore - 560034, Karnataka, India"
    }),
    new PatientLookupItem({
        id: 5 as PatientId,
        facilityId: 1 as FacilityId,
        fullName: "Vikram Joshi",
        dateOfBirth: new Date("1995-11-30"),
        phone: new PhoneNumber({ number: "9432109876" }),
        email: "vikram.joshi95@gmail.com",
        address: "Villa No. 12, Prestige Shantiniketan, Whitefield Main Road, Bangalore - 560066, Karnataka, India"
    }),
    new PatientLookupItem({
        id: 6 as PatientId,
        facilityId: 1 as FacilityId,
        fullName: "Anjali Gupta",
        dateOfBirth: new Date("1988-07-18"),
        phone: new PhoneNumber({ number: "8321098765" }),
        email: "anjali.gupta88@icloud.com",
        address: "No. 234/A, 2nd Floor, 8th Cross, Malleswaram, Bangalore - 560003, Karnataka, India"
    }),
    new PatientLookupItem({
        id: 7 as PatientId,
        facilityId: 1 as FacilityId,
        fullName: "Suresh Reddy",
        dateOfBirth: new Date("1975-09-25"),
        phone: new PhoneNumber({ number: "7210987654" }),
        email: "suresh.reddy75@ymail.com",
        address: "Survey No. 156, Near Big Bazaar, Jayanagar 4th Block, Bangalore - 560011, Karnataka, India"
    }),
    new PatientLookupItem({
        id: 8 as PatientId,
        facilityId: 1 as FacilityId,
        fullName: "Meera Iyer",
        dateOfBirth: new Date("1992-01-12"),
        phone: new PhoneNumber({ number: "6109876543" }),
        email: "meera.iyer92@gmail.com",
        address: "Flat 301, Tower B, Mantri Serenity Apartments, Old Airport Road, Bangalore - 560017, Karnataka, India"
    }),
    new PatientLookupItem({
        id: 9 as PatientId,
        facilityId: 1 as FacilityId,
        fullName: "Karan Bansal",
        dateOfBirth: new Date("1980-06-08"),
        phone: new PhoneNumber({ number: "5098765432" }),
        email: "karan.bansal80@hotmail.com",
        address: "No. 567, Ground Floor, 15th Cross, 8th Main, JP Nagar 3rd Phase, Bangalore - 560078, Karnataka, India"
    }),
    new PatientLookupItem({
        id: 10 as PatientId,
        facilityId: 1 as FacilityId,
        fullName: "Ritu Kapoor",
        dateOfBirth: new Date("1987-04-20"),
        phone: new PhoneNumber({ number: "4987654321" }),
        email: "ritu.kapoor87@gmail.com",
        address: "Villa No. 89, Nambiar Ambience, Sarjapur Road, Bangalore - 562125, Karnataka, India"
    }),
    new PatientLookupItem({
        id: 11 as PatientId,
        facilityId: 1 as FacilityId,
        fullName: "Arun Nair",
        dateOfBirth: new Date("1979-10-14"),
        phone: new PhoneNumber({ number: "3876543210" }),
        email: "arun.nair79@outlook.com",
        address: "Door No. 321, 2nd Cross, 10th Main, BTM Layout 1st Stage, Bangalore - 560029, Karnataka, India"
    }),
    new PatientLookupItem({
        id: 12 as PatientId,
        facilityId: 1 as FacilityId,
        fullName: "Kavita Desai",
        dateOfBirth: new Date("1993-02-28"),
        phone: new PhoneNumber({ number: "2765432109" }),
        email: "kavita.desai93@yahoo.com",
        address: "Flat No. 4C, Block A, Sobha Dream Acres, Electronic City Phase 1, Bangalore - 560100, Karnataka, India"
    }),
    new PatientLookupItem({
        id: 13 as PatientId,
        facilityId: 1 as FacilityId,
        fullName: "Mohan Rao",
        dateOfBirth: new Date("1984-12-05"),
        phone: new PhoneNumber({ number: "1654321098" }),
        email: "mohan.rao84@gmail.com",
        address: "No. 456, 3rd Floor, Above More Supermarket, Residency Road, Bangalore - 560025, Karnataka, India"
    }),
    new PatientLookupItem({
        id: 14 as PatientId,
        facilityId: 1 as FacilityId,
        fullName: "Poonam Agarwal",
        dateOfBirth: new Date("1989-08-16"),
        phone: new PhoneNumber({ number: "9543210987" }),
        email: "poonam.agarwal89@rediffmail.com",
        address: "Plot No. 789, Near Apollo Hospital, Bannerghatta Road, Bangalore - 560076, Karnataka, India"
    }),
    new PatientLookupItem({
        id: 15 as PatientId,
        facilityId: 1 as FacilityId,
        fullName: "Vivek Menon",
        dateOfBirth: new Date("1991-05-22"),
        phone: new PhoneNumber({ number: "8432109876" }),
        email: "vivek.menon91@icloud.com",
        address: "Villa No. 55, Purva Riviera, Marathahalli, Bangalore - 560037, Karnataka, India"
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