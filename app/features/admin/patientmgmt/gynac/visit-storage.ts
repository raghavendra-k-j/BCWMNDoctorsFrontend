import { INITIAL_VISITS } from "./dummy-data";
import type { VisitItem } from "./dummy-data";

export class VisitStorage {
  private static visits: VisitItem[] = [...INITIAL_VISITS];

  private static nextId = 3;

  static getAll(): VisitItem[] {
    return [...this.visits];
  }

  static add(visit: Omit<VisitItem, 'id'>): VisitItem {
    const newVisit: VisitItem = {
      ...visit,
      id: this.nextId++,
    };
    this.visits.unshift(newVisit); // Add to beginning
    console.log(' VisitStorage.add() called, new gynac visit:', newVisit);
    console.log('Total gynac visits now:', this.visits.length);
    return newVisit;
  }

  static update(id: number, visit: Partial<VisitItem>): VisitItem | null {
    const index = this.visits.findIndex(v => v.id === id);
    if (index === -1) return null;

    this.visits[index] = { ...this.visits[index], ...visit };
    console.log(' VisitStorage.update() called, updated gynac visit:', this.visits[index]);
    return this.visits[index];
  }

  static delete(id: number): boolean {
    const index = this.visits.findIndex(v => v.id === id);
    if (index === -1) return false;

    this.visits.splice(index, 1);
    return true;
  }

  static getById(id: number): VisitItem | null {
    return this.visits.find(v => v.id === id) || null;
  }
}
