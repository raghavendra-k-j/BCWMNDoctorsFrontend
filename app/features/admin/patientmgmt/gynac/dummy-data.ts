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
  scans?: string;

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
}

export const INITIAL_VISITS: VisitItem[] = [
    {
      id: 1,
      visit_type: "Gynae Checkup",
      visit_date: "2024-12-01",
      visit_time: "09:00",
      weight: 58.0,
      bp: "110/70",
      consultation_mode: "In-person",
      seen_by: "Dr. Sarah Johnson",
      complaints: "Persistent pelvic pain and irregular cycles for 2 months.",
      risks: "None identified",
      menstrual_status: "Reproductive",
      lmp: "2024-11-20",
      para: "G0P0",
      contraception: "Pill",
      cervical_screening_done: "yes",
      cervical_screening_type: "Pap smear",
      cervical_screening_last_date: "2024-06-15",
      cervical_screening_result: "Normal",
      menstrual_pattern: "irregular",
      menarche_age: "13",
      flow: "heavy",
      cycle_length: "35",
      bleeding_duration: "7",
      pain_with_periods: "yes",
      duration_of_pain: ["Day 1", "Day 2"],
      inter_menstrual_bleeding: "no",
      post_coital_bleeding: "no",
      micturition: "normal",
      bowels: "constipation",
      micturition_comments: "No burning sensation",
      bowels_comments: "Taking fiber supplements",
      height: 165,
      bmi: 21.3,
      pulse: 72,
      pallor: "No",
      goiter: "No",
      cvs: "Normal",
      breasts: "Normal",
      rs: "Clear",
      pa: "Soft",
      ve_vv: "Healthy",
      cervix: "Closed",
      uterus: "Normal size, anteverted",
      adnexa: "No masses",
      impression: "PCOS suspected",
      lab_test: "FSH, LH, Prolactin, Ultrasound Pelvis",
      amount_to_collect: 500,
      next_visit: "2025-01-05",
      follow_up_date: "2025-01-05",
      follow_up_option: "specificDate",
      instructions_for_next_visit: "Review with report"
    },
    {
      id: 2,
      visit_type: "Gynae Follow-up",
      visit_date: "2025-01-05",
      visit_time: "11:30",
      weight: 57.5,
      bp: "115/75",
      consultation_mode: "In-person",
      seen_by: "Dr. Sarah Johnson",
      complaints: "Checking lab results. Pain slightly improved with lifestyle changes.",
      risks: "None identified",
      menstrual_status: "Reproductive",
      lmp: "2024-12-28",
      para: "G0P0",
      contraception: "Pill",
      cervical_screening_done: "yes",
      cervical_screening_type: "Pap smear",
      cervical_screening_last_date: "2024-06-15",
      cervical_screening_result: "Normal",
      menstrual_pattern: "regular",
      menarche_age: "13",
      flow: "moderate",
      cycle_length: "28",
      bleeding_duration: "5",
      pain_with_periods: "yes",
      duration_of_pain: ["Day 1"],
      inter_menstrual_bleeding: "no",
      post_coital_bleeding: "no",
      micturition: "normal",
      bowels: "normal",
      height: 165,
      bmi: 21.1,
      pulse: 68,
      pallor: "No",
      goiter: "No",
      cvs: "Normal",
      breasts: "Normal",
      rs: "Clear",
      pa: "Soft, non-tender",
      ve_vv: "Healthy",
      cervix: "Normal",
      uterus: "Normal",
      adnexa: "Normal",
      impression: "Hormonal imbalance stabilized",
      lab_test: "None",
      amount_to_collect: 300,
      next_visit: "2025-04-05",
      follow_up_date: "2025-04-05",
      follow_up_option: "days", 
      number_of_days: "90",
      instructions_for_next_visit: "Continue current medication"
    }
  ];
