export class UserRoleType {

    public readonly value: string;
    public readonly label: string;

    constructor({ value, label }: { value: string; label: string }) {
        this.value = value;
        this.label = label;
    }

    static DOCTOR = new UserRoleType({ value: "DOCTOR", label: "Doctor" });
    static STAFF = new UserRoleType({ value: "STAFF", label: "Staff" });

    static fromValue(value: string): UserRoleType {
        const role = Object.values(this).find(role => role.value === value);
        if (!role) {
            throw new Error(`Invalid UserRoleType value: ${value}`);
        }
        return role;
    }

    get isDoctor() {
        return this.value === UserRoleType.DOCTOR.value;
    }


}