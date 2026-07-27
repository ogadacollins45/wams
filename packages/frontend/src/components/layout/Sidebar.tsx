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
} from 'lucide-react';
import { useWhatsAppStatus } from '@/hooks/useWhatsAppStatus';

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
  const isConnectedOnline = isOnline && status === 'connected';

  return (
    <aside className="relative z-20 flex h-screen w-64 flex-col border-r border-black/[0.06] bg-white/75 backdrop-blur-2xl">
      {/* Brand & Telemetry Badge */}
      <div className="flex flex-col gap-3 border-b border-black/[0.06] px-6 py-6">
        <div className="flex items-center gap-3">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-white shadow-[0_4px_14px_rgba(0,113,227,0.25)] border border-black/[0.08] overflow-hidden">
            <img src="/WAMSlogo.png" alt="WAMS Logo" className="h-full w-full object-cover" />
            <div
              className={cn(
                "absolute top-1 right-1 h-2.5 w-2.5 rounded-full ring-2 ring-white transition-colors duration-300",
                isConnectedOnline
                  ? "bg-[#34C759] animate-pulse-live"
                  : "bg-[#86868B]"
              )}
            />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="text-base font-bold tracking-tight text-[#1D1D1F] font-heading">
                WAMS
              </h1>
              <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-[#0071E3] border border-blue-200">
                Light Pro
              </span>
            </div>
            <p className="text-[11px] font-medium text-[#86868B] tracking-tight">
              WhatsApp Notifier
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="px-4 py-6">
        <div className="flex items-center justify-between px-3.5 py-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#86868B]">
            MENU
          </p>
          <Terminal className="h-3.5 w-3.5 text-[#86868B]" />
        </div>
        <nav className="space-y-1.5 mt-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                cn(
                  'group flex items-center gap-3 rounded-2xl px-3.5 py-3 text-sm font-medium transition-all duration-300',
                  isActive
                    ? 'bg-[#0071E3] text-white font-semibold shadow-[0_4px_14px_rgba(0,113,227,0.32)] scale-[1.01]'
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

      <div className="mt-auto p-4">
        {/* Apple Light Telemetry Status Box */}
        <div className="rounded-2xl border border-black/[0.06] bg-white/80 p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-bold text-[#1D1D1F]">
              <Activity
                className={cn(
                  "h-3.5 w-3.5 transition-colors duration-300",
                  isConnectedOnline ? "text-[#34C759]" : "text-[#86868B]"
                )}
              />
              Connection Status
            </span>
            <span
              className={cn(
                "h-2 w-2 rounded-full transition-colors duration-300",
                isConnectedOnline ? "bg-[#34C759] animate-pulse-live" : "bg-[#86868B]"
              )}
            />
          </div>
          <div className="flex items-center justify-between border-t border-black/[0.05] pt-3">
            <StatusIndicator status={status} isOnline={isOnline} />
          </div>
        </div>
      </div>
    </aside>
  );
}
