import { AppError } from "@/core/error/app-error";
import { ResEither } from "@/core/utils/res-either";
import { PatientsLookupReq, PatientsLookupRes } from "../models/lookup-patient-models";
import { PatientLookupItem } from "../models/patient-lookup-item";
import { PhoneNumber } from "../../common/models/phone-number";
import { PageInfo } from "../../common/models/page-info";
import type { FacilityId } from "../../common/types/facility-id";
import type { PatientId } from "../../common/types/patient-id";
import type { QueryPatientsReq, QueryPatientsRes } from "../models/query-patients-models";
import { PatientListItem } from "../models/patient-list-item";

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

const SAMPLE_PATIENT_LIST_ITEMS: PatientListItem[] = [
    new PatientListItem({
        id: 1 as PatientId,
        fullName: "Amit Sharma",
        dateOfBirth: new Date("1985-05-15"),
        phone: new PhoneNumber({ number: "9876543210" }),
        email: "amit.sharma85@gmail.com",
        numberOfVisits: 5,
        createdAt: new Date("2023-01-15")
    }),
    new PatientListItem({
        id: 2 as PatientId,
        fullName: "Priya Patel",
        dateOfBirth: new Date("1990-08-22"),
        phone: new PhoneNumber({ number: "8765432109" }),
        email: "priya.patel1990@yahoo.com",
        numberOfVisits: 3,
        createdAt: new Date("2023-02-20")
    }),
    new PatientListItem({
        id: 3 as PatientId,
        fullName: "Rajesh Kumar",
        dateOfBirth: new Date("1978-12-10"),
        phone: new PhoneNumber({ number: "7654321098" }),
        email: "rajesh.kumar78@outlook.com",
        numberOfVisits: 8,
        createdAt: new Date("2023-03-10")
    }),
    new PatientListItem({
        id: 4 as PatientId,
        fullName: "Sunita Singh",
        dateOfBirth: new Date("1982-03-05"),
        phone: new PhoneNumber({ number: "6543210987" }),
        email: "sunita.singh82@rediffmail.com",
        numberOfVisits: 2,
        createdAt: new Date("2023-04-05")
    }),
    new PatientListItem({
        id: 5 as PatientId,
        fullName: "Vikram Joshi",
        dateOfBirth: new Date("1995-11-30"),
        phone: new PhoneNumber({ number: "9432109876" }),
        email: "vikram.joshi95@gmail.com",
        numberOfVisits: 1,
        createdAt: new Date("2023-05-12")
    }),
    new PatientListItem({
        id: 6 as PatientId,
        fullName: "Anjali Gupta",
        dateOfBirth: new Date("1988-07-18"),
        phone: new PhoneNumber({ number: "8321098765" }),
        email: "anjali.gupta88@icloud.com",
        numberOfVisits: 6,
        createdAt: new Date("2023-06-18")
    }),
    new PatientListItem({
        id: 7 as PatientId,
        fullName: "Suresh Reddy",
        dateOfBirth: new Date("1975-09-25"),
        phone: new PhoneNumber({ number: "7210987654" }),
        email: "suresh.reddy75@ymail.com",
        numberOfVisits: 4,
        createdAt: new Date("2023-07-22")
    }),
    new PatientListItem({
        id: 8 as PatientId,
        fullName: "Meera Iyer",
        dateOfBirth: new Date("1992-01-12"),
        phone: new PhoneNumber({ number: "6109876543" }),
        email: "meera.iyer92@gmail.com",
        numberOfVisits: 7,
        createdAt: new Date("2023-08-30")
    }),
    new PatientListItem({
        id: 9 as PatientId,
        fullName: "Karan Bansal",
        dateOfBirth: new Date("1980-06-08"),
        phone: new PhoneNumber({ number: "5098765432" }),
        email: "karan.bansal80@hotmail.com",
        numberOfVisits: 3,
        createdAt: new Date("2023-09-14")
    }),
    new PatientListItem({
        id: 10 as PatientId,
        fullName: "Ritu Kapoor",
        dateOfBirth: new Date("1987-04-20"),
        phone: new PhoneNumber({ number: "4987654321" }),
        email: "ritu.kapoor87@gmail.com",
        numberOfVisits: 9,
        createdAt: new Date("2023-10-08")
    }),
    new PatientListItem({
        id: 11 as PatientId,
        fullName: "Arun Nair",
        dateOfBirth: new Date("1979-10-14"),
        phone: new PhoneNumber({ number: "3876543210" }),
        email: "arun.nair79@outlook.com",
        numberOfVisits: 2,
        createdAt: new Date("2023-11-25")
    }),
    new PatientListItem({
        id: 12 as PatientId,
        fullName: "Kavita Desai",
        dateOfBirth: new Date("1993-02-28"),
        phone: new PhoneNumber({ number: "2765432109" }),
        email: "kavita.desai93@yahoo.com",
        numberOfVisits: 5,
        createdAt: new Date("2023-12-03")
    }),
    new PatientListItem({
        id: 13 as PatientId,
        fullName: "Mohan Rao",
        dateOfBirth: new Date("1984-12-05"),
        phone: new PhoneNumber({ number: "1654321098" }),
        email: "mohan.rao84@gmail.com",
        numberOfVisits: 4,
        createdAt: new Date("2024-01-17")
    }),
    new PatientListItem({
        id: 14 as PatientId,
        fullName: "Poonam Agarwal",
        dateOfBirth: new Date("1989-08-16"),
        phone: new PhoneNumber({ number: "9543210987" }),
        email: "poonam.agarwal89@rediffmail.com",
        numberOfVisits: 6,
        createdAt: new Date("2024-02-28")
    }),
    new PatientListItem({
        id: 15 as PatientId,
        fullName: "Vivek Menon",
        dateOfBirth: new Date("1991-05-22"),
        phone: new PhoneNumber({ number: "8432109876" }),
        email: "vivek.menon91@icloud.com",
        numberOfVisits: 3,
        createdAt: new Date("2024-03-10")
    }),
    new PatientListItem({
        id: 16 as PatientId,
        fullName: "Sneha Verma",
        dateOfBirth: new Date("1994-09-11"),
        phone: new PhoneNumber({ number: "7321098765" }),
        email: "sneha.verma94@gmail.com",
        numberOfVisits: 1,
        createdAt: new Date("2024-04-15")
    }),
    new PatientListItem({
        id: 17 as PatientId,
        fullName: "Ravi Shankar",
        dateOfBirth: new Date("1983-11-07"),
        phone: new PhoneNumber({ number: "6210987654" }),
        email: "ravi.shankar83@outlook.com",
        numberOfVisits: 8,
        createdAt: new Date("2024-05-20")
    }),
    new PatientListItem({
        id: 18 as PatientId,
        fullName: "Divya Jain",
        dateOfBirth: new Date("1996-03-25"),
        phone: new PhoneNumber({ number: "5109876543" }),
        email: "divya.jain96@yahoo.com",
        numberOfVisits: 2,
        createdAt: new Date("2024-06-12")
    }),
    new PatientListItem({
        id: 19 as PatientId,
        fullName: "Akhil Saxena",
        dateOfBirth: new Date("1981-07-30"),
        phone: new PhoneNumber({ number: "4098765432" }),
        email: "akhil.saxena81@hotmail.com",
        numberOfVisits: 7,
        createdAt: new Date("2024-07-08")
    }),
    new PatientListItem({
        id: 20 as PatientId,
        fullName: "Neha Choudhary",
        dateOfBirth: new Date("1997-12-19"),
        phone: new PhoneNumber({ number: "3987654321" }),
        email: "neha.choudhary97@gmail.com",
        numberOfVisits: 4,
        createdAt: new Date("2024-08-25")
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

export async function queryPatients(req: QueryPatientsReq): Promise<ResEither<AppError, QueryPatientsRes>> {
    try {
        await new Promise(resolve => setTimeout(resolve, 1000));
        let filteredPatients = SAMPLE_PATIENT_LIST_ITEMS;
        if (req.searchQuery) {
            const query = req.searchQuery.toLowerCase();
            filteredPatients = SAMPLE_PATIENT_LIST_ITEMS.filter(patient =>
                patient.fullName.toLowerCase().includes(query) ||
                (patient.email && patient.email.toLowerCase().includes(query)) ||
                (patient.phone && patient.phone.number.includes(query))
            );
        }
        const totalItems = filteredPatients.length;
        const startIndex = (req.page - 1) * req.pageSize;
        const endIndex = startIndex + req.pageSize;
        const paginatedItems = filteredPatients.slice(startIndex, endIndex);
        const pageInfo = new PageInfo({
            totalItems,
            pageSize: req.pageSize,
            currentPage: req.page
        });
        const result = {
            items: paginatedItems,
            pageInfo
        };
        return ResEither.data(result);
    }
    catch (error) {
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}