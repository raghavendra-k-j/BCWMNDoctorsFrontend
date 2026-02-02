import { AppError } from "@/core/error/app-error";
import type { JsonObject } from "@/core/types/json";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import type { DeactivateEntityReq } from "@/domain/common/models/deactivate-entity-req";
import { PagedRes } from "@/domain/common/models/paged-res";
import type { PermissionGroup } from "@/domain/common/models/permission";
import { parsePermissionGroup } from "@/domain/common/models/permission";
import { StaffRoleBase } from "@/domain/common/models/staff-role-base";
import type { StaffRoleType } from "@/domain/common/models/staff-role-type";
import { createRoleEndpoint, getPermissionGroupsEndpoint, getRoleByIdEndpoint, lookupRolesEndpoint, queryRolesEndpoint, updateRoleEndpoint, updateRoleStatusEndpoint } from "@/features/shared/endpoints/staff-mgmt";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";
import { parseRoleDetails, parseRoleListItem, type LookupRolesReq, type QueryRolesReq, type RoleDetails, type RoleListItem, type RoleUpsertReq } from "../models/role-mgmt-models";


export async function getRoleById(roleId: string): Promise<ResEither<AppError, RoleDetails>> {
    try {
        const response = await api.client.get(getRoleByIdEndpoint(roleId));
        const data = parseRoleDetails(response.data);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Get role by ID error:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function queryRoles(req: QueryRolesReq): Promise<ResEither<AppError, PagedRes<RoleListItem>>> {
    try {
        const response = await api.client.post(queryRolesEndpoint, req);
        const data = PagedRes.fromJson(response.data, parseRoleListItem);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Query roles error:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function upsertRole(req: RoleUpsertReq): Promise<ResEither<AppError, string>> {
    try {
        let resolvedEndpoint: string = req.roleId ? updateRoleEndpoint(req.roleId) : createRoleEndpoint;
        let response = await api.client.post(resolvedEndpoint, req);
        return ResEither.data(response.data.toString());
    } catch (error) {
        logger.error("Upsert role error:", error);
        const appError = parseApiError(error);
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
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function deactivateRole(roleId: string, req: DeactivateEntityReq): Promise<ResEither<AppError, RoleDetails>> {
    try {
        const response = await api.client.post(updateRoleStatusEndpoint(roleId), req);
        return ResEither.data(parseRoleDetails(response.data));
    } catch (error) {
        logger.error("Deactivate role error:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function getAllPermissionGroups({ roleType }: { roleType: StaffRoleType }): Promise<ResEither<AppError, PermissionGroup[]>> {
    try {
        const response = await api.client.get(getPermissionGroupsEndpoint, { params: { roleType: roleType.value } });
        const data = response.data.map((item: JsonObject) => parsePermissionGroup(item));
        return ResEither.data(data);
    } catch (error) {
        logger.error("Get permission groups error:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}