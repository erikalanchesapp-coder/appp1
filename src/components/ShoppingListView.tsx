import { useMemo, useState } from 'react';
import { Check, Copy, Printer } from 'lucide-react';
import { PART_META } from '../data/defaultChecklist';
import { ChecklistItem, ChecklistPart } from '../types';

interface ShoppingListViewProps {
  items: ChecklistItem[];
  onBackToChecklist: () => void;
}

export function ShoppingListView({ items, onBackToChecklist }: ShoppingListViewProps) {
  const [copied, setCopied] = useState(false);

  const missingGroups = useMemo(() => {
    const missing = items.filter(
      (i) => !i.checked || (i.targetQty > 0 && i.currentQty < i.targetQty),
    );
    return (['part1', 'part2', 'part3'] as ChecklistPart[])
      .map((part) => ({
        part,
        title: PART_META[part].title,
        items: missing.filter((i) => i.part === part),
      }))
      .filter((g) => g.items.length > 0);
  }, [items]);

  const totalMissing = missingGroups.reduce((acc, g) => acc + g.items.length, 0);

  const whatsappText = useMemo(() => {
    if (totalMissing === 0) return '';
    const dateStr = new Date().toLocaleDateString('pt-BR');
    const lines: string[] = [`*LISTA DE COMPRAS — ERIKA LANCHES BEBERIBE (${dateStr})*`, ''];
    missingGroups.forEach((group) => {
      lines.push(`*${group.title}*`);
      group.items.forEach((item) => {
        const remaining = Math.max(
          0,
          Math.round((item.targetQty - item.currentQty) * 100) / 100,
        );
        const qtyLabel =
          remaining > 0 ? `${remaining} ${item.unit}` : `${item.targetQty} ${item.unit}`;
        const note = item.portionsNote ? ` (${item.portionsNote})` : '';
        lines.push(`- ${item.name}: ${qtyLabel}${note}`);
      });
      lines.push('');
    });
    return lines.join('\n').trim();
  }, [missingGroups, totalMissing]);

  async function handleCopy() {
    if (!whatsappText) return;
    try {
      await navigator.clipboard.writeText(whatsappText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Lista de Compras & Reposição
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Itens pendentes ou abaixo da meta calculada para 20 pizzas.
          </p>
        </div>

        {totalMissing > 0 ? (
          <div className="flex items-center gap-2.5 flex-wrap print:hidden">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-zinc-200 bg-[#14141A] border border-zinc-800 hover:bg-zinc-800 rounded-lg transition-colors min-h-[44px]"
            >
              <Printer className="w-4 h-4 text-yellow-400" />
              <span>Imprimir</span>
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-red-600 hover:bg-red-500 rounded-lg transition-colors min-h-[44px]"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Lista Copiada!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copiar para WhatsApp</span>
                </>
              )}
            </button>
          </div>
        ) : null}
      </div>

      {totalMissing === 0 ? (
        <div className="bg-[#14141A] border border-zinc-800 rounded-xl p-8 text-center">
          <h2 className="text-lg font-bold text-white">Estoque Completo</h2>
          <p className="text-sm text-zinc-400 mt-1">
            Todos os {items.length} itens do checklist estão conferidos e dentro da meta.
          </p>
          <button
            type="button"
            onClick={onBackToChecklist}
            className="mt-4 px-5 py-2.5 text-sm font-semibold text-zinc-950 bg-yellow-400 hover:bg-yellow-300 rounded-lg transition-colors min-h-[44px]"
          >
            Voltar para Conferência
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-5">
            {missingGroups.map((group) => (
              <section
                key={group.part}
                className="bg-[#14141A] border border-zinc-800 rounded-xl overflow-hidden"
              >
                <div className="px-5 py-3.5 bg-[#1A1A22] border-b border-zinc-800 flex items-center justify-between">
                  <h2 className="text-sm sm:text-base font-bold text-white">{group.title}</h2>
                  <span className="font-mono tabular-nums text-xs font-semibold text-yellow-400">
                    {group.items.length} pendentes
                  </span>
                </div>
                <ul className="divide-y divide-zinc-800/80">
                  {group.items.map((item) => {
                    const remaining = Math.max(
                      0,
                      Math.round((item.targetQty - item.currentQty) * 100) / 100,
                    );
                    return (
                      <li
                        key={item.id}
                        className="px-5 py-3.5 flex items-center justify-between gap-4"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-white">{item.name}</div>
                          <div className="text-xs text-zinc-400 mt-0.5">
                            Atual: {item.currentQty} {item.unit} · Meta: {item.targetQty}{' '}
                            {item.unit}
                            {item.portionsNote ? ` · ${item.portionsNote}` : ''}
                          </div>
                        </div>
                        <div className="font-mono tabular-nums text-sm font-bold text-yellow-400 shrink-0">
                          Comprar {remaining > 0 ? remaining : item.targetQty} {item.unit}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>

          <div className="lg:col-span-5 bg-[#14141A] border border-zinc-800 rounded-xl p-5 space-y-3 print:hidden">
            <h2 className="text-base font-bold text-white">Texto Pronto para Envio</h2>
            <p className="text-xs text-zinc-400">
              Pré-visualização da mensagem formatada para enviar no WhatsApp do mercado ou sócio.
            </p>
            <pre className="w-full p-3.5 text-xs font-mono bg-[#0B0B0E] border border-zinc-800 rounded-lg whitespace-pre-wrap text-zinc-200 max-h-96 overflow-y-auto">
              {whatsappText}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
