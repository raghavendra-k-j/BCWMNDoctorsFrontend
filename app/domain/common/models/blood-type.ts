import { BloodGroup } from "./blood-group";
import { RhFactor } from "./rh-factor";

export class BloodType {

    public readonly value: string;
    public readonly label: string;
    public readonly group: BloodGroup;
    public readonly rhFactor: RhFactor;

    private constructor({ value, label, group, rhFactor }: { value: string; label: string; group: BloodGroup; rhFactor: RhFactor }) {
        this.value = value;
        this.label = label;
        this.group = group;
        this.rhFactor = rhFactor;
    }

    static A_POSITIVE = new BloodType({ value: "A_POSITIVE", label: "A+", group: BloodGroup.A, rhFactor: RhFactor.POSITIVE });
    static A_NEGATIVE = new BloodType({ value: "A_NEGATIVE", label: "A-", group: BloodGroup.A, rhFactor: RhFactor.NEGATIVE });

    static B_POSITIVE = new BloodType({ value: "B_POSITIVE", label: "B+", group: BloodGroup.B, rhFactor: RhFactor.POSITIVE });
    static B_NEGATIVE = new BloodType({ value: "B_NEGATIVE", label: "B-", group: BloodGroup.B, rhFactor: RhFactor.NEGATIVE });

    static AB_POSITIVE = new BloodType({ value: "AB_POSITIVE", label: "AB+", group: BloodGroup.AB, rhFactor: RhFactor.POSITIVE });
    static AB_NEGATIVE = new BloodType({ value: "AB_NEGATIVE", label: "AB-", group: BloodGroup.AB, rhFactor: RhFactor.NEGATIVE });

    static O_POSITIVE = new BloodType({ value: "O_POSITIVE", label: "O+", group: BloodGroup.O, rhFactor: RhFactor.POSITIVE });
    static O_NEGATIVE = new BloodType({ value: "O_NEGATIVE", label: "O-", group: BloodGroup.O, rhFactor: RhFactor.NEGATIVE });

    public static readonly values: BloodType[] = [
        BloodType.A_POSITIVE, BloodType.A_NEGATIVE,
        BloodType.B_POSITIVE, BloodType.B_NEGATIVE,
        BloodType.AB_POSITIVE, BloodType.AB_NEGATIVE,
        BloodType.O_POSITIVE, BloodType.O_NEGATIVE
    ];

    private static readonly _bloodTypes = new Map<string, BloodType>(
        BloodType.values.map(bt => [bt.value, bt])
    );

    static fromValue(value: string): BloodType | null {
        if (value == null || value.trim() === "") return null;
        return this._bloodTypes.get(value) || null;
    }

    static fromGroupAndRh(group: BloodGroup, rh: RhFactor): BloodType | null {
        return this.values.find(bt => bt.group === group && bt.rhFactor === rh) || null;
    }
}