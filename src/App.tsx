import { useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { ChecklistView } from './components/ChecklistView';
import { ManageItemsView } from './components/ManageItemsView';
import { SaveShiftModal } from './components/SaveShiftModal';
import { ShiftHistoryView } from './components/ShiftHistoryView';
import { ShoppingListView } from './components/ShoppingListView';
import { TopBar } from './components/TopBar';
import { useChecklistStore } from './hooks/useChecklistStore';
import { NavSection } from './types';

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('checklist');
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const store = useChecklistStore();

  const summary = useMemo(() => {
    const total = store.items.length;
    const missing = store.items.filter(
      (i) => !i.checked || (i.targetQty > 0 && i.currentQty < i.targetQty),
    ).length;
    const checked = total - missing;
    return { total, checked, missing };
  }, [store.items]);

  async function handleSaveShift(label: string) {
    await store.saveShiftSnapshot(label);
    setSavedNotice(`Turno "${label}" registrado no histórico.`);
    setTimeout(() => setSavedNotice(null), 3500);
  }

  return (
    <div className="min-h-screen bg-[#0B0B0E] text-zinc-100 flex flex-col">
      <TopBar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        onOpenSaveShift={() => setSaveModalOpen(true)}
        missingCount={summary.missing}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-6 pb-24 md:pb-12 space-y-6">
        {savedNotice ? (
          <div
            role="status"
            className="bg-emerald-950/60 border border-emerald-700/60 text-emerald-100 px-4 py-3 rounded-xl flex items-center justify-between gap-3 text-sm"
          >
            <div className="flex items-center gap-2 font-medium">
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{savedNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => setActiveSection('historico')}
              className="text-xs font-semibold text-yellow-400 hover:text-yellow-300 underline underline-offset-2 whitespace-nowrap"
            >
              Ver histórico
            </button>
          </div>
        ) : null}

        {activeSection === 'checklist' ? (
          <ChecklistView
            items={store.items}
            onToggleItem={store.toggleItemChecked}
            onChangeQty={store.setItemQuantity}
            onMarkPart={store.markPartChecked}
            onResetShift={store.resetShift}
            onAddItem={store.addItem}
            onNavigateToShopping={() => setActiveSection('compras')}
          />
        ) : null}

        {activeSection === 'compras' ? (
          <ShoppingListView
            items={store.items}
            onBackToChecklist={() => setActiveSection('checklist')}
          />
        ) : null}

        {activeSection === 'historico' ? (
          <ShiftHistoryView
            logs={store.shiftLogs}
            onDeleteLog={store.deleteShiftLog}
            onOpenSaveShift={() => setSaveModalOpen(true)}
          />
        ) : null}

        {activeSection === 'gerenciar' ? (
          <ManageItemsView
            items={store.items}
            onAddItem={store.addItem}
            onUpdateItem={store.updateItemDetails}
            onDeleteItem={store.deleteItem}
            onRestoreDefaults={store.restoreDefaultChecklist}
            onExportBackup={store.exportBackupJson}
            onImportBackup={store.importBackupJson}
          />
        ) : null}
      </main>

      <SaveShiftModal
        isOpen={saveModalOpen}
        onClose={() => setSaveModalOpen(false)}
        onSave={handleSaveShift}
        totalItems={summary.total}
        checkedItems={summary.checked}
        missingCount={summary.missing}
      />
    </div>
  );
}
