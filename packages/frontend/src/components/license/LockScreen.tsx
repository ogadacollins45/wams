import { Lock, PauseCircle, PhoneCall } from 'lucide-react';

interface LockScreenProps {
  message?: string;
  suspended?: boolean;
}

export function LockScreen({ message, suspended = false }: LockScreenProps) {
  const title = suspended ? 'Access Suspended' : 'Access Revoked';
  const glowColor = suspended
    ? 'rgba(234,179,8,0.1)'   // yellow for suspended
    : 'rgba(220,38,38,0.1)';  // red for revoked
  const borderColor = suspended ? 'border-yellow-900/30' : 'border-red-900/30';
  const bgColor = suspended ? 'bg-yellow-950/20' : 'bg-red-950/20';
  const iconColor = suspended ? 'text-yellow-500' : 'text-red-500';
  const iconBg = suspended
    ? 'bg-yellow-500/10 border-yellow-500/20'
    : 'bg-red-500/10 border-red-500/20';
  const labelColor = suspended ? 'text-yellow-400/80' : 'text-red-400/80';

  const defaultMessage = suspended
    ? 'This application has been temporarily suspended by the administrator.'
    : 'This application has been permanently disabled by the administrator.';

  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#09090b] px-6 select-none">
      {/* Background glow */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[500px] w-[500px] rounded-full blur-3xl"
          style={{ background: `radial-gradient(circle, ${glowColor} 0%, transparent 70%)` }}
        />
      </div>

      <div className="z-10 flex flex-col items-center max-w-md text-center space-y-8 animate-in fade-in zoom-in duration-700">

        {/* Logo */}
        <div className="relative flex h-24 w-24 items-center justify-center rounded-2xl border border-white/5 bg-zinc-900/50 p-4">
          <img
            src="/WAMSlogo.png"
            alt="WAMS Logo"
            className="h-full w-full object-contain grayscale opacity-60"
          />
          <div className={`absolute -bottom-2 -right-2 flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-md ${iconBg} ${iconColor}`}>
            {suspended
              ? <PauseCircle className="h-5 w-5" />
              : <Lock className="h-5 w-5" />
            }
          </div>
        </div>

        <div className="space-y-3">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-white uppercase">
            {title}
          </h1>
          <p className="text-sm leading-relaxed text-zinc-400">
            {message || defaultMessage}
          </p>
        </div>

        <div className={`w-full rounded-2xl border p-5 backdrop-blur-sm ${borderColor} ${bgColor}`}>
          <div className="flex flex-col items-center gap-3">
            <p className={`text-[11px] font-mono tracking-widest uppercase ${labelColor}`}>
              Administrator Contact
            </p>
            <div className="flex gap-4">
              <a
                href="https://wa.me/254701430850"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-xl bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-300 hover:bg-zinc-800 transition-colors border border-zinc-800"
              >
                <PhoneCall className="h-4 w-4 text-emerald-500" />
                <span>WhatsApp Admin</span>
              </a>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
