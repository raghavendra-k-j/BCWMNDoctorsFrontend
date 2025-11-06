import { AppError } from "@/core/error/app-error";
import type { JsonObject } from "@/core/types/json";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { PagedRes } from "@/domain/common/models/paged-res";
import type { PermissionGroup } from "@/domain/common/models/permission";
import { PermissionGroupSchema } from "@/domain/common/models/permission";
import { StaffRoleBase } from "@/domain/common/models/staff-role-base";
import type { StaffRoleType } from "@/domain/common/models/staff-role-type";
import type { UpdateActivatableReq } from "@/domain/common/models/update-activable-req";
import { createRoleEndpoint, getPermissionGroupsEndpoint, getRoleByIdEndpoint, lookupRolesEndpoint, queryRolesEndpoint, updateRoleEndpoint, updateRoleStatusEndpoint } from "@/features/shared/endpoints/staff-mgmt";
import { api } from "@/infra/api/api";
import { RoleDetailSchema, RoleListItemSchema, type LookupRolesReq, type QueryRolesReq, type RoleDetail, type RoleListItem, type UpsertRoleReq } from "../models/role-mgmt-models";


export async function getRoleById(id: number): Promise<ResEither<AppError, RoleDetail>> {
    try {
        const response = await api.client.get(getRoleByIdEndpoint(id));
        const data = RoleDetailSchema.parse(response.data);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Get role by ID error:", error);
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}

export async function queryRoles(req: QueryRolesReq): Promise<ResEither<AppError, PagedRes<RoleListItem>>> {
    try {
        const response = await api.client.post(queryRolesEndpoint, req);
        const data = PagedRes.fromJson(response.data, RoleListItemSchema.parse);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Query roles error:", error);
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}

export async function upsertRole(req: UpsertRoleReq): Promise<ResEither<AppError, number>> {
    try {
        let resolvedEndpoint: string = req.id === null ? createRoleEndpoint : updateRoleEndpoint(req.id);
        let response = await api.client.post(resolvedEndpoint, req);
        return ResEither.data(response.data);
    } catch (error) {
        logger.error("Upsert role error:", error);
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}



export async function lookupRoles(req: LookupRolesReq): Promise<ResEither<AppError, StaffRoleBase[]>> {
    try {
        const response = await api.client.post(lookupRolesEndpoint, req);
        const data = response.data.map((item: JsonObject) => StaffRoleBase.fromJson(item));
        return ResEither.data(data);
    } catch (error) {
        logger.error("Lookup roles error:", error);
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}

export async function updateRoleStatus(req: UpdateActivatableReq): Promise<ResEither<AppError, null>> {
    try {
        const response = await api.client.post(updateRoleStatusEndpoint(req.id), req);
        return ResEither.data(null);
    } catch (error) {
        logger.error("Update role status error:", error);
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}

export async function getAllPermissionGroups({ roleType }: { roleType: StaffRoleType }): Promise<ResEither<AppError, PermissionGroup[]>> {
    try {
        const response = await api.client.get(getPermissionGroupsEndpoint, { params: { roleType: roleType.value } });
        const data = response.data.map((item: JsonObject) => PermissionGroupSchema.parse(item));
        return ResEither.data(data);
    } catch (error) {
        logger.error("Get permission groups error:", error);
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}