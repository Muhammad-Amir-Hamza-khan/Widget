import { Check } from 'lucide-react';
import { useDreamDeskStore } from '../stores/useDreamDeskStore';
import { THEME_TOKENS } from '../utils/settingsStorage';
import type { ThemeId } from '../types/dreamdesk';

export function ThemesPage() {
  const activeTheme = useDreamDeskStore((s) => s.config.theme);
  const setTheme = useDreamDeskStore((s) => s.setTheme);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-[#F5F5F5]">
          Themes & Glass System
        </h1>
        <p className="mt-1 text-sm text-[#92999C]">
          Luxury Black Glass surfaces with muted gold, silver, and Rainmeter-inspired slate palettes.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {(Object.keys(THEME_TOKENS) as ThemeId[]).map((tid) => {
          const t = THEME_TOKENS[tid];
          const selected = activeTheme === tid;
          return (
            <button
              key={tid}
              type="button"
              onClick={() => setTheme(tid)}
              className={`rounded-xl border p-5 text-left transition-colors ${
                selected ? 'border-[#C8B795] bg-[#111619]' : 'border-white/12 bg-[#111619] hover:border-white/25'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="font-display text-base font-semibold text-[#F5F5F5]">{t.name}</div>
                {selected && (
                  <span className="flex items-center gap-1 text-xs font-medium text-[#C8B795]">
                    <Check className="h-3.5 w-3.5" />
                    <span>Active</span>
                  </span>
                )}
              </div>
              <p className="mt-1.5 text-xs text-[#92999C]">{t.description}</p>

              <div className="mt-4 flex items-center gap-2">
                {[t.bg, t.surface, t.accent, t.secondaryAccent].map((swatch, idx) => (
                  <div
                    key={idx}
                    className="h-7 flex-1 rounded border border-white/15"
                    style={{ backgroundColor: swatch }}
                    title={swatch}
                  />
                ))}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
