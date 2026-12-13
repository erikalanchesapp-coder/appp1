import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Minus,
  Plus,
  RotateCcw,
  Search,
  ShoppingCart,
} from 'lucide-react';
import { PART_META } from '../data/defaultChecklist';
import { ChecklistItem, ChecklistPart, PartFilter } from '../types';
import { BrandMark } from './BrandMark';

interface ChecklistViewProps {
  items: ChecklistItem[];
  onToggleItem: (id: string) => void;
  onChangeQty: (id: string, qty: number) => void;
  onMarkPart: (part: ChecklistPart, checked: boolean) => void;
  onResetShift: () => void;
  onAddItem: (input: {
    name: string;
    part: ChecklistPart;
    targetQty: number;
    unit: string;
    portionsNote: string;
  }) => Promise<void>;
  onNavigateToShopping: () => void;
}

const FILTER_TABS: { id: PartFilter; label: string }[] = [
  { id: 'all', label: 'Todos' },
  { id: 'part1', label: 'Parte 1 · Insumos' },
  { id: 'part2', label: 'Parte 2 · Sachês' },
  { id: 'part3', label: 'Parte 3 · Embalagens' },
  { id: 'missing', label: 'Faltando' },
];

export function ChecklistView({
  items,
  onToggleItem,
  onChangeQty,
  onMarkPart,
  onResetShift,
  onAddItem,
  onNavigateToShopping,
}: ChecklistViewProps) {
  const [partFilter, setPartFilter] = useState<PartFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [copiedMsg, setCopiedMsg] = useState(false);
  const [addingInPart, setAddingInPart] = useState<ChecklistPart | null>(null);
  const [newName, setNewName] = useState('');
  const [newQty, setNewQty] = useState('1');
  const [newUnit, setNewUnit] = useState('unidades');
  const [newNote, setNewNote] = useState('');
  const [addingBusy, setAddingBusy] = useState(false);

  const stats = useMemo(() => {
    const total = items.length;
    const completed = items.filter((i) => i.checked).length;
    const missing = items.filter(
      (i) => !i.checked || (i.targetQty > 0 && i.currentQty < i.targetQty),
    );
    const byPart = (['part1', 'part2', 'part3'] as ChecklistPart[]).map((part) => {
      const group = items.filter((i) => i.part === part);
      const done = group.filter((i) => i.checked).length;
      return { part, total: group.length, done };
    });
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, missing, byPart, percent };
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (partFilter === 'missing') {
        const isMissing =
          !item.checked || (item.targetQty > 0 && item.currentQty < item.targetQty);
        if (!isMissing) return false;
      } else if (partFilter !== 'all' && item.part !== partFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.portionsNote.toLowerCase().includes(q) ||
        item.unit.toLowerCase().includes(q)
      );
    });
  }, [items, partFilter, searchQuery]);

  const groupedSections = useMemo(() => {
    const parts: ChecklistPart[] = ['part1', 'part2', 'part3'];
    return parts
      .map((part) => ({
        part,
        meta: PART_META[part],
        items: filteredItems.filter((i) => i.part === part),
      }))
      .filter((section) => {
        if (section.items.length > 0) return true;
        if (!searchQuery.trim() && (partFilter === 'all' || partFilter === section.part)) {
          return true;
        }
        return false;
      });
  }, [filteredItems, partFilter, searchQuery]);

  function openAddInPart(part: ChecklistPart) {
    if (addingInPart === part) {
      setAddingInPart(null);
      return;
    }
    setAddingInPart(part);
    setNewName('');
    setNewQty(part === 'part2' ? '20' : '1');
    setNewUnit(part === 'part2' ? 'pizzas' : 'unidades');
    setNewNote(part === 'part2' ? 'Saquinho de 8g' : '');
  }

  async function handleQuickAddSubmit(e: React.FormEvent, part: ChecklistPart) {
    e.preventDefault();
    if (!newName.trim()) return;
    setAddingBusy(true);
    try {
      await onAddItem({
        name: newName.trim(),
        part,
        targetQty: Math.max(0, Number(newQty) || 0),
        unit: newUnit.trim() || 'un',
        portionsNote: newNote.trim(),
      });
      setAddingInPart(null);
      setNewName('');
      setNewNote('');
    } finally {
      setAddingBusy(false);
    }
  }

  async function handleCopyMissingQuick() {
    if (stats.missing.length === 0) return;
    const lines = [
      '*LISTA DE REPOSIÇÃO — ERIKA LANCHES BEBERIBE*',
      '',
      ...stats.missing.map((item) => {
        const remaining = Math.max(
          0,
          Math.round((item.targetQty - item.currentQty) * 100) / 100,
        );
        const qtyLabel =
          remaining > 0 ? `${remaining} ${item.unit}` : `${item.targetQty} ${item.unit}`;
        return `- ${item.name}: ${qtyLabel}`;
      }),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedMsg(true);
      setTimeout(() => setCopiedMsg(false), 2000);
    } catch {
      // Fallback ignored if clipboard unavailable
    }
  }

  return (
    <div className="space-y-6">
      {/* Branded Section Headline & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <BrandMark className="w-14 h-14 sm:w-16 sm:h-16 shrink-0" />
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white text-balance">
              Checklist de Pizzas —{' '}
              <span className="text-yellow-400">Erika Lanches Beberibe</span>
            </h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs sm:text-sm text-zinc-400">
              <span className="tabular-nums">{stats.total} itens no turno</span>
              <span aria-hidden="true">·</span>
              <span>Base para 20 pizzas</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums font-semibold text-zinc-100">
                {stats.completed} conferidos ({stats.percent}%)
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {confirmReset ? (
            <div className="flex items-center gap-2 bg-red-950/60 border border-red-700/70 rounded-lg px-3 py-1.5">
              <span className="text-xs font-medium text-red-200 whitespace-nowrap">
                Zerar conferência?
              </span>
              <button
                type="button"
                onClick={() => {
                  onResetShift();
                  setConfirmReset(false);
                }}
                className="px-2.5 py-1 text-xs font-semibold text-white bg-red-600 hover:bg-red-500 rounded transition-colors whitespace-nowrap"
              >
                Confirmar
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-2 py-1 text-xs font-medium text-zinc-300 hover:bg-zinc-800 rounded transition-colors whitespace-nowrap"
              >
                Cancelar
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium text-zinc-200 bg-[#14141A] border border-zinc-800 hover:bg-zinc-800 rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
            >
              <RotateCcw className="w-4 h-4 text-yellow-400" />
              <span>Novo Turno (Zerar)</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter Segmented Tabs & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Filtrar por parte do checklist"
          className="flex items-center gap-1 p-1 bg-[#14141A] border border-zinc-800 rounded-lg overflow-x-auto"
        >
          {FILTER_TABS.map((tab) => {
            const active = partFilter === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setPartFilter(tab.id)}
                className={`px-3 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
                  active
                    ? 'bg-red-600 text-white font-semibold'
                    : 'text-zinc-300 hover:text-white hover:bg-zinc-800/70'
                }`}
              >
                {tab.label}
                {tab.id === 'missing' ? ` (${stats.missing.length})` : ''}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-72 shrink-0">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar item ou porção..."
            aria-label="Buscar item no checklist"
            className="w-full h-11 pl-10 pr-3.5 text-sm text-white placeholder:text-zinc-500 bg-[#14141A] border border-zinc-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
          />
        </div>
      </div>

      {/* Desktop 2-Column Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Checklist Column */}
        <div className="lg:col-span-8 space-y-6">
          {groupedSections.length === 0 ? (
            <div className="bg-[#14141A] border border-zinc-800 rounded-xl p-8 text-center">
              <p className="text-base font-semibold text-white">
                {partFilter === 'missing'
                  ? 'Nenhum item faltando neste turno'
                  : 'Nenhum item encontrado'}
              </p>
              <p className="text-sm text-zinc-400 mt-1">
                {partFilter === 'missing'
                  ? 'Todos os insumos, sachês e embalagens estão conferidos.'
                  : 'Tente limpar a busca ou selecionar outra parte do checklist.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setPartFilter('all');
                  setSearchQuery('');
                }}
                className="mt-4 px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-500 rounded-lg transition-colors min-h-[44px]"
              >
                Mostrar todos os itens
              </button>
            </div>
          ) : (
            groupedSections.map((section) => {
              const allDone =
                section.items.length > 0 && section.items.every((i) => i.checked);
              const doneCount = section.items.filter((i) => i.checked).length;

              return (
                <section
                  key={section.part}
                  aria-labelledby={`heading-${section.part}`}
                  className="bg-[#14141A] border border-zinc-800 rounded-xl overflow-hidden"
                >
                  <div className="px-4 sm:px-5 py-4 border-b border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-[#1A1A22]">
                    <div>
                      <h2
                        id={`heading-${section.part}`}
                        className="text-base sm:text-lg font-bold text-white"
                      >
                        {section.meta.title}
                      </h2>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        {section.meta.subtitle}
                        <span className="mx-1.5" aria-hidden="true">
                          ·
                        </span>
                        <span className="font-mono tabular-nums font-semibold text-yellow-400">
                          {doneCount}/{section.items.length} OK
                        </span>
                      </p>
                    </div>

                    {partFilter !== 'missing' && !searchQuery ? (
                      <div className="flex items-center gap-2 self-start sm:self-center flex-wrap">
                        <button
                          type="button"
                          onClick={() => openAddInPart(section.part)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[36px] ${
                            addingInPart === section.part
                              ? 'bg-red-600 text-white'
                              : 'text-yellow-300 bg-yellow-400/10 border border-yellow-400/30 hover:bg-yellow-400/20'
                          }`}
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Adicionar item</span>
                        </button>

                        {section.items.length > 0 ? (
                          <button
                            type="button"
                            onClick={() => onMarkPart(section.part, !allDone)}
                            className="px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:text-white bg-[#14141A] border border-zinc-700 hover:bg-zinc-800 rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[36px]"
                          >
                            {allDone ? 'Desmarcar parte' : 'Marcar tudo OK'}
                          </button>
                        ) : null}
                      </div>
                    ) : null}
                  </div>

                  {addingInPart === section.part ? (
                    <form
                      onSubmit={(e) => handleQuickAddSubmit(e, section.part)}
                      className="px-4 sm:px-5 py-4 bg-[#111116] border-b border-zinc-800 space-y-3"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                        <div className="sm:col-span-5">
                          <label
                            htmlFor={`quick-name-${section.part}`}
                            className="block text-xs font-medium text-zinc-300 mb-1"
                          >
                            Nome do item
                          </label>
                          <input
                            id={`quick-name-${section.part}`}
                            type="text"
                            required
                            maxLength={120}
                            value={newName}
                            onChange={(e) => setNewName(e.target.value)}
                            placeholder={
                              section.part === 'part1'
                                ? 'Ex: Bacon fatiado'
                                : section.part === 'part2'
                                  ? 'Ex: Mostarda (saquinho 8g)'
                                  : 'Ex: Guardanapo'
                            }
                            className="w-full h-10 px-3 text-sm text-white placeholder:text-zinc-500 bg-[#0B0B0E] border border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label
                            htmlFor={`quick-qty-${section.part}`}
                            className="block text-xs font-medium text-zinc-300 mb-1"
                          >
                            Meta
                          </label>
                          <input
                            id={`quick-qty-${section.part}`}
                            type="number"
                            min={0}
                            max={10000}
                            step="0.5"
                            value={newQty}
                            onChange={(e) => setNewQty(e.target.value)}
                            className="w-full h-10 px-2.5 text-sm font-mono tabular-nums text-white bg-[#0B0B0E] border border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label
                            htmlFor={`quick-unit-${section.part}`}
                            className="block text-xs font-medium text-zinc-300 mb-1"
                          >
                            Unidade
                          </label>
                          <input
                            id={`quick-unit-${section.part}`}
                            type="text"
                            maxLength={40}
                            value={newUnit}
                            onChange={(e) => setNewUnit(e.target.value)}
                            placeholder="kg, un"
                            className="w-full h-10 px-2.5 text-sm text-white placeholder:text-zinc-500 bg-[#0B0B0E] border border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                          />
                        </div>

                        <div className="sm:col-span-3">
                          <label
                            htmlFor={`quick-note-${section.part}`}
                            className="block text-xs font-medium text-zinc-300 mb-1"
                          >
                            Porções / nota
                          </label>
                          <input
                            id={`quick-note-${section.part}`}
                            type="text"
                            maxLength={80}
                            value={newNote}
                            onChange={(e) => setNewNote(e.target.value)}
                            placeholder="Opcional"
                            className="w-full h-10 px-2.5 text-sm text-white placeholder:text-zinc-500 bg-[#0B0B0E] border border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setAddingInPart(null)}
                          className="px-3.5 py-2 text-xs font-medium text-zinc-300 hover:bg-zinc-800 rounded-lg transition-colors min-h-[40px]"
                        >
                          Cancelar
                        </button>
                        <button
                          type="submit"
                          disabled={addingBusy || !newName.trim()}
                          className="px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-500 disabled:opacity-50 rounded-lg transition-colors min-h-[40px]"
                        >
                          {addingBusy ? 'Salvando...' : 'Adicionar na parte'}
                        </button>
                      </div>
                    </form>
                  ) : null}

                  <ul className="divide-y divide-zinc-800/80">
                    {section.items.length === 0 ? (
                      <li className="px-4 sm:px-5 py-6 text-sm text-zinc-400 text-center">
                        Nenhum item nesta parte. Clique em Adicionar item acima para cadastrar.
                      </li>
                    ) : null}
                    {section.items.map((item) => {
                      const isPartial =
                        !item.checked && item.currentQty > 0 && item.currentQty < item.targetQty;
                      const step = item.unit === 'kg' ? 0.5 : 1;

                      return (
                        <li
                          key={item.id}
                          className={`px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                            item.checked ? 'bg-[#101312]' : 'bg-[#14141A] hover:bg-[#191921]'
                          }`}
                        >
                          <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
                            <button
                              type="button"
                              role="checkbox"
                              aria-checked={item.checked}
                              aria-label={`Marcar ${item.name}`}
                              onClick={() => onToggleItem(item.id)}
                              className={`min-h-[44px] min-w-[44px] rounded-lg border flex items-center justify-center shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-400 ${
                                item.checked
                                  ? 'bg-emerald-600 border-emerald-500 text-white'
                                  : 'bg-[#0B0B0E] border-zinc-700 text-transparent hover:border-yellow-400/70'
                              }`}
                            >
                              <Check className="w-5 h-5 stroke-[2.5]" />
                            </button>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-baseline gap-2 flex-wrap">
                                <span
                                  className={`text-sm sm:text-base font-semibold tracking-[0.01em] ${
                                    item.checked
                                      ? 'line-through text-zinc-500'
                                      : 'text-white'
                                  }`}
                                >
                                  {item.name}
                                </span>
                                <span className="text-xs font-medium">
                                  {item.checked ? (
                                    <span className="text-emerald-400">· OK</span>
                                  ) : isPartial ? (
                                    <span className="text-yellow-400">· Parcial</span>
                                  ) : (
                                    <span className="text-zinc-400">· Pendente</span>
                                  )}
                                </span>
                              </div>

                              <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-zinc-400">
                                <span className="font-mono tabular-nums font-medium text-zinc-300">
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
                          </div>

                          {/* Quantity Stepper */}
                          <div className="flex items-center justify-end gap-1.5 pl-14 sm:pl-0 shrink-0">
                            <button
                              type="button"
                              aria-label={`Diminuir quantidade de ${item.name}`}
                              onClick={() =>
                                onChangeQty(item.id, Math.max(0, item.currentQty - step))
                              }
                              className="min-h-[44px] min-w-[44px] flex items-center justify-center border border-zinc-700 bg-[#0B0B0E] hover:bg-zinc-800 active:scale-95 rounded-lg text-zinc-200 transition-all"
                            >
                              <Minus className="w-4 h-4" />
                            </button>

                            <div className="min-w-[92px] text-center px-2">
                              <span className="font-mono tabular-nums text-sm font-semibold text-white">
                                {item.currentQty}
                              </span>
                              <span className="font-mono tabular-nums text-xs text-zinc-400">
                                {' '}
                                / {item.targetQty}
                              </span>
                              <div className="text-[11px] text-zinc-400 truncate max-w-[90px]">
                                {item.unit}
                              </div>
                            </div>

                            <button
                              type="button"
                              aria-label={`Aumentar quantidade de ${item.name}`}
                              onClick={() => onChangeQty(item.id, item.currentQty + step)}
                              className="min-h-[44px] min-w-[44px] flex items-center justify-center border border-zinc-700 bg-[#0B0B0E] hover:bg-zinc-800 active:scale-95 rounded-lg text-zinc-200 transition-all"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              );
            })
          )}
        </div>

        {/* Right Sticky Operational Summary */}
        <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-20">
          <div className="bg-[#14141A] border border-zinc-800 rounded-xl p-5 space-y-4">
            <div className="flex items-baseline justify-between">
              <h2 className="text-base font-bold text-white">Progresso do Turno</h2>
              <span className="font-mono tabular-nums text-lg font-bold text-yellow-400">
                {stats.percent}%
              </span>
            </div>

            <div className="w-full h-2.5 bg-zinc-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-red-600 to-yellow-400 transition-all duration-200"
                style={{ width: `${stats.percent}%` }}
              />
            </div>

            <div className="space-y-2.5 pt-2 border-t border-zinc-800">
              {stats.byPart.map((row) => (
                <div
                  key={row.part}
                  className="flex items-center justify-between text-xs sm:text-sm"
                >
                  <span className="text-zinc-300">{PART_META[row.part].shortTitle}</span>
                  <span className="font-mono tabular-nums font-semibold text-white">
                    {row.done}/{row.total}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#14141A] border border-zinc-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white">Faltando para Repor</h2>
              <span
                className={`font-mono tabular-nums text-sm font-bold ${
                  stats.missing.length > 0 ? 'text-yellow-400' : 'text-emerald-400'
                }`}
              >
                {stats.missing.length} {stats.missing.length === 1 ? 'item' : 'itens'}
              </span>
            </div>

            {stats.missing.length === 0 ? (
              <p className="text-sm text-zinc-300">
                Tudo pronto para rodar as 20 pizzas do turno sem faltas.
              </p>
            ) : (
              <>
                <ul className="divide-y divide-zinc-800 max-h-64 overflow-y-auto pr-1">
                  {stats.missing.slice(0, 8).map((item) => {
                    const remaining = Math.max(
                      0,
                      Math.round((item.targetQty - item.currentQty) * 100) / 100,
                    );
                    const qtyText =
                      remaining > 0
                        ? `${remaining} ${item.unit}`
                        : `${item.targetQty} ${item.unit}`;
                    return (
                      <li
                        key={item.id}
                        className="py-2 flex items-center justify-between gap-2 text-xs sm:text-sm"
                      >
                        <span className="text-zinc-200 truncate">{item.name}</span>
                        <span className="font-mono tabular-nums text-yellow-400 font-medium shrink-0">
                          {qtyText}
                        </span>
                      </li>
                    );
                  })}
                </ul>
                {stats.missing.length > 8 ? (
                  <p className="text-xs text-zinc-400">
                    + {stats.missing.length - 8} outros itens na lista completa
                  </p>
                ) : null}

                <div className="flex flex-col gap-2 pt-2">
                  <button
                    type="button"
                    onClick={handleCopyMissingQuick}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-red-600 hover:bg-red-500 rounded-lg transition-colors min-h-[44px]"
                  >
                    {copiedMsg ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Copiado para WhatsApp!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>Copiar Lista de Compras</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={onNavigateToShopping}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-zinc-950 bg-yellow-400 hover:bg-yellow-300 rounded-lg transition-colors min-h-[44px]"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    <span>Abrir Lista Completa</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
