import { makeObservable, observable, computed, action } from "mobx";
import type { AncTimeline } from "@/domain/patientmgmt/models/overview-anc-timeline";
import type { AncVisitRisk } from "@/domain/patientmgmt/models/overview-anc-visit-risk";
import type { last_anc_summary } from "@/domain/patientmgmt/models/overview-last-anc-summary";
import type { PatientOverviewTimeLineListItem } from "@/domain/patientmgmt/models/patient-overview-model";
import { DataState } from "@/ui/utils/data-state";

export class OverviewStore {
  ancTimeline: AncTimeline[] = [];
  ancVisitRisks: AncVisitRisk[] = [];
  last_anc_summary: last_anc_summary[] = [];

  patientDetailState: DataState<PatientOverviewTimeLineListItem> = DataState.init();

  constructor() {
    
    makeObservable(this, {
      ancTimeline: observable,
      ancVisitRisks: observable,
      last_anc_summary: observable,

      loadMockData: action, 
      latestVisit: computed,
      latestRisk: computed,
      last_Anc_summary: computed,
    });

    
  }

  get overviewpatientDetails(): PatientOverviewTimeLineListItem {
          return this.patientDetailState.value!;
      }

  loadMockData() {
    this.ancTimeline = [
      { date: "Jul 18, 2025", ga: "39w 5d", weight: "198 kg", bp: "125/90", pulse: "105", sfh: "105" },
      { date: "Jul 11, 2025", ga: "38w 5d", weight: "198 kg", bp: "110/90", pulse: "108", sfh: "105" },
      { date: "Jul 8, 2025", ga: "38w 2d", weight: "200 kg", bp: "110/90", pulse: "108", sfh: "108" },
      { date: "Jul 1, 2025", ga: "37w 2d", weight: "38 kg", bp: "111/85", pulse: "108", sfh: "108" },
    ];

    this.ancVisitRisks = [
      { date: "Jul 18, 2025", risk: "Bladder damage.", plan: "Do tests and then start treatment.", details: "BP: 125/90, Weight: 198 kg, Pulse: 105, SFH: 308" },
      { date: "Jul 11, 2025", risk: "Heat absorbed in body", plan: "Check blood tests and medications", details: "BP: 110/90, Weight: 198 kg, Pulse: 108" },
      { date: "Jul 8, 2025", risk: "Severe risk in 3–4 weeks", plan: "Immediate scanning required", details: "Weight: 200 kg, Pulse: 108, SFH: 96" },
      { date: "Jul 1, 2025", risk: "Frequent fevers", plan: "Bed rest for 2 weeks", details: "Weight: 38 kg, Pulse: 108, SFH: 308" },
    ];

    this.last_anc_summary = [
      { date: "Jul 18, 2025", ga: "39w 5d", weight: "198 kg", bp: "125/90", pulse: "105", sfh: "105" },
    ];
  }


  get latestVisit() {
    return this.ancTimeline[0];
  }

  get latestRisk() {
    return this.ancVisitRisks[0];
  }

  get last_Anc_summary() {
    return this.last_anc_summary[0];
  }
}

