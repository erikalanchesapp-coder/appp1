import React, { useState } from 'react';
import { X } from 'lucide-react';

interface SaveShiftModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (label: string) => Promise<void>;
  totalItems: number;
  checkedItems: number;
  missingCount: number;
}

export function SaveShiftModal({
  isOpen,
  onClose,
  onSave,
  totalItems,
  checkedItems,
  missingCount,
}: SaveShiftModalProps) {
  const defaultLabel = (() => {
    const now = new Date();
    const day = String(now.getDate()).padStart(2, '0');
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const hour = now.getHours();
    const period = hour < 15 ? 'Abertura' : 'Turno Noite';
    return `${period} · ${day}/${month}`;
  })();

  const [shiftLabel, setShiftLabel] = useState(defaultLabel);
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!shiftLabel.trim()) return;
    setSaving(true);
    try {
      await onSave(shiftLabel.trim());
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="save-shift-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-xs p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-md bg-[#14141A] border border-zinc-800 rounded-t-2xl sm:rounded-2xl p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <h2 id="save-shift-title" className="text-lg font-bold text-white">
            Salvar Conferência do Turno
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela"
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center text-zinc-400 hover:text-white rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-zinc-300 mb-4">
          Registre este retrato da cozinha e estoque no histórico para acompanhar faltas e
          reposições.
        </p>

        <div className="flex items-center gap-3 text-xs font-mono tabular-nums text-zinc-300 border-y border-zinc-800 py-3 mb-5">
          <span>
            Conferidos: <strong className="text-white">{checkedItems}/{totalItems}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Faltando:{' '}
            <strong className={missingCount > 0 ? 'text-yellow-400' : 'text-emerald-400'}>
              {missingCount} itens
            </strong>
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="shift-label-input"
              className="block text-sm font-medium text-zinc-200 mb-1.5"
            >
              Nome do Turno
            </label>
            <input
              id="shift-label-input"
              type="text"
              maxLength={80}
              required
              value={shiftLabel}
              onChange={(e) => setShiftLabel(e.target.value)}
              placeholder="Ex: Sexta Noite · 20 Pizzas"
              className="w-full h-11 px-3.5 text-sm text-white bg-[#0B0B0E] border border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-medium text-zinc-300 hover:bg-zinc-800 rounded-lg transition-colors min-h-[44px]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving || !shiftLabel.trim()}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-red-600 hover:bg-red-500 disabled:opacity-50 rounded-lg transition-colors min-h-[44px]"
            >
              {saving ? 'Salvando...' : 'Registrar Turno'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
