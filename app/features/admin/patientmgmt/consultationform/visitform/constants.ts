/**
 * Visit Form Constants
 * 
 * Contains all constant values and option classes for the visit form.
 */

// Visit Category Options (First-time, Follow-up, Reports review, Triage)
export class VisitType {
    constructor(public value: string, public label: string) { }
    static readonly OPD_VISIT = new VisitType("OPD Visit", "OPD Visit");
    static readonly FIRST_TIME = new VisitType("First-time", "First-time");
    static readonly FOLLOW_UP = new VisitType("Follow-up", "Follow-up");
    static readonly REPORTS_REVIEW = new VisitType("Reports review", "Reports review");
    static readonly TRIAGE = new VisitType("Triage", "Triage");

    static readonly values = [
        VisitType.OPD_VISIT,
        VisitType.FIRST_TIME,
        VisitType.FOLLOW_UP,
        VisitType.REPORTS_REVIEW,
        VisitType.TRIAGE,

    ];
}

// Visit Type Options (ANC / PNC / Others)
export class VisitCategory {
    constructor(public value: string, public label: string) { }

    static readonly ANC = new VisitCategory("ANC", "ANC");
    static readonly PNC = new VisitCategory("PNC", "PNC");
    static readonly OTHERS = new VisitCategory("Others", "Others");

    static readonly values = [
        VisitCategory.ANC,
        VisitCategory.PNC,
        VisitCategory.OTHERS
    ];
}
