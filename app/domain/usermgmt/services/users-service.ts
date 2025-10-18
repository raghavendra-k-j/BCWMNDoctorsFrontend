import { AppError } from "@/core/error/app-error";
import { ResEither } from "@/core/utils/res-either";
import type { QueryUsersReq } from "../models/query-users-models";
import { QueryUsersRes } from "../models/query-users-models";
import { UserListItem } from "../models/user-list-item";
import { Gender } from "../../common/models/gender";
import { UserActiveStatus } from "../../common/models/user-active-status";
import { UserRoleBase } from "../../common/models/user-role-base";
import { UserRoleType } from "../../common/models/user-role-type";
import { PhoneNumber } from "../../common/models/phone-number";
import { PageInfo } from "../../common/models/page-info";
import type { UserId } from "../../common/types/user-id";
import type { FacilityId } from "../../common/types/facility-id";
import { UserDetail } from "../models/user-detail";
import { CreateUserReq } from "../models/create-user-models";
import { UpdateUserReq } from "../models/update-user-models";
import { api } from "@/infra/api/api";

const SAMPLE_USERS: UserListItem[] = [
    new UserListItem({
        id: 1 as UserId,
        role: new UserRoleBase({ id: 1, type: UserRoleType.DOCTOR, name: "Doctor" }),
        facilityId: 1 as FacilityId,
        firstName: "Sushma",
        lastName: "Sharma",
        username: "sushmasharma",
        email: "sushma.sharma@example.com",
        phone: new PhoneNumber({ number: "9876543210" }),
        gender: Gender.FEMALE,
        profileUrl: null,
        status: UserActiveStatus.ACTIVE,
        createdBy: 1 as UserId,
        createdAt: new Date(),
        updatedBy: 1 as UserId,
        updatedAt: new Date()
    }),
    new UserListItem({
        id: 2 as UserId,
        role: new UserRoleBase({ id: 1, type: UserRoleType.DOCTOR, name: "Doctor" }),
        facilityId: 1 as FacilityId,
        firstName: "Rajesh",
        lastName: "Kumar",
        username: "rajeshkumar",
        email: "rajesh.kumar@example.com",
        phone: new PhoneNumber({ number: "9876543211" }),
        gender: Gender.MALE,
        profileUrl: null,
        status: UserActiveStatus.INACTIVE,
        createdBy: 1 as UserId,
        createdAt: new Date(),
        updatedBy: 1 as UserId,
        updatedAt: new Date()
    }),
    new UserListItem({
        id: 3 as UserId,
        role: new UserRoleBase({ id: 2, type: UserRoleType.DOCTOR, name: "Nurse" }),
        facilityId: 1 as FacilityId,
        firstName: "Priya",
        lastName: "Patel",
        username: "priyapatel",
        email: "priya.patel@example.com",
        phone: new PhoneNumber({ number: "9876543212" }),
        gender: Gender.FEMALE,
        profileUrl: null,
        status: UserActiveStatus.ACTIVE,
        createdBy: 1 as UserId,
        createdAt: new Date(),
        updatedBy: 1 as UserId,
        updatedAt: new Date()
    }),
    new UserListItem({
        id: 4 as UserId,
        role: new UserRoleBase({ id: 2, type: UserRoleType.DOCTOR, name: "Nurse" }),
        facilityId: 1 as FacilityId,
        firstName: "Anjali",
        lastName: "Singh",
        username: "anjalisingh",
        email: "anjali.singh@example.com",
        phone: new PhoneNumber({ number: "9876543213" }),
        gender: Gender.FEMALE,
        profileUrl: null,
        status: UserActiveStatus.ACTIVE,
        createdBy: 1 as UserId,
        createdAt: new Date(),
        updatedBy: 1 as UserId,
        updatedAt: new Date()
    }),
    new UserListItem({
        id: 5 as UserId,
        role: new UserRoleBase({ id: 3, type: UserRoleType.ADMIN, name: "Admin" }),
        facilityId: 1 as FacilityId,
        firstName: "Ramesh",
        lastName: "Gupta",
        username: "rameshgupta",
        email: "ramesh.gupta@example.com",
        phone: new PhoneNumber({ number: "9876543214" }),
        gender: Gender.MALE,
        profileUrl: null,
        status: UserActiveStatus.INACTIVE,
        createdBy: 1 as UserId,
        createdAt: new Date(),
        updatedBy: 1 as UserId,
        updatedAt: new Date()
    }),
    new UserListItem({
        id: 6 as UserId,
        role: new UserRoleBase({ id: 1, type: UserRoleType.DOCTOR, name: "Doctor" }),
        facilityId: 1 as FacilityId,
        firstName: "Vikram",
        lastName: "Joshi",
        username: "vikramjoshi",
        email: "vikram.joshi@example.com",
        phone: new PhoneNumber({ number: "9876543215" }),
        gender: Gender.MALE,
        profileUrl: null,
        status: UserActiveStatus.INACTIVE,
        createdBy: 1 as UserId,
        createdAt: new Date(),
        updatedBy: 1 as UserId,
        updatedAt: new Date()
    }),
    new UserListItem({
        id: 7 as UserId,
        role: new UserRoleBase({ id: 2, type: UserRoleType.DOCTOR, name: "Nurse" }),
        facilityId: 1 as FacilityId,
        firstName: "Meera",
        lastName: "Agarwal",
        username: "meeraagarwal",
        email: "meera.agarwal@example.com",
        phone: new PhoneNumber({ number: "9876543216" }),
        gender: Gender.FEMALE,
        profileUrl: null,
        status: UserActiveStatus.ACTIVE,
        createdBy: 1 as UserId,
        createdAt: new Date(),
        updatedBy: 1 as UserId,
        updatedAt: new Date()
    }),
    new UserListItem({
        id: 8 as UserId,
        role: new UserRoleBase({ id: 4, type: UserRoleType.FRONT_DESK, name: "Receptionist" }),
        facilityId: 1 as FacilityId,
        firstName: "Arjun",
        lastName: "Verma",
        username: "arjunverma",
        email: "arjun.verma@example.com",
        phone: new PhoneNumber({ number: "9876543217" }),
        gender: Gender.MALE,
        profileUrl: null,
        status: UserActiveStatus.INACTIVE,
        createdBy: 1 as UserId,
        createdAt: new Date(),
        updatedBy: 1 as UserId,
        updatedAt: new Date()
    }),
    new UserListItem({
        id: 9 as UserId,
        role: new UserRoleBase({ id: 5, type: UserRoleType.DOCTOR, name: "Pharmacist" }),
        facilityId: 1 as FacilityId,
        firstName: "Kavita",
        lastName: "Rao",
        username: "kavitarao",
        email: "kavita.rao@example.com",
        phone: new PhoneNumber({ number: "9876543218" }),
        gender: Gender.FEMALE,
        profileUrl: null,
        status: UserActiveStatus.INACTIVE,
        createdBy: 1 as UserId,
        createdAt: new Date(),
        updatedBy: 1 as UserId,
        updatedAt: new Date()
    }),
    new UserListItem({
        id: 10 as UserId,
        role: new UserRoleBase({ id: 1, type: UserRoleType.DOCTOR, name: "Doctor" }),
        facilityId: 1 as FacilityId,
        firstName: "Sanjay",
        lastName: "Mehta",
        username: "sanjaymehta",
        email: "sanjay.mehta@example.com",
        phone: new PhoneNumber({ number: "9876543219" }),
        gender: Gender.MALE,
        profileUrl: null,
        status: UserActiveStatus.INACTIVE,
        createdBy: 1 as UserId,
        createdAt: new Date(),
        updatedBy: 1 as UserId,
        updatedAt: new Date()
    }),
    new UserListItem({
        id: 11 as UserId,
        role: new UserRoleBase({ id: 2, type: UserRoleType.DOCTOR, name: "Nurse" }),
        facilityId: 1 as FacilityId,
        firstName: "Neha",
        lastName: "Jain",
        username: "nehajain",
        email: "neha.jain@example.com",
        phone: new PhoneNumber({ number: "9876543220" }),
        gender: Gender.FEMALE,
        profileUrl: null,
        status: UserActiveStatus.ACTIVE,
        createdBy: 1 as UserId,
        createdAt: new Date(),
        updatedBy: 1 as UserId,
        updatedAt: new Date()
    }),
    new UserListItem({
        id: 12 as UserId,
        role: new UserRoleBase({ id: 6, type: UserRoleType.DOCTOR, name: "Lab Technician" }),
        facilityId: 1 as FacilityId,
        firstName: "Rohit",
        lastName: "Sharma",
        username: "rohitsharma",
        email: "rohit.sharma@example.com",
        phone: new PhoneNumber({ number: "9876543221" }),
        gender: Gender.MALE,
        profileUrl: null,
        status: UserActiveStatus.ACTIVE,
        createdBy: 1 as UserId,
        createdAt: new Date(),
        updatedBy: 1 as UserId,
        updatedAt: new Date()
    }),
    new UserListItem({
        id: 13 as UserId,
        role: new UserRoleBase({ id: 3, type: UserRoleType.ADMIN, name: "Admin" }),
        facilityId: 1 as FacilityId,
        firstName: "Pooja",
        lastName: "Desai",
        username: "poojadesai",
        email: "pooja.desai@example.com",
        phone: new PhoneNumber({ number: "9876543222" }),
        gender: Gender.FEMALE,
        profileUrl: null,
        status: UserActiveStatus.ACTIVE,
        createdBy: 1 as UserId,
        createdAt: new Date(),
        updatedBy: 1 as UserId,
        updatedAt: new Date()
    }),
    new UserListItem({
        id: 14 as UserId,
        role: new UserRoleBase({ id: 1, type: UserRoleType.DOCTOR, name: "Doctor" }),
        facilityId: 1 as FacilityId,
        firstName: "Amit",
        lastName: "Tiwari",
        username: "amittiwari",
        email: "amit.tiwari@example.com",
        phone: new PhoneNumber({ number: "9876543223" }),
        gender: Gender.MALE,
        profileUrl: null,
        status: UserActiveStatus.ACTIVE,
        createdBy: 1 as UserId,
        createdAt: new Date(),
        updatedBy: 1 as UserId,
        updatedAt: new Date()
    }),
    new UserListItem({
        id: 15 as UserId,
        role: new UserRoleBase({ id: 2, type: UserRoleType.DOCTOR, name: "Nurse" }),
        facilityId: 1 as FacilityId,
        firstName: "Sunita",
        lastName: "Choudhury",
        username: "sunitachoudhury",
        email: "sunita.choudhury@example.com",
        phone: new PhoneNumber({ number: "9876543224" }),
        gender: Gender.FEMALE,
        profileUrl: null,
        status: UserActiveStatus.ACTIVE,
        createdBy: 1 as UserId,
        createdAt: new Date(),
        updatedBy: 1 as UserId,
        updatedAt: new Date()
    }),
    new UserListItem({
        id: 16 as UserId,
        role: new UserRoleBase({ id: 4, type: UserRoleType.FRONT_DESK, name: "Receptionist" }),
        facilityId: 1 as FacilityId,
        firstName: "Karan",
        lastName: "Bansal",
        username: "karanbansal",
        email: "karan.bansal@example.com",
        phone: new PhoneNumber({ number: "9876543225" }),
        gender: Gender.MALE,
        profileUrl: null,
        status: UserActiveStatus.ACTIVE,
        createdBy: 1 as UserId,
        createdAt: new Date(),
        updatedBy: 1 as UserId,
        updatedAt: new Date()
    }),
    new UserListItem({
        id: 17 as UserId,
        role: new UserRoleBase({ id: 5, type: UserRoleType.DOCTOR, name: "Pharmacist" }),
        facilityId: 1 as FacilityId,
        firstName: "Ritu",
        lastName: "Kapoor",
        username: "ritukapoor",
        email: "ritu.kapoor@example.com",
        phone: new PhoneNumber({ number: "9876543226" }),
        gender: Gender.FEMALE,
        profileUrl: null,
        status: UserActiveStatus.ACTIVE,
        createdBy: 1 as UserId,
        createdAt: new Date(),
        updatedBy: 1 as UserId,
        updatedAt: new Date()
    }),
    new UserListItem({
        id: 18 as UserId,
        role: new UserRoleBase({ id: 1, type: UserRoleType.DOCTOR, name: "Doctor" }),
        facilityId: 1 as FacilityId,
        firstName: "Manoj",
        lastName: "Pandey",
        username: "manojpandey",
        email: "manoj.pandey@example.com",
        phone: new PhoneNumber({ number: "9876543227" }),
        gender: Gender.MALE,
        profileUrl: null,
        status: UserActiveStatus.ACTIVE,
        createdBy: 1 as UserId,
        createdAt: new Date(),
        updatedBy: 1 as UserId,
        updatedAt: new Date()
    }),
    new UserListItem({
        id: 19 as UserId,
        role: new UserRoleBase({ id: 2, type: UserRoleType.DOCTOR, name: "Nurse" }),
        facilityId: 1 as FacilityId,
        firstName: "Swati",
        lastName: "Saxena",
        username: "swatisaxena",
        email: "swati.saxena@example.com",
        phone: new PhoneNumber({ number: "9876543228" }),
        gender: Gender.FEMALE,
        profileUrl: null,
        status: UserActiveStatus.ACTIVE,
        createdBy: 1 as UserId,
        createdAt: new Date(),
        updatedBy: 1 as UserId,
        updatedAt: new Date()
    }),
    new UserListItem({
        id: 20 as UserId,
        role: new UserRoleBase({ id: 6, type: UserRoleType.DOCTOR, name: "Lab Technician" }),
        facilityId: 1 as FacilityId,
        firstName: "Deepak",
        lastName: "Yadav",
        username: "deepakyadav",
        email: "deepak.yadav@example.com",
        phone: new PhoneNumber({ number: "9876543229" }),
        gender: Gender.MALE,
        profileUrl: null,
        status: UserActiveStatus.ACTIVE,
        createdBy: 1 as UserId,
        createdAt: new Date(),
        updatedBy: 1 as UserId,
        updatedAt: new Date()
    }),
    new UserListItem({
        id: 21 as UserId,
        role: new UserRoleBase({ id: 3, type: UserRoleType.ADMIN, name: "Admin" }),
        facilityId: 1 as FacilityId,
        firstName: "Alka",
        lastName: "Mishra",
        username: "alkamishra",
        email: "alka.mishra@example.com",
        phone: new PhoneNumber({ number: "9876543230" }),
        gender: Gender.FEMALE,
        profileUrl: null,
        status: UserActiveStatus.ACTIVE,
        createdBy: 1 as UserId,
        createdAt: new Date(),
        updatedBy: 1 as UserId,
        updatedAt: new Date()
    }),
    new UserListItem({
        id: 22 as UserId,
        role: new UserRoleBase({ id: 1, type: UserRoleType.DOCTOR, name: "Doctor" }),
        facilityId: 1 as FacilityId,
        firstName: "Naveen",
        lastName: "Khanna",
        username: "naveenkhanna",
        email: "naveen.khanna@example.com",
        phone: new PhoneNumber({ number: "9876543231" }),
        gender: Gender.MALE,
        profileUrl: null,
        status: UserActiveStatus.ACTIVE,
        createdBy: 1 as UserId,
        createdAt: new Date(),
        updatedBy: 1 as UserId,
        updatedAt: new Date()
    }),
    new UserListItem({
        id: 23 as UserId,
        role: new UserRoleBase({ id: 2, type: UserRoleType.DOCTOR, name: "Nurse" }),
        facilityId: 1 as FacilityId,
        firstName: "Preeti",
        lastName: "Bhatt",
        username: "preetibhatt",
        email: "preeti.bhatt@example.com",
        phone: new PhoneNumber({ number: "9876543232" }),
        gender: Gender.FEMALE,
        profileUrl: null,
        status: UserActiveStatus.ACTIVE,
        createdBy: 1 as UserId,
        createdAt: new Date(),
        updatedBy: 1 as UserId,
        updatedAt: new Date()
    }),
    new UserListItem({
        id: 24 as UserId,
        role: new UserRoleBase({ id: 4, type: UserRoleType.FRONT_DESK, name: "Receptionist" }),
        facilityId: 1 as FacilityId,
        firstName: "Vijay",
        lastName: "Soni",
        username: "vijaysoni",
        email: "vijay.soni@example.com",
        phone: new PhoneNumber({ number: "9876543233" }),
        gender: Gender.MALE,
        profileUrl: null,
        status: UserActiveStatus.ACTIVE,
        createdBy: 1 as UserId,
        createdAt: new Date(),
        updatedBy: 1 as UserId,
        updatedAt: new Date()
    }),
    new UserListItem({
        id: 25 as UserId,
        role: new UserRoleBase({ id: 5, type: UserRoleType.DOCTOR, name: "Pharmacist" }),
        facilityId: 1 as FacilityId,
        firstName: "Madhuri",
        lastName: "Iyer",
        username: "madhuriiyer",
        email: "madhuri.iyer@example.com",
        phone: new PhoneNumber({ number: "9876543234" }),
        gender: Gender.FEMALE,
        profileUrl: null,
        status: UserActiveStatus.ACTIVE,
        createdBy: 1 as UserId,
        createdAt: new Date(),
        updatedBy: 1 as UserId,
        updatedAt: new Date()
    }),
    new UserListItem({
        id: 26 as UserId,
        role: new UserRoleBase({ id: 1, type: UserRoleType.DOCTOR, name: "Doctor" }),
        facilityId: 1 as FacilityId,
        firstName: "Harish",
        lastName: "Nair",
        username: "harishnair",
        email: "harish.nair@example.com",
        phone: new PhoneNumber({ number: "9876543235" }),
        gender: Gender.MALE,
        profileUrl: null,
        status: UserActiveStatus.ACTIVE,
        createdBy: 1 as UserId,
        createdAt: new Date(),
        updatedBy: 1 as UserId,
        updatedAt: new Date()
    }),
    new UserListItem({
        id: 27 as UserId,
        role: new UserRoleBase({ id: 2, type: UserRoleType.DOCTOR, name: "Nurse" }),
        facilityId: 1 as FacilityId,
        firstName: "Geeta",
        lastName: "Reddy",
        username: "geetareddy",
        email: "geeta.reddy@example.com",
        phone: new PhoneNumber({ number: "9876543236" }),
        gender: Gender.FEMALE,
        profileUrl: null,
        status: UserActiveStatus.ACTIVE,
        createdBy: 1 as UserId,
        createdAt: new Date(),
        updatedBy: 1 as UserId,
        updatedAt: new Date()
    }),
    new UserListItem({
        id: 28 as UserId,
        role: new UserRoleBase({ id: 6, type: UserRoleType.DOCTOR, name: "Lab Technician" }),
        facilityId: 1 as FacilityId,
        firstName: "Suresh",
        lastName: "Pillai",
        username: "sureshpillai",
        email: "suresh.pillai@example.com",
        phone: new PhoneNumber({ number: "9876543237" }),
        gender: Gender.MALE,
        profileUrl: null,
        status: UserActiveStatus.ACTIVE,
        createdBy: 1 as UserId,
        createdAt: new Date(),
        updatedBy: 1 as UserId,
        updatedAt: new Date()
    }),
    new UserListItem({
        id: 29 as UserId,
        role: new UserRoleBase({ id: 3, type: UserRoleType.ADMIN, name: "Admin" }),
        facilityId: 1 as FacilityId,
        firstName: "Lakshmi",
        lastName: "Menon",
        username: "lakshmimenon",
        email: "lakshmi.menon@example.com",
        phone: new PhoneNumber({ number: "9876543238" }),
        gender: Gender.FEMALE,
        profileUrl: null,
        status: UserActiveStatus.ACTIVE,
        createdBy: 1 as UserId,
        createdAt: new Date(),
        updatedBy: 1 as UserId,
        updatedAt: new Date()
    }),
    new UserListItem({
        id: 30 as UserId,
        role: new UserRoleBase({ id: 1, type: UserRoleType.DOCTOR, name: "Doctor" }),
        facilityId: 1 as FacilityId,
        firstName: "Ravi",
        lastName: "Chatterjee",
        username: "ravichatterjee",
        email: "ravi.chatterjee@example.com",
        phone: new PhoneNumber({ number: "9876543239" }),
        gender: Gender.MALE,
        profileUrl: null,
        status: UserActiveStatus.ACTIVE,
        createdBy: 1 as UserId,
        createdAt: new Date(),
        updatedBy: 1 as UserId,
        updatedAt: new Date()
    })
];

export async function queryUsers(req: QueryUsersReq): Promise<ResEither<AppError, QueryUsersRes>> {
    try {
        await new Promise(resolve => setTimeout(resolve, 1000));
        let filteredUsers = SAMPLE_USERS;
        if (req.searchQuery) {
            const query = req.searchQuery.toLowerCase();
            filteredUsers = SAMPLE_USERS.filter(user =>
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
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}


export async function createUser(req: CreateUserReq): Promise<ResEither<AppError, UserId>> {
    await new Promise(resolve => setTimeout(resolve, 2000));
    return ResEither.data(999 as UserId);
}

export async function updateUser(req: UpdateUserReq): Promise<ResEither<AppError, void>> {
    await new Promise(resolve => setTimeout(resolve, 2000));
    return ResEither.data(undefined);
}

// Store for profile photos (simulating backend storage)
const userProfilePhotos = new Map<UserId, string>();

export async function getUserDetailById(req: { userId: UserId }): Promise<ResEither<AppError, UserDetail>> {
    try {
        // await new Promise(resolve => setTimeout(resolve, 500));
        // const mockUser = new UserDetail({
        //     id: req.userId,
        //     role: new UserRoleBase({ id: 1, type: UserRoleType.DOCTOR, name: "Doctor" }),
        //     facilityId: 1 as FacilityId,
        //     firstName: "Sushil",
        //     lastName: "Sharma",
        //     username: "sushilsharma",
        //     email: "sushil.sharma@hospital.com",
        //     phone: new PhoneNumber({ number: "9876543210" }),
        //     gender: Gender.MALE,
        //     profileUrl: userProfilePhotos.get(req.userId) || null,
        //     status: UserActiveStatus.ACTIVE,
        //     createdBy: 1 as UserId,
        //     createdAt: new Date(),
        //     updatedBy: 1 as UserId,
        //     updatedAt: new Date(),
        //     doctorDetail: null
        // });
        // return ResEither.data(mockUser);
        const response = await api.client.get(`/users/${req.userId}`);
        return ResEither.data(UserDetail.fromJson(response.data));
    }
    catch (error) {
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}

export interface UploadProfilePhotoReq {
    userId: UserId;
    photoBlob: Blob;
}

export async function uploadProfilePhoto(req: UploadProfilePhotoReq): Promise<ResEither<AppError, string>> {
    try {
        // Simulate upload delay
        await new Promise(resolve => setTimeout(resolve, 1500));

        // Convert blob to data URL (simulating upload and getting back URL)
        const dataUrl = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(req.photoBlob);
        });

        // Store the photo URL
        userProfilePhotos.set(req.userId, dataUrl);

        return ResEither.data(dataUrl);
    }
    catch (error) {
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}