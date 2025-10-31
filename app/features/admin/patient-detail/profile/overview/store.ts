import { makeObservable, observable, computed, action } from "mobx";
import type { AncTimeline } from "@/domain/patientmgmt/models/overview-anc-timeline";
import type { AncVisitRisk } from "@/domain/patientmgmt/models/overview-anc-visit-risk";

import type { LastAncSummary } from "@/domain/patientmgmt/models/overview-last-anc-summary";
import type { PatientOverviewTimeLineListItem } from "@/domain/patientmgmt/models/patient-overview-model";
import { DataState } from "@/ui/utils/data-state";

export class OverviewStore {
  ancTimeline: AncTimeline[] = [];
  ancVisitRisks: AncVisitRisk[] = [];
  lastAncSummary: LastAncSummary[] = [];

  patientDetailState: DataState<PatientOverviewTimeLineListItem> = DataState.init();

  constructor() {
    
    makeObservable(this, {
      ancTimeline: observable,
      ancVisitRisks: observable,
      lastAncSummary: observable,

      loadMockData: action, 
      latestVisit: computed,
      latestRisk: computed,
      LastAncSummary: computed,
    });

    
  }

  get overviewpatientDetails(): PatientOverviewTimeLineListItem {
          return this.patientDetailState.value!;
      }

  loadMockData() {
    this.ancTimeline = [
      { date: "Jul 18, 2025", ga: "39w 5d", weight: "198 kg", bp: "125/90", pulse: "105", sfh: "105" },
      
    ];

    this.ancVisitRisks = [
      { date: "Jul 18, 2025", risk: "Bladder damage.", plan: "Do tests and then start treatment.", details: "BP: 125/90, Weight: 198 kg, Pulse: 105, SFH: 308" },
      
    ];

    this.lastAncSummary = [
      { date: "Jul 18, 2025", ga: "39w 5d", weight: "198 kg", bp: "125/90", pulse: "105", sfh: "105" },
    ];
  }


  get latestVisit() {
    return this.ancTimeline[0];
  }

  get latestRisk() {
    return this.ancVisitRisks[0];
  }

  get LastAncSummary() {
    return this.lastAncSummary[0];
  }
}

