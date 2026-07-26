import { Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AppLayout } from '@/components/layout/AppLayout';
import { DashboardPage } from '@/pages/DashboardPage';
import { ChatsPage } from '@/pages/ChatsPage';
import { KeywordsPage } from '@/pages/KeywordsPage';
import { RulesPage } from '@/pages/RulesPage';
import { MatchesPage } from '@/pages/MatchesPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { useSoundNotification } from '@/hooks/useSoundNotification';

function App() {
  useSoundNotification();
  return (
    <>
      <Routes>
        <Route path="/" element={<AppLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="chats" element={<ChatsPage />} />
          <Route path="keywords" element={<KeywordsPage />} />
          <Route path="rules" element={<RulesPage />} />
          <Route path="matches" element={<MatchesPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Routes>
      <Toaster 
        position="bottom-right"
        toastOptions={{
          className: 'border border-border/50 bg-card text-foreground',
          style: {
            background: 'hsl(var(--card))',
            color: 'hsl(var(--foreground))',
            border: '1px solid hsl(var(--border) / 0.5)'
          }
        }}
      />
    </>
  );
}

export default App;
