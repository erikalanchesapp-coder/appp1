import { Trash2 } from 'lucide-react';
import { ShiftLog } from '../types';

interface ShiftHistoryViewProps {
  logs: ShiftLog[];
  onDeleteLog: (id: string) => void;
  onOpenSaveShift: () => void;
}

export function ShiftHistoryView({
  logs,
  onDeleteLog,
  onOpenSaveShift,
}: ShiftHistoryViewProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Histórico de Turnos
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Registros salvos das conferências de cozinha, sachês e embalagens.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenSaveShift}
          className="px-4 py-2.5 text-sm font-semibold text-white bg-red-600 hover:bg-red-500 rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
        >
          Registrar Turno Atual
        </button>
      </div>

      {logs.length === 0 ? (
        <div className="bg-[#14141A] border border-zinc-800 rounded-xl p-8 text-center">
          <h2 className="text-lg font-bold text-white">Nenhum turno registrado ainda</h2>
          <p className="text-sm text-zinc-400 mt-1 max-w-md mx-auto">
            Quando terminar a conferência dos itens do dia, clique em Salvar Turno para guardar
            um resumo do estoque e das faltas.
          </p>
          <button
            type="button"
            onClick={onOpenSaveShift}
            className="mt-4 px-5 py-2.5 text-sm font-semibold text-white bg-red-600 hover:bg-red-500 rounded-lg transition-colors min-h-[44px]"
          >
            Salvar Primeiro Turno
          </button>
        </div>
      ) : (
        <div className="bg-[#14141A] border border-zinc-800 rounded-xl divide-y divide-zinc-800">
          {logs.map((log) => {
            const formattedDate = new Date(log.createdAtMs).toLocaleString('pt-BR', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            });

            return (
              <div
                key={log.id}
                className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-bold text-white">{log.shiftLabel}</h2>
                    <span className="text-zinc-500" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-xs font-mono tabular-nums text-zinc-400">
                      {formattedDate}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm font-mono tabular-nums">
                    <span className="text-zinc-300">
                      Conferidos:{' '}
                      <strong className="text-white">
                        {log.checkedItems}/{log.totalItems}
                      </strong>
                    </span>
                    <span className="text-zinc-500" aria-hidden="true">
                      ·
                    </span>
                    <span
                      className={
                        log.missingCount > 0
                          ? 'text-yellow-400 font-semibold'
                          : 'text-emerald-400 font-semibold'
                      }
                    >
                      {log.missingCount > 0
                        ? `${log.missingCount} itens faltando`
                        : 'Estoque 100% OK'}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-zinc-300 pt-1 break-words">
                    <span className="font-medium text-zinc-100">Resumo:</span>{' '}
                    {log.missingSummary}
                  </p>
                </div>

                <button
                  type="button"
                  aria-label={`Excluir registro ${log.shiftLabel}`}
                  onClick={() => onDeleteLog(log.id)}
                  className="self-end sm:self-start min-h-[44px] min-w-[44px] flex items-center justify-center text-zinc-500 hover:text-red-400 hover:bg-red-950/50 rounded-lg transition-colors shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
