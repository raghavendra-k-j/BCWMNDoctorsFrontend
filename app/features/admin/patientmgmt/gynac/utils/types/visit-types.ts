export interface VisitItem {
  id: number;
  visit_type: string;
  visit_date: string;
  visit_time?: string;
  seen_by: string;
  consultation_mode?: string;
  recent_weight_change?: string;
  recent_weight_change_comments?: string;
  follow_up_date?: string;
  // Basic Vitals
  weight: number;
  bp: string; // e.g., "120/80"
  pulse?: number;

  // Complaints & Follow-up
  complaints: string;
  risks: string;
  doctor_notes?: string;
  next_visit?: string;
  advice?: string;
  scans?: string[];
  labs?: string[];

  // Billing
  amount_to_collect?: number;

  // ✅ Obstetric History
  menstrual_status?: string;
  menopause_attained_year?: string;
  lmp?: string;
  para?: string;
  contraception?: string;
  cervical_screening_done?: string;
  cervical_screening_type?: string;
  cervical_screening_last_date?: string;
  cervical_screening_result?: string;
  previous_smear?: string;
  menstrual_cycles?: string;

  // ✅ Presenting Complaints
  micturition?: string;
  bowels?: string;

  // ✅ Menstrual Pattern
  menstrual_pattern?: string;
  menarche_age?: string;
  flow?: string;
  cycle_length?: string;
  bleeding_duration?: string;
  pain_with_periods?: string;
  duration_of_pain?: string[];
  inter_menstrual_bleeding?: string;
  post_coital_bleeding?: string;

  // ✅ Physical Examination
  height?: number;
  bmi?: number;
  pallor?: string;
  goiter?: string;
  cvs?: string;
  breasts?: string;
  rs?: string;
  pa?: string;

  // ✅ VE Examination
  ve_vv?: string;
  cervix?: string;
  uterus?: string;
  adnexa?: string;

  // ✅ Assessment
  impression?: string;
  lab_test?: string;

  // ✅ Print Template Fields
  sfh?: number;
  gest_age_weeks?: number;
  gest_age_days?: number;
  presentation?: string;
  fetal_heart?: string;
  plan_of_management?: string;
  tests?: string;
  prescriptions_data?: any[];
  // ✅ Follow-up Details
  follow_up_option?: string;
  number_of_days?: string;
  instructions_for_next_visit?: string;

  // ✅ Comments
  micturition_comments?: string;
  bowels_comments?: string;
  weight_change_comments?: string;
}
