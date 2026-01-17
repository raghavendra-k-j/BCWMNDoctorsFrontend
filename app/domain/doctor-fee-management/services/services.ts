import { ConsultationMode, type DoctorFee, DoctorFeeStatus, DoctorFeeType } from "../models/model";

export const getDoctorFeesDummy = async (): Promise<DoctorFee[]> => {
    return [
        {
            id: "1",
            branchId: "b1",
            branchName: "Main Branch",
            doctorId: "d1",
            doctorName: "Dr. Alice Johnson",
            mode: ConsultationMode.Online,
            type: DoctorFeeType.FirstTime,
            fees: 500,
            status: DoctorFeeStatus.Active,
        },
        {
            id: "2",
            branchId: "b1",
            branchName: "Main Branch",
            doctorId: "d2",
            doctorName: "Dr. Bob Smith",
            mode: ConsultationMode.Offline,
            type: DoctorFeeType.FollowUp,
            fees: 300,
            status: DoctorFeeStatus.Active,
        },
        {
            id: "3",
            branchId: "b2",
            branchName: "West Wing",
            doctorId: "d3",
            doctorName: "Dr. Carol White",
            mode: ConsultationMode.Online,
            type: DoctorFeeType.ReportsReview,
            fees: 150,
            status: DoctorFeeStatus.Inactive,
        },
        {
            id: "4",
            branchId: "b2",
            branchName: "West Wing",
            doctorId: "d1",
            doctorName: "Dr. Alice Johnson",
            mode: ConsultationMode.Offline,
            type: DoctorFeeType.FirstTime,
            fees: 600,
            status: DoctorFeeStatus.Active,
        },
    ];
};

export const deleteDoctorFeeDummy = async (id: string): Promise<void> => {
    console.log(`Deleting doctor fee with id: ${id}`);
    return Promise.resolve();
};
