export type ChecklistPart = 'part1' | 'part2' | 'part3';

export type NavSection = 'checklist' | 'compras' | 'historico' | 'gerenciar';

export type PartFilter = 'all' | ChecklistPart | 'missing';

export interface ChecklistItem {
  id: string;
  name: string;
  part: ChecklistPart;
  targetQty: number;
  currentQty: number;
  unit: string;
  portionsNote: string;
  checked: boolean;
  sortOrder: number;
  updatedAt?: unknown;
}

export interface ShiftLog {
  id: string;
  shiftLabel: string;
  totalItems: number;
  checkedItems: number;
  missingCount: number;
  missingSummary: string;
  createdAtMs: number;
}
