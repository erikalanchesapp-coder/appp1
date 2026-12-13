import React, { useRef, useState } from 'react';
import { Download, Plus, RotateCcw, Trash2, Upload } from 'lucide-react';
import { PART_META } from '../data/defaultChecklist';
import { ChecklistItem, ChecklistPart } from '../types';

interface ManageItemsViewProps {
  items: ChecklistItem[];
  onAddItem: (input: {
    name: string;
    part: ChecklistPart;
    targetQty: number;
    unit: string;
    portionsNote: string;
  }) => Promise<void>;
  onUpdateItem: (
    id: string,
    patch: {
      name: string;
      part: ChecklistPart;
      targetQty: number;
      unit: string;
      portionsNote: string;
    },
  ) => Promise<void>;
  onDeleteItem: (id: string) => Promise<void>;
  onRestoreDefaults: () => Promise<void>;
  onExportBackup: () => string;
  onImportBackup: (rawText: string) => boolean;
}

export function ManageItemsView({
  items,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
  onRestoreDefaults,
  onExportBackup,
  onImportBackup,
}: ManageItemsViewProps) {
  const [name, setName] = useState('');
  const [part, setPart] = useState<ChecklistPart>('part1');
  const [targetQty, setTargetQty] = useState('1');
  const [unit, setUnit] = useState('unidades');
  const [portionsNote, setPortionsNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<{
    name: string;
    part: ChecklistPart;
    targetQty: string;
    unit: string;
    portionsNote: string;
  } | null>(null);

  const [confirmRestore, setConfirmRestore] = useState(false);
  const [backupMessage, setBackupMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  function handleDownloadBackup() {
    const json = onExportBackup();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `erika-lanches-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setBackupMessage('Backup baixado com sucesso.');
    setTimeout(() => setBackupMessage(null), 3000);
  }

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const ok = onImportBackup(text);
    setBackupMessage(
      ok ? 'Backup restaurado com sucesso.' : 'Arquivo inválido. Selecione um backup .json.',
    );
    e.target.value = '';
    setTimeout(() => setBackupMessage(null), 3500);
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    try {
      await onAddItem({
        name: name.trim(),
        part,
        targetQty: Math.max(0, Number(targetQty) || 0),
        unit: unit.trim() || 'un',
        portionsNote: portionsNote.trim(),
      });
      setName('');
      setTargetQty('1');
      setPortionsNote('');
    } finally {
      setSubmitting(false);
    }
  }

  function startEdit(item: ChecklistItem) {
    setEditingId(item.id);
    setEditDraft({
      name: item.name,
      part: item.part,
      targetQty: String(item.targetQty),
      unit: item.unit,
      portionsNote: item.portionsNote,
    });
  }

  async function saveEdit(id: string) {
    if (!editDraft || !editDraft.name.trim()) return;
    await onUpdateItem(id, {
      name: editDraft.name.trim(),
      part: editDraft.part,
      targetQty: Math.max(0, Number(editDraft.targetQty) || 0),
      unit: editDraft.unit.trim() || 'un',
      portionsNote: editDraft.portionsNote.trim(),
    });
    setEditingId(null);
    setEditDraft(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Gerenciar Itens do Checklist
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Adicione novos insumos, edite metas ou restaure a lista padrão de 37 itens.
          </p>
        </div>

        {confirmRestore ? (
          <div className="flex items-center gap-2 bg-red-950/60 border border-red-700/70 rounded-lg px-3 py-2">
            <span className="text-xs font-medium text-red-200">Restaurar 37 itens padrão?</span>
            <button
              type="button"
              onClick={async () => {
                await onRestoreDefaults();
                setConfirmRestore(false);
              }}
              className="px-3 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-500 rounded transition-colors"
            >
              Sim, restaurar
            </button>
            <button
              type="button"
              onClick={() => setConfirmRestore(false)}
              className="px-2.5 py-1.5 text-xs font-medium text-zinc-300 hover:bg-zinc-800 rounded transition-colors"
            >
              Cancelar
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmRestore(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-zinc-200 bg-[#14141A] border border-zinc-800 hover:bg-zinc-800 rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
          >
            <RotateCcw className="w-4 h-4 text-yellow-400" />
            <span>Restaurar Lista Padrão</span>
          </button>
        )}
      </div>

      {/* Add Item Form */}
      <form
        onSubmit={handleCreate}
        className="bg-[#14141A] border border-zinc-800 rounded-xl p-5 space-y-4"
      >
        <h2 className="text-base font-bold text-white">Adicionar Novo Item</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="lg:col-span-2">
            <label htmlFor="new-name" className="block text-xs font-medium text-zinc-300 mb-1">
              Nome do Item
            </label>
            <input
              id="new-name"
              type="text"
              required
              maxLength={120}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Bacon Fatiado"
              className="w-full h-11 px-3 text-sm text-white placeholder:text-zinc-500 bg-[#0B0B0E] border border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
            />
          </div>

          <div>
            <label htmlFor="new-part" className="block text-xs font-medium text-zinc-300 mb-1">
              Parte
            </label>
            <select
              id="new-part"
              value={part}
              onChange={(e) => setPart(e.target.value as ChecklistPart)}
              className="w-full h-11 px-3 text-sm text-white bg-[#0B0B0E] border border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
            >
              <option value="part1">Parte 1 · Insumos</option>
              <option value="part2">Parte 2 · Sachês</option>
              <option value="part3">Parte 3 · Embalagens</option>
            </select>
          </div>

          <div>
            <label htmlFor="new-qty" className="block text-xs font-medium text-zinc-300 mb-1">
              Meta + Unidade
            </label>
            <div className="flex gap-1.5">
              <input
                id="new-qty"
                type="number"
                min={0}
                max={10000}
                step="0.5"
                value={targetQty}
                onChange={(e) => setTargetQty(e.target.value)}
                className="w-20 h-11 px-2.5 text-sm font-mono tabular-nums text-white bg-[#0B0B0E] border border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              />
              <input
                type="text"
                maxLength={40}
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="kg, un"
                aria-label="Unidade"
                className="flex-1 min-w-0 h-11 px-2.5 text-sm text-white placeholder:text-zinc-500 bg-[#0B0B0E] border border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>
          </div>

          <div>
            <label htmlFor="new-note" className="block text-xs font-medium text-zinc-300 mb-1">
              Observação / Porções
            </label>
            <input
              id="new-note"
              type="text"
              maxLength={80}
              value={portionsNote}
              onChange={(e) => setPortionsNote(e.target.value)}
              placeholder="Ex: 10 porções"
              className="w-full h-11 px-3 text-sm text-white placeholder:text-zinc-500 bg-[#0B0B0E] border border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting || !name.trim()}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-red-600 hover:bg-red-500 disabled:opacity-50 rounded-lg transition-colors min-h-[44px]"
          >
            <Plus className="w-4 h-4" />
            <span>{submitting ? 'Adicionando...' : 'Adicionar ao Checklist'}</span>
          </button>
        </div>
      </form>

      {/* Existing Items Table */}
      <div className="bg-[#14141A] border border-zinc-800 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 bg-[#1A1A22] border-b border-zinc-800 flex items-center justify-between">
          <h2 className="text-sm sm:text-base font-bold text-white">
            Itens Cadastrados ({items.length})
          </h2>
        </div>

        <ul className="divide-y divide-zinc-800">
          {items.map((item) => {
            const isEditing = editingId === item.id && editDraft !== null;
            return (
              <li key={item.id} className="px-5 py-3.5">
                {isEditing && editDraft ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 items-center">
                    <input
                      type="text"
                      maxLength={120}
                      value={editDraft.name}
                      onChange={(e) => setEditDraft({ ...editDraft, name: e.target.value })}
                      className="lg:col-span-2 h-10 px-3 text-sm text-white bg-[#0B0B0E] border border-zinc-700 rounded-lg"
                    />
                    <select
                      value={editDraft.part}
                      onChange={(e) =>
                        setEditDraft({ ...editDraft, part: e.target.value as ChecklistPart })
                      }
                      className="h-10 px-2.5 text-sm text-white bg-[#0B0B0E] border border-zinc-700 rounded-lg"
                    >
                      <option value="part1">Parte 1</option>
                      <option value="part2">Parte 2</option>
                      <option value="part3">Parte 3</option>
                    </select>
                    <div className="flex gap-1.5">
                      <input
                        type="number"
                        min={0}
                        max={10000}
                        step="0.5"
                        value={editDraft.targetQty}
                        onChange={(e) =>
                          setEditDraft({ ...editDraft, targetQty: e.target.value })
                        }
                        className="w-20 h-10 px-2 text-sm font-mono tabular-nums text-white bg-[#0B0B0E] border border-zinc-700 rounded-lg"
                      />
                      <input
                        type="text"
                        maxLength={40}
                        value={editDraft.unit}
                        onChange={(e) => setEditDraft({ ...editDraft, unit: e.target.value })}
                        className="flex-1 min-w-0 h-10 px-2 text-sm text-white bg-[#0B0B0E] border border-zinc-700 rounded-lg"
                      />
                    </div>
                    <input
                      type="text"
                      maxLength={80}
                      value={editDraft.portionsNote}
                      onChange={(e) =>
                        setEditDraft({ ...editDraft, portionsNote: e.target.value })
                      }
                      placeholder="Porções / nota"
                      className="h-10 px-2.5 text-sm text-white bg-[#0B0B0E] border border-zinc-700 rounded-lg"
                    />
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => saveEdit(item.id)}
                        className="px-3 py-2 text-xs font-semibold text-zinc-950 bg-yellow-400 hover:bg-yellow-300 rounded-lg min-h-[40px]"
                      >
                        Salvar
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(null);
                          setEditDraft(null);
                        }}
                        className="px-3 py-2 text-xs font-medium text-zinc-300 hover:bg-zinc-800 rounded-lg min-h-[40px]"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-white">{item.name}</div>
                      <div className="text-xs text-zinc-400 mt-0.5 flex flex-wrap items-center gap-1.5">
                        <span className="text-yellow-400/90">{PART_META[item.part].shortTitle}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums text-zinc-300">
                          Meta: {item.targetQty} {item.unit}
                        </span>
                        {item.portionsNote ? (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{item.portionsNote}</span>
                          </>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEdit(item)}
                        className="px-3 py-2 text-xs font-medium text-zinc-200 bg-zinc-800 hover:bg-zinc-700 rounded-lg transition-colors min-h-[40px]"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        aria-label={`Remover ${item.name}`}
                        onClick={() => onDeleteItem(item.id)}
                        className="min-h-[40px] min-w-[40px] flex items-center justify-center text-zinc-500 hover:text-red-400 hover:bg-red-950/50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {/* Free Local Backup */}
      <div className="bg-[#14141A] border border-zinc-800 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-white">Backup Local Gratuito</h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Seus itens e turnos ficam salvos neste aparelho sem custo. Baixe ou importe um arquivo
            JSON para transferir entre aparelhos.
          </p>
          {backupMessage ? (
            <p className="text-xs font-medium text-yellow-400 mt-1.5">{backupMessage}</p>
          ) : null}
        </div>

        <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileSelect}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium text-zinc-200 bg-zinc-800 hover:bg-zinc-700 rounded-lg transition-colors min-h-[44px]"
          >
            <Upload className="w-4 h-4 text-yellow-400" />
            <span>Importar Backup</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadBackup}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-semibold text-zinc-950 bg-yellow-400 hover:bg-yellow-300 rounded-lg transition-colors min-h-[44px]"
          >
            <Download className="w-4 h-4" />
            <span>Baixar Backup</span>
          </button>
        </div>
      </div>
    </div>
  );
}
