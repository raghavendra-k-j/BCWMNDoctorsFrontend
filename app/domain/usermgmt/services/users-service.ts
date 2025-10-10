import { QueryUsersReq, QueryUsersRes, QueryDoctorsReq, QueryDoctorsRes } from "../models/query-users-models";
import { UserListItem } from "../models/user-list-item";
import { DoctorItem } from "../models/doctor-item";
import { Gender } from "@/domain/common/models/gender";
import { PhoneNumber } from "@/domain/common/models/phone-number";
import { UserActiveStatus } from "@/domain/common/models/user-active-status";
import { UserRoleBase } from "@/domain/common/models/user-role-base";
import { PageInfo } from "@/domain/common/models/page-info";
import type { UserId } from "@/domain/common/types/user-id";
import { UserDetail } from "../models/user-detail";
import { ResEither } from "@/core/utils/res-either";
import { AppError } from "@/core/error/app-error";
import { api } from "@/infra/api/api";

export async function queryUsersFromServer(req: QueryUsersReq): Promise<ResEither<AppError, QueryUsersRes>> {
    try {
        const response = await api.client.get('/api/users/');
        const data = QueryUsersRes.fromJson(response.data);
        return ResEither.data(data);
    }
    catch (error) {
        console.error("Query Users error:", error);
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}

const sampleUsers: UserListItem[] = [
    new UserListItem({
        id: 1,
        role: new UserRoleBase({ id: 1, name: "Admin" }),
        facilityId: 1,
        firstName: "Priya",
        lastName: "Sharma",
        username: "priya.sharma",
        email: "priya.sharma@clinicmgmt.com",
        phone: new PhoneNumber({ number: "+91-9876543210" }),
        gender: Gender.FEMALE,
        profileUrl: null,
        status: UserActiveStatus.ACTIVE,
        createdBy: 1,
        createdAt: new Date("2025-09-01T10:00:00Z"),
        updatedBy: 1,
        updatedAt: new Date("2025-09-01T10:00:00Z")
    }),
    new UserListItem({
        id: 2,
        role: new UserRoleBase({ id: 1, name: "Admin" }),
        facilityId: 1,
        firstName: "Rajesh",
        lastName: "Kumar",
        username: "rajesh.kumar",
        email: "rajesh.kumar@clinicmgmt.com",
        phone: new PhoneNumber({ number: "+91-9876543211" }),
        gender: Gender.MALE,
        profileUrl: null,
        status: UserActiveStatus.ACTIVE,
        createdBy: 1,
        createdAt: new Date("2025-09-02T10:00:00Z"),
        updatedBy: 1,
        updatedAt: new Date("2025-09-02T10:00:00Z")
    }),
    new UserListItem({
        id: 3,
        role: new UserRoleBase({ id: 2, name: "Patient" }),
        facilityId: 1,
        firstName: "Anita",
        lastName: "Verma",
        username: "anita.verma",
        email: "anita.verma@clinicmgmt.com",
        phone: new PhoneNumber({ number: "+91-9876543212" }),
        gender: Gender.FEMALE,
        profileUrl: null,
        status: UserActiveStatus.ACTIVE,
        createdBy: 1,
        createdAt: new Date("2025-09-03T10:00:00Z"),
        updatedBy: 1,
        updatedAt: new Date("2025-09-03T10:00:00Z")
    }),
    new UserListItem({
        id: 4,
        role: new UserRoleBase({ id: 2, name: "Patient" }),
        facilityId: 1,
        firstName: "Vikram",
        lastName: "Singh",
        username: "vikram.singh",
        email: "vikram.singh@clinicmgmt.com",
        phone: new PhoneNumber({ number: "+91-9876543213" }),
        gender: Gender.MALE,
        profileUrl: null,
        status: UserActiveStatus.INACTIVE,
        createdBy: 1,
        createdAt: new Date("2025-09-04T10:00:00Z"),
        updatedBy: 1,
        updatedAt: new Date("2025-09-04T10:00:00Z")
    }),
    new UserListItem({
        id: 5,
        role: new UserRoleBase({ id: 3, name: "Doctor" }),
        facilityId: 1,
        firstName: "Suresh",
        lastName: "Patel",
        username: "suresh.patel",
        email: "suresh.patel@clinicmgmt.com",
        phone: new PhoneNumber({ number: "+91-9876543214" }),
        gender: Gender.MALE,
        profileUrl: null,
        status: UserActiveStatus.ACTIVE,
        createdBy: 1,
        createdAt: new Date("2025-09-05T10:00:00Z"),
        updatedBy: 1,
        updatedAt: new Date("2025-09-05T10:00:00Z")
    })
];

const sampleDoctors: DoctorItem[] = [
    new DoctorItem({
        id: 5,
        role: new UserRoleBase({ id: 3, name: "Doctor" }),
        facilityId: 1,
        firstName: "Suresh",
        lastName: "Patel",
        username: "suresh.patel",
        email: "suresh.patel@clinicmgmt.com",
        phone: new PhoneNumber({ number: "+91-9876543214" }),
        gender: Gender.MALE,
        profileUrl: null,
        status: UserActiveStatus.ACTIVE,
        createdBy: 1,
        createdAt: new Date("2025-09-05T10:00:00Z"),
        updatedBy: 1,
        updatedAt: new Date("2025-09-05T10:00:00Z"),
        doctorId: 1,
        doctorSpeciality: "Cardiology",
        doctorQualification: "MBBS, MD",
        doctorRegistrationNo: "MCI12345",
        doctorCareerStartDate: "2010-01-01",
        doctorYearsOfExperience: 15,
        doctorCreatedBy: 1,
        doctorCreatedAt: new Date("2025-09-05T10:00:00Z"),
        doctorUpdatedBy: 1,
        doctorUpdatedAt: new Date("2025-09-05T10:00:00Z")
    }),
    new DoctorItem({
        id: 6,
        role: new UserRoleBase({ id: 3, name: "Doctor" }),
        facilityId: 1,
        firstName: "Meera",
        lastName: "Gupta",
        username: "meera.gupta",
        email: "meera.gupta@clinicmgmt.com",
        phone: new PhoneNumber({ number: "+91-9876543215" }),
        gender: Gender.FEMALE,
        profileUrl: null,
        status: UserActiveStatus.ACTIVE,
        createdBy: 1,
        createdAt: new Date("2025-09-06T10:00:00Z"),
        updatedBy: 1,
        updatedAt: new Date("2025-09-06T10:00:00Z"),
        doctorId: 2,
        doctorSpeciality: "Dermatology",
        doctorQualification: "MBBS, DDVL",
        doctorRegistrationNo: "MCI12346",
        doctorCareerStartDate: "2012-01-01",
        doctorYearsOfExperience: 13,
        doctorCreatedBy: 1,
        doctorCreatedAt: new Date("2025-09-06T10:00:00Z"),
        doctorUpdatedBy: 1,
        doctorUpdatedAt: new Date("2025-09-06T10:00:00Z")
    }),
    new DoctorItem({
        id: 7,
        role: new UserRoleBase({ id: 3, name: "Doctor" }),
        facilityId: 1,
        firstName: "Arjun",
        lastName: "Nair",
        username: "arjun.nair",
        email: "arjun.nair@clinicmgmt.com",
        phone: new PhoneNumber({ number: "+91-9876543216" }),
        gender: Gender.MALE,
        profileUrl: null,
        status: UserActiveStatus.ACTIVE,
        createdBy: 1,
        createdAt: new Date("2025-09-07T10:00:00Z"),
        updatedBy: 1,
        updatedAt: new Date("2025-09-07T10:00:00Z"),
        doctorId: 3,
        doctorSpeciality: "Orthopedics",
        doctorQualification: "MBBS, MS",
        doctorRegistrationNo: "MCI12347",
        doctorCareerStartDate: "2008-01-01",
        doctorYearsOfExperience: 17,
        doctorCreatedBy: 1,
        doctorCreatedAt: new Date("2025-09-07T10:00:00Z"),
        doctorUpdatedBy: 1,
        doctorUpdatedAt: new Date("2025-09-07T10:00:00Z")
    })
];

export async function queryUsers(req: QueryUsersReq): Promise<QueryUsersRes> {
    if (1 === 1) {
        return (await queryUsersFromServer(req)).getOrThrow();
    }

    await new Promise((resolve) => setTimeout(resolve, 500)); // Simulate API delay

    let filteredUsers = sampleUsers;
    if (req.search) {
        const searchLower = req.search.toLowerCase();
        filteredUsers = sampleUsers.filter(user =>
            user.firstName.toLowerCase().includes(searchLower) ||
            user.lastName?.toLowerCase().includes(searchLower) ||
            user.email.toLowerCase().includes(searchLower)
        );
    }

    const totalItems = filteredUsers.length;
    const startIndex = req.page * req.size;
    const endIndex = startIndex + req.size;
    const paginatedUsers = filteredUsers.slice(startIndex, endIndex);

    const pageInfo = new PageInfo({
        totalItems,
        pageSize: req.size,
        currentPage: req.page
    });

    return new QueryUsersRes({
        users: paginatedUsers,
        pageInfo
    });
}

export async function queryDoctors(req: QueryDoctorsReq): Promise<QueryDoctorsRes> {
    await new Promise((resolve) => setTimeout(resolve, 500)); // Simulate API delay

    let filteredDoctors = sampleDoctors;
    if (req.search) {
        const searchLower = req.search.toLowerCase();
        filteredDoctors = sampleDoctors.filter(doctor =>
            doctor.firstName.toLowerCase().includes(searchLower) ||
            doctor.lastName?.toLowerCase().includes(searchLower) ||
            doctor.email.toLowerCase().includes(searchLower) ||
            doctor.doctorSpeciality.toLowerCase().includes(searchLower)
        );
    }

    const totalItems = filteredDoctors.length;
    const startIndex = req.page * req.size;
    const endIndex = startIndex + req.size;
    const paginatedDoctors = filteredDoctors.slice(startIndex, endIndex);

    const pageInfo = new PageInfo({
        totalItems,
        pageSize: req.size,
        currentPage: req.page
    });

    return new QueryDoctorsRes({
        doctors: paginatedDoctors,
        pageInfo
    });
}

export async function getUserDetailById({ userId }: { userId: UserId }): Promise<ResEither<AppError, UserDetail>> {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const user = sampleUsers.find(u => u.id === userId);
    if (!user) {
        throw new Error("User not found");
    }
    const userDetail = UserDetail.fromJson(user);
    return ResEither.data(userDetail);
}
