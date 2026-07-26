import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';

export function AppLayout() {
  return (
    <div className="relative flex h-screen overflow-hidden apple-mesh-bg text-[#1D1D1F]">
      {/* Apple Light Atmospheric Ambient Pastel Mesh */}
      <div className="pointer-events-none absolute -top-40 left-1/4 h-[550px] w-[800px] rounded-full bg-[#0071E3]/[0.05] blur-[140px]" />
      <div className="pointer-events-none absolute -bottom-40 right-10 h-[500px] w-[600px] rounded-full bg-[#34C759]/[0.05] blur-[130px]" />
      <div className="pointer-events-none absolute top-1/3 right-1/3 h-[400px] w-[500px] rounded-full bg-[#FF9500]/[0.03] blur-[120px]" />

      {/* Main Apple macOS / iPadOS Layout Shell */}
      <Sidebar />
      <main className="relative z-10 flex-1 overflow-y-auto">
        <div className="mx-auto max-w-6xl px-8 py-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
