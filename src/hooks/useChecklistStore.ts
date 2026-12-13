import { useCallback, useEffect, useState } from 'react';
import { createDefaultChecklistItems } from '../data/defaultChecklist';
import { ChecklistItem, ChecklistPart, ShiftLog } from '../types';

const LOCAL_ITEMS_KEY = 'erika_lanches_items_v1';
const LOCAL_SHIFTS_KEY = 'erika_lanches_shifts_v1';

function clampString(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

function clampQty(value: number): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  return Math.min(10000, Math.round(value * 100) / 100);
}

function loadLocalItems(): ChecklistItem[] {
  try {
    const raw = localStorage.getItem(LOCAL_ITEMS_KEY);
    if (!raw) return createDefaultChecklistItems();
    const parsed = JSON.parse(raw) as ChecklistItem[];
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return createDefaultChecklistItems();
  } catch {
    return createDefaultChecklistItems();
  }
}

function loadLocalShifts(): ShiftLog[] {
  try {
    const raw = localStorage.getItem(LOCAL_SHIFTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ShiftLog[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function useChecklistStore() {
  const [items, setItems] = useState<ChecklistItem[]>(() => loadLocalItems());
  const [shiftLogs, setShiftLogs] = useState<ShiftLog[]>(() => loadLocalShifts());

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_ITEMS_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_SHIFTS_KEY, JSON.stringify(shiftLogs));
    } catch {
      // Ignore storage quota errors
    }
  }, [shiftLogs]);

  const toggleItemChecked = useCallback((itemId: string) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== itemId) return item;
        const nextChecked = !item.checked;
        const nextQty = nextChecked
          ? item.currentQty > 0
            ? item.currentQty
            : item.targetQty
          : item.currentQty;
        return { ...item, checked: nextChecked, currentQty: nextQty };
      }),
    );
  }, []);

  const setItemQuantity = useCallback((itemId: string, rawQty: number) => {
    const nextQty = clampQty(rawQty);
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== itemId) return item;
        const nextChecked = nextQty >= item.targetQty && item.targetQty > 0;
        return { ...item, currentQty: nextQty, checked: nextChecked };
      }),
    );
  }, []);

  const markPartChecked = useCallback((part: ChecklistPart, checked: boolean) => {
    setItems((prev) =>
      prev.map((item) =>
        item.part === part
          ? {
              ...item,
              checked,
              currentQty: checked
                ? item.currentQty > 0
                  ? item.currentQty
                  : item.targetQty
                : 0,
            }
          : item,
      ),
    );
  }, []);

  const resetShift = useCallback(() => {
    setItems((prev) => prev.map((item) => ({ ...item, checked: false, currentQty: 0 })));
  }, []);

  const addItem = useCallback(
    async (input: {
      name: string;
      part: ChecklistPart;
      targetQty: number;
      unit: string;
      portionsNote: string;
    }) => {
      const newId = `item_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      setItems((prev) => {
        const maxOrder = prev.reduce((max, i) => Math.max(max, i.sortOrder), 0);
        const newItem: ChecklistItem = {
          id: newId,
          name: clampString(input.name, 120),
          part: input.part,
          targetQty: clampQty(input.targetQty),
          currentQty: 0,
          unit: clampString(input.unit, 40) || 'un',
          portionsNote: clampString(input.portionsNote, 80),
          checked: false,
          sortOrder: maxOrder + 1,
        };
        return [...prev, newItem];
      });
    },
    [],
  );

  const updateItemDetails = useCallback(
    async (
      itemId: string,
      patch: {
        name: string;
        part: ChecklistPart;
        targetQty: number;
        unit: string;
        portionsNote: string;
      },
    ) => {
      setItems((prev) =>
        prev.map((item) =>
          item.id === itemId
            ? {
                ...item,
                name: clampString(patch.name, 120) || item.name,
                part: patch.part,
                targetQty: clampQty(patch.targetQty),
                unit: clampString(patch.unit, 40) || item.unit,
                portionsNote: clampString(patch.portionsNote, 80),
              }
            : item,
        ),
      );
    },
    [],
  );

  const deleteItem = useCallback(async (itemId: string) => {
    setItems((prev) => prev.filter((item) => item.id !== itemId));
  }, []);

  const restoreDefaultChecklist = useCallback(async () => {
    setItems(createDefaultChecklistItems());
  }, []);

  const saveShiftSnapshot = useCallback(
    async (shiftLabel: string) => {
      const missingItems = items.filter(
        (i) => !i.checked || (i.targetQty > 0 && i.currentQty < i.targetQty),
      );
      const checkedCount = items.length - missingItems.length;
      const summaryLines = missingItems.map((i) => {
        const remaining = Math.max(0, Math.round((i.targetQty - i.currentQty) * 100) / 100);
        const qtyText = remaining > 0 ? `${remaining} ${i.unit}` : `${i.targetQty} ${i.unit}`;
        return `${i.name} (${qtyText})`;
      });
      const missingSummary = clampString(
        summaryLines.length > 0 ? summaryLines.join('; ') : 'Estoque completo para o turno.',
        4000,
      );
      const cleanLabel = clampString(shiftLabel, 80) || 'Turno Delivery';
      const logId = `shift_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

      const newLog: ShiftLog = {
        id: logId,
        shiftLabel: cleanLabel,
        totalItems: items.length,
        checkedItems: checkedCount,
        missingCount: missingItems.length,
        missingSummary,
        createdAtMs: Date.now(),
      };

      setShiftLogs((prev) => [newLog, ...prev].slice(0, 100));
    },
    [items],
  );

  const deleteShiftLog = useCallback((logId: string) => {
    setShiftLogs((prev) => prev.filter((log) => log.id !== logId));
  }, []);

  const exportBackupJson = useCallback(() => {
    return JSON.stringify({ items, shiftLogs, exportedAt: new Date().toISOString() }, null, 2);
  }, [items, shiftLogs]);

  const importBackupJson = useCallback((rawText: string): boolean => {
    try {
      const parsed = JSON.parse(rawText) as {
        items?: ChecklistItem[];
        shiftLogs?: ShiftLog[];
      };
      if (!Array.isArray(parsed.items) || parsed.items.length === 0) {
        return false;
      }
      setItems(parsed.items);
      if (Array.isArray(parsed.shiftLogs)) {
        setShiftLogs(parsed.shiftLogs);
      }
      return true;
    } catch {
      return false;
    }
  }, []);

  return {
    items,
    shiftLogs,
    toggleItemChecked,
    setItemQuantity,
    markPartChecked,
    resetShift,
    addItem,
    updateItemDetails,
    deleteItem,
    restoreDefaultChecklist,
    saveShiftSnapshot,
    deleteShiftLog,
    exportBackupJson,
    importBackupJson,
  };
}
