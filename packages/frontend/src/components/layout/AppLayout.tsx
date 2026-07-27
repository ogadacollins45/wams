import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/lib/utils';

export function AppLayout() {
  const { theme } = useTheme();
  const isSpotify = theme === 'spotify';

  return (
    <div
      className={cn(
        'relative flex h-screen overflow-hidden transition-colors duration-300',
        isSpotify
          ? 'bg-[#000000] text-white p-2 gap-2'
          : 'apple-mesh-bg text-[#1D1D1F]'
      )}
    >
      {/* Light Theme Ambient Pastel Mesh (hidden in Spotify Mode) */}
      {!isSpotify && (
        <>
          <div className="pointer-events-none absolute -top-40 left-1/4 h-[550px] w-[800px] rounded-full bg-[#0071E3]/[0.05] blur-[140px]" />
          <div className="pointer-events-none absolute -bottom-40 right-10 h-[500px] w-[600px] rounded-full bg-[#34C759]/[0.05] blur-[130px]" />
          <div className="pointer-events-none absolute top-1/3 right-1/3 h-[400px] w-[500px] rounded-full bg-[#FF9500]/[0.03] blur-[120px]" />
        </>
      )}

      {/* Main Layout Shell */}
      <Sidebar />
      <main
        className={cn(
          'relative z-10 flex-1 overflow-y-auto transition-colors duration-300',
          isSpotify
            ? 'bg-[#121212] rounded-lg border border-white/[0.05] shadow-lg'
            : ''
        )}
      >
        {/* Top Album/Header Ambient Radial Glow in Spotify Mode */}
        {isSpotify && (
          <div className="pointer-events-none absolute -top-20 left-10 h-72 w-96 rounded-full bg-[#1ED760]/10 blur-[100px]" />
        )}

        <div className="relative z-10 mx-auto max-w-6xl px-8 py-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
