export type PatientProfileNumber = string | number;

export type NewPatientListItem = {
  id?: PatientProfileNumber;
  hospitalId?: string;
  fullName?: string;
  dateOfBirth?: string;
  phone?: string;
  whatsappNumber?: string;
  email?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  emergencyContactRelationship?: string;
};

export class NewPatientListItemDetails {
  public readonly id?: PatientProfileNumber;
  public readonly hospitalId?: string;
  public readonly fullName?: string;
  public readonly dateOfBirth?: string;
  public readonly phone?: string;
  public readonly whatsappNumber?: string;
  public readonly email?: string;
  public readonly address?: string;
  public readonly city?: string;
  public readonly state?: string;
  public readonly country?: string;
  public readonly emergencyContactName?: string;
  public readonly emergencyContactPhone?: string;
  public readonly emergencyContactRelationship?: string;

  constructor(props: NewPatientListItemDetails) {
    Object.assign(this, props);
  }

  static fromJson(json: Record<string, any>): NewPatientListItem {
  return {
    id: json.id,
    hospitalId: json.hospitalId,
    fullName: json.fullName,
    dateOfBirth: json.dateOfBirth,
    phone: json.phone,
    whatsappNumber: json.whatsappNumber,
    email: json.email,
    address: json.address,
    city: json.city,
    state: json.state,
    country: json.country,
    emergencyContactName: json.emergencyContactName,
    emergencyContactPhone: json.emergencyContactPhone,
    emergencyContactRelationship: json.emergencyContactRelationship,
  };
}
}
