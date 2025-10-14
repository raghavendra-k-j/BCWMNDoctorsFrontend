import { QueryRolesReq, QueryRolesRes } from "../models/query-roles-model";
import { RoleItem } from "../models/role-item";
import { PageInfo } from "@/domain/common/models/page-info";
import { AppError } from "@/core/error/app-error";
import { ResEither } from "@/core/utils/res-either";
import { UserRoleType } from "@/domain/common/models/user-role-type";
import type { CreateRoleReq, UpdateRoleReq } from "../models/upsert-role-models";
import { RoleDetail } from "../models/role-detail";
import { RolesLookupReq, RolesLookupRes } from "@/domain/common/models/roles-lookup-models";
import { RoleLookupItem } from "@/domain/common/models/role-lookup-item";
import { PermissionBase } from "@/domain/common/models/permission-base";
import { PermissionGroupBase } from "@/domain/common/models/permission-group-base";

function getDummyRoles(): RoleItem[] {
    const roleDefinitions = [
        { name: "Admin", type: UserRoleType.STAFF },
        { name: "Doctor", type: UserRoleType.DOCTOR },
        { name: "Nurse", type: UserRoleType.DOCTOR },
        { name: "Receptionist", type: UserRoleType.STAFF },
        { name: "Pharmacist", type: UserRoleType.DOCTOR },
        { name: "Lab Technician", type: UserRoleType.DOCTOR },
        { name: "Accountant", type: UserRoleType.STAFF },
        { name: "HR Manager", type: UserRoleType.STAFF },
        { name: "IT Support", type: UserRoleType.STAFF },
        { name: "Cleaner", type: UserRoleType.STAFF },
        { name: "Security", type: UserRoleType.STAFF },
        { name: "Therapist", type: UserRoleType.DOCTOR },
        { name: "Radiologist", type: UserRoleType.DOCTOR },
        { name: "Surgeon", type: UserRoleType.DOCTOR },
        { name: "Anesthetist", type: UserRoleType.DOCTOR },
        { name: "Dietitian", type: UserRoleType.DOCTOR },
        { name: "Paramedic", type: UserRoleType.DOCTOR },
        { name: "Counselor", type: UserRoleType.STAFF },
        { name: "Social Worker", type: UserRoleType.STAFF },
        { name: "Medical Assistant", type: UserRoleType.DOCTOR },
        { name: "Billing Specialist", type: UserRoleType.STAFF },
        { name: "Case Manager", type: UserRoleType.STAFF },
        { name: "Clinical Research Coordinator", type: UserRoleType.DOCTOR },
        { name: "Health Information Technician", type: UserRoleType.STAFF },
        { name: "Patient Advocate", type: UserRoleType.STAFF },
        { name: "Quality Improvement Coordinator", type: UserRoleType.STAFF },
        { name: "Infection Control Specialist", type: UserRoleType.DOCTOR },
        { name: "Occupational Therapist", type: UserRoleType.DOCTOR },
        { name: "Physical Therapist", type: UserRoleType.DOCTOR },
        { name: "Speech Therapist", type: UserRoleType.DOCTOR },
        { name: "Emergency Medical Technician", type: UserRoleType.DOCTOR }
    ];
    return roleDefinitions.map((def, index) => new RoleItem({
        id: index + 1,
        name: def.name,
        type: def.type,
        createdAt: new Date(`2025-09-${((index + 1) % 30) + 1}T10:00:00Z`)
    }));
}

function getDummyPermissionGroups(): PermissionGroupBase[] {
    const permissionGroups = [
        {
            id: "user-management",
            name: "User Management",
            permissions: [
                new PermissionBase({ id: "create-user", name: "Create User" }),
                new PermissionBase({ id: "edit-user", name: "Edit User" }),
                new PermissionBase({ id: "delete-user", name: "Delete User" }),
                new PermissionBase({ id: "view-users", name: "View Users" }),
                new PermissionBase({ id: "manage-roles", name: "Manage Roles" })
            ]
        },
        {
            id: "patient-management",
            name: "Patient Management",
            permissions: [
                new PermissionBase({ id: "add-patient", name: "Add Patient" }),
                new PermissionBase({ id: "edit-patient", name: "Edit Patient" }),
                new PermissionBase({ id: "view-patients", name: "View Patients" }),
                new PermissionBase({ id: "delete-patient", name: "Delete Patient" })
            ]
        },
        {
            id: "appointment-management",
            name: "Appointment Management",
            permissions: [
                new PermissionBase({ id: "schedule-appointment", name: "Schedule Appointment" }),
                new PermissionBase({ id: "cancel-appointment", name: "Cancel Appointment" }),
                new PermissionBase({ id: "reschedule-appointment", name: "Reschedule Appointment" }),
                new PermissionBase({ id: "view-appointments", name: "View Appointments" })
            ]
        },
        {
            id: "billing",
            name: "Billing",
            permissions: [
                new PermissionBase({ id: "create-invoice", name: "Create Invoice" }),
                new PermissionBase({ id: "view-invoices", name: "View Invoices" }),
                new PermissionBase({ id: "process-payments", name: "Process Payments" })
            ]
        },
        {
            id: "inventory",
            name: "Inventory",
            permissions: [
                new PermissionBase({ id: "manage-inventory", name: "Manage Inventory" }),
                new PermissionBase({ id: "view-stock", name: "View Stock" })
            ]
        },
        {
            id: "reports",
            name: "Reports",
            permissions: [
                new PermissionBase({ id: "view-reports", name: "View Reports" }),
                new PermissionBase({ id: "generate-reports", name: "Generate Reports" })
            ]
        },
        {
            id: "settings",
            name: "Settings",
            permissions: [
                new PermissionBase({ id: "system-settings", name: "System Settings" }),
                new PermissionBase({ id: "clinic-settings", name: "Clinic Settings" })
            ]
        }
    ];
    return permissionGroups.map(group => new PermissionGroupBase(group));
}


export async function queryRoles(req: QueryRolesReq): Promise<ResEither<AppError, QueryRolesRes>> {
    try {
        await new Promise(resolve => setTimeout(resolve, 1000));
        const allRoles = getDummyRoles();
        let filteredRoles = allRoles;
        if (req.searchQuery) {
            const searchLower = req.searchQuery.toLowerCase();
            filteredRoles = allRoles.filter(role =>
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
        const response = new QueryRolesRes({
            items: paginatedRoles,
            pageInfo
        });
        return ResEither.data(response);
    }
    catch (error) {
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}


export async function createRole(req: CreateRoleReq): Promise<ResEither<AppError, RoleDetail>> {
    try {
        await new Promise(resolve => setTimeout(resolve, 1000));
        const newRole = new RoleDetail({
            id: Math.floor(Math.random() * 1000) + 100,
            type: UserRoleType.STAFF,
            name: req.name,
            createdAt: new Date(),
            permissionIds: new Set(req.permissionIds),
        });
        return ResEither.data(newRole);
    }
    catch (error) {
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}

export async function updateRole(req: UpdateRoleReq): Promise<ResEither<AppError, RoleDetail>> {
    try {
        await new Promise(resolve => setTimeout(resolve, 1000));
        const updatedRole = new RoleDetail({
            id: req.id,
            type: UserRoleType.STAFF,
            name: req.name,
            createdAt: new Date(),
            permissionIds: new Set(req.permissionIds),
        });
        return ResEither.data(updatedRole);
    }
    catch (error) {
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}


export async function deleteRole(id: number): Promise<ResEither<AppError, null>> {
    try {
        await new Promise(resolve => setTimeout(resolve, 1000));
        return ResEither.data(null);
    }
    catch (error) {
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}

export async function getRoleById(id: number): Promise<ResEither<AppError, RoleDetail>> {
    try {
        await new Promise(resolve => setTimeout(resolve, 1000));
        const role = new RoleDetail({
            id,
            type: UserRoleType.STAFF,
            name: `Role ${id}`,
            createdAt: new Date(`2025-09-${(id % 30) + 1}T10:00:00Z`),
            permissionIds: new Set(),
        });
        return ResEither.data(role);
    }
    catch (error) {
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}


export async function lookupRoles(req: RolesLookupReq): Promise<ResEither<AppError, RolesLookupRes>> {
    try {
        await new Promise(resolve => setTimeout(resolve, 1000));
        const allRoles = getDummyRoles();
        let filteredRoles = allRoles;
        if (req.searchQuery) {
            const searchLower = req.searchQuery.toLowerCase();
            filteredRoles = allRoles.filter(role =>
                role.name.toLowerCase().includes(searchLower)
            );
        }
        const items = filteredRoles.map(role => new RoleLookupItem({
            id: role.id,
            name: role.name,
            type: role.type
        }));
        const pageInfo = new PageInfo({
            totalItems: items.length,
            pageSize: items.length,
            currentPage: 1
        });
        const response = new RolesLookupRes({
            items,
            pageInfo
        });
        return ResEither.data(response);
    }
    catch (error) {
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}

export async function getAllPermissionGroups(): Promise<ResEither<AppError, PermissionGroupBase[]>> {
    try {
        await new Promise(resolve => setTimeout(resolve, 1000));
        const permissionGroups = getDummyPermissionGroups();
        return ResEither.data(permissionGroups);
    }
    catch (error) {
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}