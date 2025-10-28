import { AppError } from "@/core/error/app-error";
import { ResEither } from "@/core/utils/res-either";
import { usersListJson } from "@/fakedb/users-list";
import { PageInfo } from "../../common/models/page-info";
import type { UserId } from "../../common/types/user-id";
import type { QueryUsersReq } from "../models/query-users-models";
import { QueryUsersRes } from "../models/query-users-models";
import { UpsertUserReq } from "../models/upsert-user-models";
import { UpdateProfilePhotoReq, UpdateProfilePhotoRes } from "../models/update-profile-photo-models";
import { UserDetails } from "../models/user-detail";
import { UserListItem } from "../models/user-list-item";
import { logger } from "@/core/utils/logger";

const SAMPLE_USERS_LIST: UserListItem[] = usersListJson.map(UserListItem.fromJson);

// Dummy profile URL for simulation
const DUMMY_PROFILE_URL = "https://example.com/dummy-profile.jpg";

export async function queryUsers(req: QueryUsersReq): Promise<ResEither<AppError, QueryUsersRes>> {
    try {
        if(1=== 1) {
           const response = await fetch("https://api.jsonbin.io/v3/qs/6900a44f43b1c97be98700d1", {
            method: "GET",
            headers: {
            "Content-Type": "application/json",
            },
        });

      // Check if response is OK (status 200–299)
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }

      // ✅ Parse JSON properly
            const responseJson: QueryUsersRes = await response.json();
            return ResEither.data(QueryUsersRes.fromJson(responseJson));
        }



        await new Promise(resolve => setTimeout(resolve, 1000));
        let filteredUsers = SAMPLE_USERS_LIST;
        if (req.searchQuery) {
            const query = req.searchQuery.toLowerCase();
            filteredUsers = SAMPLE_USERS_LIST.filter(user =>
                user.firstName.toLowerCase().includes(query) ||
                (user.lastName && user.lastName.toLowerCase().includes(query)) ||
                user.username.toLowerCase().includes(query) ||
                user.email.toLowerCase().includes(query)
            );
        }
        if (req.roleId !== null) {
            filteredUsers = filteredUsers.filter(user => user.role.id === req.roleId);
        }
        if (req.status !== null) {
            filteredUsers = filteredUsers.filter(user => user.status.value === req.status);
        }
        const totalItems = filteredUsers.length;
        const startIndex = (req.page - 1) * req.pageSize;
        const endIndex = startIndex + req.pageSize;
        const items = filteredUsers.slice(startIndex, endIndex);
        const pageInfo = new PageInfo({
            totalItems,
            pageSize: req.pageSize,
            currentPage: req.page
        });
        const result = new QueryUsersRes({
            items,
            pageInfo
        });
        return ResEither.data(result);
    }
    catch (error) {
        console.log(error);
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}

export async function upsertUser(req: UpsertUserReq): Promise<ResEither<AppError, UserId>> {
    try {
        await new Promise(resolve => setTimeout(resolve, 2000));
        if (req.userId === null) {
            // Create new user - return a random existing ID for simulation
            const existingIds = SAMPLE_USERS_LIST.map(u => u.id);
            const randomId = existingIds[Math.floor(Math.random() * existingIds.length)];
            return ResEither.data(randomId);
        } else {
            // Update existing user
            return ResEither.data(req.userId);
        }
    }
    catch (error) {
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}

export async function getUserDetailById(userId: UserId): Promise<ResEither<AppError, UserDetails>> {
    try {
        await new Promise(resolve => setTimeout(resolve, 500));
        const userJson = usersListJson.find(u => u.id === userId);
        if (!userJson) {
            return ResEither.error(AppError.fromAny(new Error("User not found")));
        }
        const userDetails = UserDetails.fromJson(userJson);
        return ResEither.data(userDetails);
    }
    catch (error) {
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}

export async function updateProfilePhoto(req: UpdateProfilePhotoReq): Promise<ResEither<AppError, UpdateProfilePhotoRes>> {
    try {
        await new Promise(resolve => setTimeout(resolve, 1500));

        if (req.photoBlob === null) {
            const userJson = usersListJson.find(u => u.id === req.userId);
            if (userJson) {
                (userJson as any).profileUrl = null;
            }

            return ResEither.data(new UpdateProfilePhotoRes({ profileUrl: null }));
        } else {
            const userJson = usersListJson.find(u => u.id === req.userId);
            if (userJson) {
                (userJson as any).profileUrl = DUMMY_PROFILE_URL;
            }

            return ResEither.data(new UpdateProfilePhotoRes({ profileUrl: DUMMY_PROFILE_URL }));
        }
    }
    catch (error) {
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}