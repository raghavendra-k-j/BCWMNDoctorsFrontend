import { QueryRolesReq, QueryRolesRes } from "../models/query-roles-model";
import { RoleItem } from "../models/role-item";
import { PageInfo } from "@/domain/common/models/page-info";
import { AppError } from "@/core/error/app-error";
import { ResEither } from "@/core/utils/res-either";

const sampleRoles: RoleItem[] = [
    new RoleItem({
        id: 1,
        name: "Admin",
        createdById: 1,
        createdAt: new Date("2025-09-01T10:00:00Z")
    }),
    new RoleItem({
        id: 2,
        name: "Patient",
        createdById: 1,
        createdAt: new Date("2025-09-01T10:00:00Z")
    }),
    new RoleItem({
        id: 3,
        name: "Doctor",
        createdById: 1,
        createdAt: new Date("2025-09-01T10:00:00Z")
    }),
    new RoleItem({
        id: 4,
        name: "Nurse",
        createdById: 1,
        createdAt: new Date("2025-09-02T10:00:00Z")
    }),
    new RoleItem({
        id: 5,
        name: "Receptionist",
        createdById: 1,
        createdAt: new Date("2025-09-02T10:00:00Z")
    }),
    new RoleItem({
        id: 6,
        name: "Pharmacist",
        createdById: 1,
        createdAt: new Date("2025-09-03T10:00:00Z")
    }),
    new RoleItem({
        id: 7,
        name: "Lab Technician",
        createdById: 1,
        createdAt: new Date("2025-09-03T10:00:00Z")
    }),
    new RoleItem({
        id: 8,
        name: "Manager",
        createdById: 1,
        createdAt: new Date("2025-09-04T10:00:00Z")
    }),
    new RoleItem({
        id: 9,
        name: "Accountant",
        createdById: 1,
        createdAt: new Date("2025-09-04T10:00:00Z")
    }),
    new RoleItem({
        id: 10,
        name: "Security Guard",
        createdById: 1,
        createdAt: new Date("2025-09-05T10:00:00Z")
    }),
    new RoleItem({
        id: 11,
        name: "IT Support",
        createdById: 1,
        createdAt: new Date("2025-09-05T10:00:00Z")
    }),
    new RoleItem({
        id: 12,
        name: "Cleaner",
        createdById: 1,
        createdAt: new Date("2025-09-06T10:00:00Z")
    }),
    new RoleItem({
        id: 13,
        name: "Driver",
        createdById: 1,
        createdAt: new Date("2025-09-06T10:00:00Z")
    }),
    new RoleItem({
        id: 14,
        name: "Cook",
        createdById: 1,
        createdAt: new Date("2025-09-07T10:00:00Z")
    }),
    new RoleItem({
        id: 15,
        name: "Ward Boy",
        createdById: 1,
        createdAt: new Date("2025-09-07T10:00:00Z")
    }),
    new RoleItem({
        id: 16,
        name: "Medical Assistant",
        createdById: 1,
        createdAt: new Date("2025-09-08T10:00:00Z")
    }),
    new RoleItem({
        id: 17,
        name: "Radiologist",
        createdById: 1,
        createdAt: new Date("2025-09-08T10:00:00Z")
    }),
    new RoleItem({
        id: 18,
        name: "Pathologist",
        createdById: 1,
        createdAt: new Date("2025-09-09T10:00:00Z")
    }),
    new RoleItem({
        id: 19,
        name: "Anesthesiologist",
        createdById: 1,
        createdAt: new Date("2025-09-09T10:00:00Z")
    }),
    new RoleItem({
        id: 20,
        name: "Surgeon",
        createdById: 1,
        createdAt: new Date("2025-09-10T10:00:00Z")
    }),
    new RoleItem({
        id: 21,
        name: "Pediatrician",
        createdById: 1,
        createdAt: new Date("2025-09-10T10:00:00Z")
    }),
    new RoleItem({
        id: 22,
        name: "Gynecologist",
        createdById: 1,
        createdAt: new Date("2025-09-11T10:00:00Z")
    }),
    new RoleItem({
        id: 23,
        name: "Cardiologist",
        createdById: 1,
        createdAt: new Date("2025-09-11T10:00:00Z")
    }),
    new RoleItem({
        id: 24,
        name: "Neurologist",
        createdById: 1,
        createdAt: new Date("2025-09-12T10:00:00Z")
    }),
    new RoleItem({
        id: 25,
        name: "Orthopedic Surgeon",
        createdById: 1,
        createdAt: new Date("2025-09-12T10:00:00Z")
    }),
    new RoleItem({
        id: 26,
        name: "Dermatologist",
        createdById: 1,
        createdAt: new Date("2025-09-13T10:00:00Z")
    }),
    new RoleItem({
        id: 27,
        name: "Ophthalmologist",
        createdById: 1,
        createdAt: new Date("2025-09-13T10:00:00Z")
    }),
    new RoleItem({
        id: 28,
        name: "ENT Specialist",
        createdById: 1,
        createdAt: new Date("2025-09-14T10:00:00Z")
    }),
    new RoleItem({
        id: 29,
        name: "Psychiatrist",
        createdById: 1,
        createdAt: new Date("2025-09-14T10:00:00Z")
    }),
    new RoleItem({
        id: 30,
        name: "Physiotherapist",
        createdById: 1,
        createdAt: new Date("2025-09-15T10:00:00Z")
    })
];

export async function queryRoles(req: QueryRolesReq): Promise<ResEither<AppError, QueryRolesRes>> {
    await new Promise((resolve) => setTimeout(resolve, 500));

    let filteredRoles = sampleRoles;
    if (req.searchQuery) {
        const searchLower = req.searchQuery.toLowerCase();
        filteredRoles = sampleRoles.filter(role =>
            role.name.toLowerCase().includes(searchLower)
        );
    }

    const totalItems = filteredRoles.length;
    const startIndex = (req.page - 1) * req.pageSize;
    const endIndex = startIndex + req.pageSize;
    const paginatedRoles = filteredRoles.slice(startIndex, endIndex);

    const pageInfo = new PageInfo({
        totalItems,
        pageSize: req.pageSize,
        currentPage: req.page
    });

    return ResEither.data(new QueryRolesRes({
        items: paginatedRoles,
        pageInfo
    }));
}