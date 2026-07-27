import { useTheme, type AppTheme } from '@/hooks/useTheme';
import { cn } from '@/lib/utils';
import { Sun, Moon, Check, Palette } from 'lucide-react';

export function ThemeSwitcherCard() {
  const { theme, setTheme } = useTheme();
  const isSpotify = theme === 'spotify';

  const themes: {
    id: AppTheme;
    title: string;
    subtitle: string;
    description: string;
    icon: any;
    previewBg: string;
    badgeText: string;
  }[] = [
    {
      id: 'light',
      title: 'Light',
      subtitle: 'Default Theme',
      description: 'Clean, minimalistic theme with structured rectangular borders and crisp white surfaces.',
      icon: Sun,
      previewBg: 'bg-white border-zinc-200 text-zinc-900',
      badgeText: 'LIGHT',
    },
    {
      id: 'spotify',
      title: 'Dark',
      subtitle: 'Dark Theme',
      description: 'Sleek dark theme with rounded islands (#121212), high-contrast typography, and green accents.',
      icon: Moon,
      previewBg: 'bg-[#181818] border-white/[0.08] text-white',
      badgeText: 'DARK',
    },
  ];

  return (
    <div
      className={cn(
        'rounded-lg border p-6 transition-colors duration-200',
        isSpotify
          ? 'bg-[#181818] border-white/[0.06] text-white'
          : 'bg-white border-zinc-200 text-zinc-900 shadow-xs'
      )}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4 mb-5 border-zinc-200/50">
        <div className="flex items-center gap-3">
          <div
            className={cn(
              'flex h-9 w-9 items-center justify-center rounded-md border',
              isSpotify
                ? 'bg-[#242424] border-white/[0.08] text-[#1ED760]'
                : 'bg-zinc-100 border-zinc-200 text-zinc-700'
            )}
          >
            <Palette className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-base font-semibold font-heading">
              Appearance & Theming
            </h3>
            <p className={cn('text-xs', isSpotify ? 'text-[#B3B3B3]' : 'text-zinc-500')}>
              Choose your preferred visual theme for the monitoring dashboard.
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {themes.map((t) => {
          const isSelected = theme === t.id;
          const IconComponent = t.icon;

          return (
            <button
              key={t.id}
              onClick={() => setTheme(t.id)}
              className={cn(
                'group relative flex flex-col justify-between rounded-lg border p-5 text-left transition-all duration-200',
                isSelected
                  ? isSpotify
                    ? 'border-[#1ED760] bg-[#242424] ring-2 ring-[#1ED760]/30'
                    : 'border-[#0078D4] bg-blue-50/30 ring-2 ring-[#0078D4]/20'
                  : isSpotify
                    ? 'border-white/[0.06] bg-[#121212] hover:border-white/20 hover:bg-[#181818]'
                    : 'border-zinc-200 bg-zinc-50/50 hover:border-zinc-300 hover:bg-white'
              )}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div
                    className={cn(
                      'flex h-8 w-8 items-center justify-center rounded-md border',
                      isSelected
                        ? isSpotify
                          ? 'bg-[#1ED760] text-black border-transparent'
                          : 'bg-[#0078D4] text-white border-transparent'
                        : isSpotify
                          ? 'bg-[#181818] border-white/[0.08] text-[#B3B3B3]'
                          : 'bg-white border-zinc-200 text-zinc-600'
                    )}
                  >
                    <IconComponent className="h-4 w-4" />
                  </div>
                  <span
                    className={cn(
                      'rounded-md px-2 py-0.5 text-[10px] font-semibold border',
                      isSelected
                        ? isSpotify
                          ? 'bg-[#1ED760] text-black border-transparent'
                          : 'bg-blue-100 text-[#0078D4] border-blue-200'
                        : isSpotify
                          ? 'bg-[#181818] text-[#7A7A7A] border-white/[0.06]'
                          : 'bg-zinc-100 text-zinc-500 border-zinc-200'
                    )}
                  >
                    {t.badgeText}
                  </span>
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold">{t.title}</span>
                    {isSelected && (
                      <Check
                        className={cn(
                          'h-4 w-4',
                          isSpotify ? 'text-[#1ED760]' : 'text-[#0078D4]'
                        )}
                      />
                    )}
                  </div>
                  <p
                    className={cn(
                      'mt-1 text-xs leading-relaxed',
                      isSpotify ? 'text-[#B3B3B3]' : 'text-zinc-500'
                    )}
                  >
                    {t.description}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
