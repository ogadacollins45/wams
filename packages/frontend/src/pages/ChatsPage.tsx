import { useState } from 'react';
import { useChats } from '@/hooks/useChats';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MessageSquare, Search, Users, User, RefreshCw, Radio } from 'lucide-react';
import toast from 'react-hot-toast';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/lib/utils';

type Filter = 'all' | 'groups' | 'direct' | 'monitored';

export function ChatsPage() {
  const { chats, isLoading, toggleMonitoring, syncFromWhatsApp } = useChats();
  const [filter, setFilter] = useState<Filter>('all');
  const [search, setSearch] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  const { theme } = useTheme();
  const isSpotify = theme === 'spotify';

  const handleSync = async () => {
    setIsSyncing(true);
    try {
      await syncFromWhatsApp();
      toast.success('Chats resynced from WhatsApp');
    } catch {
      toast.error('Failed to resync chats');
    } finally {
      setIsSyncing(false);
    }
  };

  const filtered = chats.filter((chat) => {
    const matchesSearch =
      (chat.name || '').toLowerCase().includes(search.toLowerCase()) ||
      chat.id.toLowerCase().includes(search.toLowerCase());

    switch (filter) {
      case 'groups':
        return matchesSearch && chat.isGroup;
      case 'direct':
        return matchesSearch && !chat.isGroup;
      case 'monitored':
        return matchesSearch && chat.isMonitored;
      default:
        return matchesSearch;
    }
  });

  const handleToggle = (id: string, current: boolean) => {
    toggleMonitoring(id, !current);
  };

  const monitoredCount = chats.filter((c) => c.isMonitored).length;

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span
              className={cn(
                'rounded-full px-3 py-0.5 text-[10px] font-bold border',
                isSpotify
                  ? 'bg-[#1ED760]/10 border-[#1ED760]/30 text-[#1ED760]'
                  : 'bg-blue-50 border-blue-200 text-[#0071E3]'
              )}
            >
              WHATSAPP CHATS
            </span>
          </div>
          <h2
            className={cn(
              'text-3xl font-extrabold tracking-tight font-heading',
              isSpotify ? 'text-white' : 'text-[#1D1D1F]'
            )}
          >
            WhatsApp Chats & Groups
          </h2>
          <p
            className={cn(
              'text-sm',
              isSpotify ? 'text-[#B3B3B3]' : 'text-[#86868B]'
            )}
          >
            Choose which WhatsApp chats or groups to monitor for your alert keywords.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            size="sm"
            onClick={handleSync}
            disabled={isSyncing}
            className={cn(
              'rounded-full font-semibold px-6 shadow-md transition-all',
              isSpotify
                ? 'bg-[#1ED760] hover:bg-[#1DB954] text-black font-bold'
                : 'bg-[#0071E3] hover:bg-[#0A84FF] text-white'
            )}
          >
            <RefreshCw className={`mr-2 h-4 w-4 ${isSyncing ? 'animate-spin' : ''}`} />
            {isSyncing ? 'SYNCING CHATS...' : 'SYNC FROM WHATSAPP'}
          </Button>
        </div>
      </div>

      {/* Target Statistics Strip */}
      <div className="grid gap-4 md:grid-cols-3">
        <div
          className={cn(
            'rounded-3xl p-5 border flex items-center justify-between transition-colors',
            isSpotify
              ? 'bg-[#181818] border-white/[0.08] text-white'
              : 'apple-card border-black/[0.06] text-[#1D1D1F]'
          )}
        >
          <div>
            <p
              className={cn(
                'text-[11px] font-bold uppercase tracking-wider',
                isSpotify ? 'text-[#B3B3B3]' : 'text-[#86868B]'
              )}
            >
              Total Chats
            </p>
            <p className="text-3xl font-extrabold font-heading mt-1">
              {chats.length}
            </p>
          </div>
          <div
            className={cn(
              'flex h-12 w-12 items-center justify-center rounded-2xl border',
              isSpotify
                ? 'bg-[#242424] border-white/[0.08] text-[#B3B3B3]'
                : 'bg-black/[0.03] border-black/[0.06] text-[#86868B]'
            )}
          >
            <MessageSquare className="h-5 w-5" />
          </div>
        </div>

        {/* Dark-Oriented Monitored Chats Stat Card */}
        <div
          className={cn(
            'rounded-3xl p-5 border flex items-center justify-between shadow-md transition-colors',
            isSpotify
              ? 'bg-[#1a261d] border-[#1ED760]/40 text-white'
              : 'bg-zinc-900 border-zinc-800 text-white'
          )}
        >
          <div>
            <p
              className={cn(
                'text-[11px] font-bold uppercase tracking-wider',
                isSpotify ? 'text-[#1ED760]' : 'text-zinc-400'
              )}
            >
              Monitored Chats
            </p>
            <p
              className={cn(
                'text-3xl font-extrabold font-heading mt-1',
                isSpotify ? 'text-[#1ED760]' : 'text-white'
              )}
            >
              {monitoredCount}
            </p>
          </div>
          <div
            className={cn(
              'flex h-12 w-12 items-center justify-center rounded-2xl border',
              isSpotify
                ? 'bg-[#242424] border-[#1ED760]/40 text-[#1ED760]'
                : 'bg-zinc-800 border-zinc-700 text-white'
            )}
          >
            <Radio className="h-5 w-5 animate-pulse-live" />
          </div>
        </div>

        <div
          className={cn(
            'rounded-3xl p-5 border flex items-center justify-between transition-colors',
            isSpotify
              ? 'bg-[#181818] border-white/[0.08] text-white'
              : 'apple-card border-black/[0.06] text-[#1D1D1F]'
          )}
        >
          <div>
            <p
              className={cn(
                'text-[11px] font-bold uppercase tracking-wider',
                isSpotify ? 'text-[#B3B3B3]' : 'text-[#86868B]'
              )}
            >
              Unmonitored Chats
            </p>
            <p className="text-3xl font-extrabold font-heading mt-1">
              {chats.length - monitoredCount}
            </p>
          </div>
          <div
            className={cn(
              'flex h-12 w-12 items-center justify-center rounded-2xl border',
              isSpotify
                ? 'bg-[#242424] border-white/[0.08] text-[#7A7A7A]'
                : 'bg-indigo-50 border-indigo-100 text-[#5E5CE6]'
            )}
          >
            <Users className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Main Filter & List Console */}
      <div
        className={cn(
          'rounded-3xl border overflow-hidden transition-colors',
          isSpotify
            ? 'bg-[#181818] border-white/[0.08]'
            : 'apple-card border-black/[0.06]'
        )}
      >
        <div
          className={cn(
            'border-b p-5',
            isSpotify
              ? 'border-white/[0.08] bg-[#181818]'
              : 'border-black/[0.05] bg-white/80'
          )}
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search
                className={cn(
                  'absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2',
                  isSpotify ? 'text-[#7A7A7A]' : 'text-[#86868B]'
                )}
              />
              <Input
                placeholder="Search chats by name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className={cn(
                  'pl-11 rounded-full text-sm h-10 transition-all',
                  isSpotify
                    ? 'bg-[#242424] border-white/[0.12] text-white placeholder:text-[#7A7A7A] focus-visible:ring-[#1ED760]'
                    : 'bg-white border-black/[0.08] text-[#1D1D1F] focus-visible:ring-[#0071E3] shadow-2xs'
                )}
              />
            </div>

            <Tabs
              value={filter}
              onValueChange={(val) => setFilter(val as Filter)}
              className="w-full sm:w-auto"
            >
              <TabsList
                className={cn(
                  'rounded-full p-1 border',
                  isSpotify
                    ? 'bg-[#242424] border-white/[0.08]'
                    : 'bg-black/[0.04] border-black/[0.05]'
                )}
              >
                <TabsTrigger
                  value="all"
                  className={cn(
                    'rounded-full px-4 py-1.5 text-xs font-semibold transition-all',
                    isSpotify
                      ? 'data-[state=active]:bg-[#1ED760] data-[state=active]:text-black data-[state=active]:font-bold'
                      : 'data-[state=active]:bg-[#0071E3] data-[state=active]:text-white data-[state=active]:shadow-sm'
                  )}
                >
                  ALL ({chats.length})
                </TabsTrigger>
                <TabsTrigger
                  value="monitored"
                  className={cn(
                    'rounded-full px-4 py-1.5 text-xs font-semibold transition-all',
                    isSpotify
                      ? 'data-[state=active]:bg-[#1ED760] data-[state=active]:text-black data-[state=active]:font-bold'
                      : 'data-[state=active]:bg-[#0071E3] data-[state=active]:text-white data-[state=active]:shadow-sm'
                  )}
                >
                  MONITORED ({monitoredCount})
                </TabsTrigger>
                <TabsTrigger
                  value="groups"
                  className={cn(
                    'rounded-full px-4 py-1.5 text-xs font-semibold transition-all',
                    isSpotify
                      ? 'data-[state=active]:bg-[#1ED760] data-[state=active]:text-black data-[state=active]:font-bold'
                      : 'data-[state=active]:bg-[#0071E3] data-[state=active]:text-white data-[state=active]:shadow-sm'
                  )}
                >
                  GROUPS
                </TabsTrigger>
                <TabsTrigger
                  value="direct"
                  className={cn(
                    'rounded-full px-4 py-1.5 text-xs font-semibold transition-all',
                    isSpotify
                      ? 'data-[state=active]:bg-[#1ED760] data-[state=active]:text-black data-[state=active]:font-bold'
                      : 'data-[state=active]:bg-[#0071E3] data-[state=active]:text-white data-[state=active]:shadow-sm'
                  )}
                >
                  DMs
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </div>

        <div className="p-5">
          <ScrollArea className="h-[560px] pr-4">
            {isLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Skeleton
                    key={i}
                    className={cn(
                      'h-20 w-full rounded-2xl',
                      isSpotify ? 'bg-[#242424]' : 'bg-black/[0.04]'
                    )}
                  />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <MessageSquare
                  className={cn(
                    'h-10 w-10 mb-3',
                    isSpotify ? 'text-[#7A7A7A]' : 'text-[#86868B]'
                  )}
                />
                <p
                  className={cn(
                    'text-sm font-semibold',
                    isSpotify ? 'text-white' : 'text-[#1D1D1F]'
                  )}
                >
                  No WhatsApp chats found
                </p>
                <p
                  className={cn(
                    'text-xs mt-1',
                    isSpotify ? 'text-[#B3B3B3]' : 'text-[#86868B]'
                  )}
                >
                  Try adjusting your search query or sync your WhatsApp list.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filtered.map((chat) => {
                  const isMon = chat.isMonitored;

                  return (
                    <div
                      key={chat.id}
                      className={cn(
                        'group flex items-center justify-between rounded-2xl border p-4 transition-all duration-300',
                        isMon
                          ? isSpotify
                            ? 'bg-[#18261c] border-[#1ED760]/40 text-white shadow-md'
                            : 'bg-zinc-900 border-zinc-800 text-white shadow-md'
                          : isSpotify
                            ? 'bg-[#181818] border-white/[0.06] text-white hover:bg-[#242424] hover:border-white/15'
                            : 'bg-white/70 border-black/[0.05] text-[#1D1D1F] hover:bg-white hover:border-black/[0.1] hover:shadow-xs'
                      )}
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <div
                          className={cn(
                            'flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border',
                            isMon
                              ? isSpotify
                                ? 'bg-[#242424] border-[#1ED760]/40 text-[#1ED760]'
                                : 'bg-zinc-800 border-zinc-700 text-white'
                              : isSpotify
                                ? 'bg-[#242424] border-white/[0.08] text-[#B3B3B3]'
                                : chat.isGroup
                                  ? 'border-blue-200 bg-blue-50 text-[#0071E3]'
                                  : 'border-emerald-200 bg-emerald-50 text-[#34C759]'
                          )}
                        >
                          {chat.isGroup ? (
                            <Users className="h-5 w-5" />
                          ) : (
                            <User className="h-5 w-5" />
                          )}
                        </div>
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-2">
                            <p
                              className={cn(
                                'text-base font-bold truncate font-heading',
                                isMon
                                  ? 'text-white'
                                  : isSpotify
                                    ? 'text-white'
                                    : 'text-[#1D1D1F]'
                              )}
                            >
                              {chat.name || chat.id}
                            </p>
                            {isMon && (
                              <span
                                className={cn(
                                  'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold shadow-2xs',
                                  isSpotify
                                    ? 'bg-[#1ED760] text-black'
                                    : 'bg-[#0071E3] text-white'
                                )}
                              >
                                <Radio className="h-2.5 w-2.5 animate-pulse-live" />
                                MONITORING ON
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={cn(
                                'rounded-full border px-2.5 py-0.5 text-[10px] font-semibold',
                                isMon
                                  ? 'border-zinc-700 bg-zinc-800 text-zinc-200'
                                  : isSpotify
                                    ? 'border-white/[0.08] bg-[#242424] text-[#B3B3B3]'
                                    : 'border-black/[0.08] bg-black/[0.04] text-[#1D1D1F]'
                              )}
                            >
                              {chat.isGroup ? 'GROUP' : 'DIRECT'}
                            </span>
                            <span
                              className={cn(
                                'text-[11px] font-mono truncate',
                                isMon
                                  ? 'text-zinc-400'
                                  : isSpotify
                                    ? 'text-[#7A7A7A]'
                                    : 'text-[#86868B]'
                              )}
                            >
                              ID: {chat.id}
                            </span>
                            {isMon && (
                              <span
                                className={cn(
                                  'rounded-full border px-2.5 py-0.5 text-[10px] font-bold',
                                  chat.rules && chat.rules.length > 0
                                    ? 'border-emerald-500/40 text-emerald-300 bg-emerald-950/80'
                                    : 'border-amber-500/40 text-amber-300 bg-amber-950/80'
                                )}
                              >
                                {chat.rules && chat.rules.length > 0
                                  ? `${chat.rules.length} keyword rule${chat.rules.length === 1 ? '' : 's'} assigned`
                                  : '⚠️ 0 keyword rules assigned'}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 shrink-0">
                        <Button
                          size="sm"
                          variant={isMon ? 'default' : 'outline'}
                          onClick={() => handleToggle(chat.id, isMon)}
                          className={cn(
                            'rounded-full font-semibold text-xs px-5 py-2 transition-all duration-300',
                            isMon
                              ? isSpotify
                                ? 'bg-[#1ED760] hover:bg-[#1DB954] text-black font-bold shadow-sm'
                                : 'bg-white hover:bg-zinc-200 text-zinc-900 font-bold shadow-sm'
                              : isSpotify
                                ? 'bg-[#242424] hover:bg-[#2e2e2e] text-[#1ED760] border-white/[0.08]'
                                : 'border-blue-200 bg-blue-50/70 text-[#0071E3] hover:bg-[#0071E3] hover:text-white'
                          )}
                        >
                          {isMon ? 'MONITORED ✓' : 'MONITOR'}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </ScrollArea>
        </div>
      </div>
    </div>
  );
}
