import { ClipboardCheck, History, Settings2, ShoppingCart } from 'lucide-react';
import { NavSection } from '../types';
import { BrandMark } from './BrandMark';

interface TopBarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  onOpenSaveShift: () => void;
  missingCount: number;
}

const NAV_ITEMS: { id: NavSection; label: string }[] = [
  { id: 'checklist', label: 'Conferência' },
  { id: 'compras', label: 'Compras' },
  { id: 'historico', label: 'Histórico' },
  { id: 'gerenciar', label: 'Gerenciar' },
];

export function TopBar({
  activeSection,
  onSelectSection,
  onOpenSaveShift,
  missingCount,
}: TopBarProps) {
  return (
    <>
      <header className="sticky top-0 z-30 bg-[#111116]/95 backdrop-blur-md border-b border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand logo + single-line wordmark */}
          <button
            type="button"
            onClick={() => onSelectSection('checklist')}
            className="flex items-center gap-2.5 font-display text-base sm:text-xl font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-400 rounded-lg"
          >
            <BrandMark className="w-9 h-9 sm:w-10 sm:h-10 shrink-0" />
            <span>Erika Lanches Beberibe</span>
          </button>

          {/* Zone 2: Clean single-line text navigation links */}
          <nav
            aria-label="Navegação principal"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSection(item.id)}
                  className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-yellow-400 ${
                    isActive
                      ? 'border-red-500 text-yellow-400 font-semibold'
                      : 'border-transparent text-zinc-300 hover:text-white hover:border-zinc-600'
                  }`}
                >
                  {item.label}
                  {item.id === 'compras' && missingCount > 0 ? (
                    <span className="ml-1.5 font-mono text-xs tabular-nums text-yellow-400">
                      ({missingCount})
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={onOpenSaveShift}
              className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-red-600 hover:bg-red-500 active:scale-[0.98] rounded-lg transition-all whitespace-nowrap shrink-0 min-h-[40px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-400"
            >
              Salvar Turno
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Tab Bar (Thumb Zone, <= 15% mobile height) */}
      <nav
        aria-label="Navegação móvel"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#111116]/95 backdrop-blur-md border-t border-zinc-800"
      >
        <div className="grid grid-cols-4 h-14">
          <button
            type="button"
            onClick={() => onSelectSection('checklist')}
            className={`flex flex-col items-center justify-center min-h-[44px] text-[11px] font-medium transition-colors ${
              activeSection === 'checklist' ? 'text-yellow-400' : 'text-zinc-400'
            }`}
          >
            <ClipboardCheck className="w-5 h-5" />
            <span className="mt-0.5 whitespace-nowrap">Conferir</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectSection('compras')}
            className={`flex flex-col items-center justify-center min-h-[44px] text-[11px] font-medium transition-colors ${
              activeSection === 'compras' ? 'text-yellow-400' : 'text-zinc-400'
            }`}
          >
            <ShoppingCart className="w-5 h-5" />
            <span className="mt-0.5 whitespace-nowrap">
              Compras{missingCount > 0 ? ` (${missingCount})` : ''}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onSelectSection('historico')}
            className={`flex flex-col items-center justify-center min-h-[44px] text-[11px] font-medium transition-colors ${
              activeSection === 'historico' ? 'text-yellow-400' : 'text-zinc-400'
            }`}
          >
            <History className="w-5 h-5" />
            <span className="mt-0.5 whitespace-nowrap">Histórico</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectSection('gerenciar')}
            className={`flex flex-col items-center justify-center min-h-[44px] text-[11px] font-medium transition-colors ${
              activeSection === 'gerenciar' ? 'text-yellow-400' : 'text-zinc-400'
            }`}
          >
            <Settings2 className="w-5 h-5" />
            <span className="mt-0.5 whitespace-nowrap">Gerenciar</span>
          </button>
        </div>
      </nav>
    </>
  );
}
