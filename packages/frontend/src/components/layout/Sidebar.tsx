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
} from 'lucide-react';
import { useWhatsAppStatus } from '@/hooks/useWhatsAppStatus';

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/chats', label: 'Chats', icon: MessageSquare },
  { to: '/keywords', label: 'Keywords', icon: Key },
  { to: '/rules', label: 'Rules', icon: Link2 },
  { to: '/matches', label: 'Matches', icon: Bell },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function Sidebar() {
  const { status } = useWhatsAppStatus();

  return (
    <aside className="flex h-screen w-56 flex-col border-r border-border/50 bg-card/50">
      {/* Logo */}
      <div className="flex items-center gap-2.5 border-b border-border/50 px-5 py-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15">
          <MessageSquare className="h-4 w-4 text-emerald-500" />
        </div>
        <div>
          <h1 className="text-sm font-semibold tracking-tight">WA Monitor</h1>
          <StatusIndicator status={status} showLabel={false} className="mt-0.5" />
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-4">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-emerald-500/10 text-emerald-500'
                  : 'text-muted-foreground hover:bg-accent hover:text-foreground'
              )
            }
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* Connection Status Footer */}
      <div className="border-t border-border/50 px-5 py-3">
        <StatusIndicator status={status} />
      </div>
    </aside>
  );
}
