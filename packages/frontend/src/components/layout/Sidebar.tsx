import { NavLink } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { StatusIndicator } from '@/components/connection/StatusIndicator';
import {
  LayoutDashboard,
  MessageSquare,
  Key,
  Link2,
  Bell,
  Settings,
  Activity,
  Terminal,
  Info,
  Moon,
  Sun,
} from 'lucide-react';
import { useWhatsAppStatus } from '@/hooks/useWhatsAppStatus';
import { useTheme } from '@/hooks/useTheme';

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/chats', label: 'Chats', icon: MessageSquare },
  { to: '/keywords', label: 'Keywords', icon: Key },
  { to: '/rules', label: 'Rules', icon: Link2 },
  { to: '/matches', label: 'Alerts', icon: Bell },
  { to: '/settings', label: 'Settings', icon: Settings },
  { to: '/about', label: 'About', icon: Info },
];

export function Sidebar() {
  const { status, isOnline } = useWhatsAppStatus();
  const { theme, toggleTheme } = useTheme();
  const isConnectedOnline = isOnline && status === 'connected';

  const isSpotify = theme === 'spotify';

  return (
    <aside
      className={cn(
        'relative z-20 flex h-screen w-64 flex-col transition-colors duration-300',
        isSpotify
          ? 'bg-[#121212] border-r border-white/[0.05] text-white'
          : 'border-r border-black/[0.06] bg-white/75 backdrop-blur-2xl text-[#1D1D1F]'
      )}
    >
      {/* Brand & Telemetry Badge */}
      <div
        className={cn(
          'flex flex-col gap-3 px-6 py-6 border-b',
          isSpotify ? 'border-white/[0.05]' : 'border-black/[0.06]'
        )}
      >
        <div className="flex items-center gap-3">
          <div
            className={cn(
              'relative flex h-10 w-10 items-center justify-center rounded-2xl overflow-hidden border',
              isSpotify
                ? 'bg-[#181818] border-white/[0.08]'
                : 'bg-white border-black/[0.08] shadow-[0_4px_14px_rgba(0,113,227,0.25)]'
            )}
          >
            <img src="/WAMSlogo.png" alt="WAMS Logo" className="h-full w-full object-cover" />
            <div
              className={cn(
                'absolute top-1 right-1 h-2.5 w-2.5 rounded-full ring-2 transition-colors duration-300',
                isSpotify ? 'ring-[#181818]' : 'ring-white',
                isConnectedOnline
                  ? isSpotify
                    ? 'bg-[#1ED760] animate-pulse'
                    : 'bg-[#34C759] animate-pulse-live'
                  : 'bg-[#86868B]'
              )}
            />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1
                className={cn(
                  'text-base font-bold tracking-tight font-heading',
                  isSpotify ? 'text-white' : 'text-[#1D1D1F]'
                )}
              >
                WAMS
              </h1>
              <span
                className={cn(
                  'rounded-full px-2 py-0.5 text-[10px] font-bold border',
                  isSpotify
                    ? 'bg-[#1ED760]/10 text-[#1ED760] border-[#1ED760]/30'
                    : 'bg-blue-50 text-[#0071E3] border-blue-200'
                )}
              >
                {isSpotify ? 'Dark Mode' : 'Light Mode'}
              </span>
            </div>
            <p
              className={cn(
                'text-[11px] font-medium tracking-tight',
                isSpotify ? 'text-[#B3B3B3]' : 'text-[#86868B]'
              )}
            >
              WhatsApp Notifier
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="px-4 py-6">
        <div className="flex items-center justify-between px-3.5 py-2">
          <p
            className={cn(
              'text-[11px] font-bold uppercase tracking-wider',
              isSpotify ? 'text-[#7A7A7A]' : 'text-[#86868B]'
            )}
          >
            MENU
          </p>
          <Terminal className={cn('h-3.5 w-3.5', isSpotify ? 'text-[#7A7A7A]' : 'text-[#86868B]')} />
        </div>
        <nav className="mt-1 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs transition-all duration-200',
                  isActive
                    ? isSpotify
                      ? 'bg-[#1ED760] text-black font-bold shadow-[0_4px_14px_rgba(30,215,96,0.25)] scale-[1.01]'
                      : 'bg-[#0078D4] text-white font-semibold shadow-[0_4px_14px_rgba(0,120,212,0.32)] scale-[1.01]'
                    : isSpotify
                      ? 'text-[#B3B3B3] hover:bg-[#181818] hover:text-white hover:translate-x-1'
                      : 'text-[#1D1D1F] hover:bg-black/[0.04] hover:text-black hover:translate-x-1'
                )
              }
            >
              <item.icon className="h-4 w-4 transition-transform duration-300 group-hover:scale-110" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="mt-auto p-4 space-y-3">
        {/* Quick Theme Switcher Button */}
        <button
          onClick={toggleTheme}
          className={cn(
            'w-full flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-all',
            isSpotify
              ? 'bg-[#181818] text-[#FFFFFF] border border-white/[0.08] hover:bg-[#242424] hover:border-[#1ED760]/40'
              : 'bg-white text-zinc-800 border border-zinc-200 shadow-2xs hover:bg-zinc-50 hover:border-zinc-300'
          )}
        >
          <div className="flex items-center gap-2.5">
            {isSpotify ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-zinc-700" />
            )}
            <span>{isSpotify ? 'Light Mode' : 'Dark Mode'}</span>
          </div>
          <span
            className={cn(
              'rounded-md px-2 py-0.5 text-[10px]',
              isSpotify ? 'bg-[#242424] text-[#B3B3B3]' : 'bg-zinc-100 text-zinc-600'
            )}
          >
            Toggle
          </span>
        </button>

        {/* Telemetry / Connection Status Box */}
        <div
          className={cn(
            'rounded-2xl border p-4 shadow-sm space-y-3',
            isSpotify
              ? 'border-white/[0.06] bg-[#181818]'
              : 'border-black/[0.06] bg-white/80'
          )}
        >
          <div className="flex items-center justify-between">
            <span
              className={cn(
                'flex items-center gap-1.5 text-xs font-bold',
                isSpotify ? 'text-white' : 'text-[#1D1D1F]'
              )}
            >
              <Activity
                className={cn(
                  'h-3.5 w-3.5 transition-colors duration-300',
                  isConnectedOnline
                    ? isSpotify
                      ? 'text-[#1ED760]'
                      : 'text-[#34C759]'
                    : isSpotify
                      ? 'text-[#7A7A7A]'
                      : 'text-[#86868B]'
                )}
              />
              Connection Status
            </span>
            <span
              className={cn(
                'h-2 w-2 rounded-full transition-colors duration-300',
                isConnectedOnline
                  ? isSpotify
                    ? 'bg-[#1ED760] animate-pulse'
                    : 'bg-[#34C759] animate-pulse-live'
                  : isSpotify
                    ? 'bg-[#7A7A7A]'
                    : 'bg-[#86868B]'
              )}
            />
          </div>
          <div
            className={cn(
              'flex items-center justify-between border-t pt-3',
              isSpotify ? 'border-white/[0.06]' : 'border-black/[0.05]'
            )}
          >
            <StatusIndicator status={status} isOnline={isOnline} />
          </div>
        </div>
      </div>
    </aside>
  );
}
