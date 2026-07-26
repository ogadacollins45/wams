import { useState } from 'react';
import { useChats } from '@/hooks/useChats';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MessageSquare, Search, Users, User, RefreshCw, Radio } from 'lucide-react';
import toast from 'react-hot-toast';

type Filter = 'all' | 'groups' | 'direct' | 'monitored';

export function ChatsPage() {
  const { chats, isLoading, toggleMonitoring, syncFromWhatsApp } = useChats();
  const [filter, setFilter] = useState<Filter>('all');
  const [search, setSearch] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);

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
      {/* Header Banner - Apple Light Theme */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="rounded-full bg-blue-50 px-3 py-0.5 text-[10px] font-bold text-[#0071E3] border border-blue-200">
              WHATSAPP CHATS
            </span>
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-[#1D1D1F] font-heading">
            WhatsApp Chats & Groups
          </h2>
          <p className="text-sm text-[#86868B]">
            Choose which WhatsApp chats or groups to monitor for your alert keywords.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            size="sm"
            onClick={handleSync}
            disabled={isSyncing}
            className="rounded-full bg-[#0071E3] hover:bg-[#0A84FF] text-white font-semibold px-6 shadow-[0_4px_14px_rgba(0,113,227,0.32)] transition-all"
          >
            <RefreshCw className={`mr-2 h-4 w-4 ${isSyncing ? 'animate-spin' : ''}`} />
            {isSyncing ? 'SYNCING CHATS...' : 'SYNC FROM WHATSAPP'}
          </Button>
        </div>
      </div>

      {/* Target Statistics Strip */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="apple-card rounded-3xl p-5 border-black/[0.06] flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-[#86868B] uppercase tracking-wider">Total Chats</p>
            <p className="text-3xl font-extrabold font-heading text-[#1D1D1F] mt-1">{chats.length}</p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-black/[0.03] border border-black/[0.06]">
            <MessageSquare className="h-5 w-5 text-[#86868B]" />
          </div>
        </div>
        <div className="apple-card rounded-3xl p-5 border-blue-200/80 bg-blue-50/30 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-[#0071E3] uppercase tracking-wider">Monitored Chats</p>
            <p className="text-3xl font-extrabold font-heading text-[#0071E3] mt-1">{monitoredCount}</p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100/70 border border-blue-200">
            <Radio className="h-5 w-5 text-[#0071E3] animate-pulse-live" />
          </div>
        </div>
        <div className="apple-card rounded-3xl p-5 border-black/[0.06] flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-[#86868B] uppercase tracking-wider">Unmonitored Chats</p>
            <p className="text-3xl font-extrabold font-heading text-[#1D1D1F] mt-1">{chats.length - monitoredCount}</p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 border border-indigo-100">
            <Users className="h-5 w-5 text-[#5E5CE6]" />
          </div>
        </div>
      </div>

      {/* Main Filter & List Console */}
      <div className="apple-card rounded-3xl border-black/[0.06] overflow-hidden">
        <div className="border-b border-black/[0.05] bg-white/80 p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#86868B]" />
              <Input
                placeholder="Search chats by name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-11 rounded-full bg-white border-black/[0.08] text-sm focus-visible:ring-[#0071E3] text-[#1D1D1F] shadow-2xs h-10"
              />
            </div>

            <Tabs
              value={filter}
              onValueChange={(val) => setFilter(val as Filter)}
              className="w-full sm:w-auto"
            >
              <TabsList className="rounded-full bg-black/[0.04] p-1 border border-black/[0.05]">
                <TabsTrigger
                  value="all"
                  className="rounded-full px-4 py-1.5 text-xs font-semibold transition-all data-[state=active]:bg-[#0071E3] data-[state=active]:text-white data-[state=active]:shadow-sm"
                >
                  ALL ({chats.length})
                </TabsTrigger>
                <TabsTrigger
                  value="monitored"
                  className="rounded-full px-4 py-1.5 text-xs font-semibold transition-all data-[state=active]:bg-[#0071E3] data-[state=active]:text-white data-[state=active]:shadow-sm"
                >
                  MONITORED ({monitoredCount})
                </TabsTrigger>
                <TabsTrigger
                  value="groups"
                  className="rounded-full px-4 py-1.5 text-xs font-semibold transition-all data-[state=active]:bg-[#0071E3] data-[state=active]:text-white data-[state=active]:shadow-sm"
                >
                  GROUPS
                </TabsTrigger>
                <TabsTrigger
                  value="direct"
                  className="rounded-full px-4 py-1.5 text-xs font-semibold transition-all data-[state=active]:bg-[#0071E3] data-[state=active]:text-white data-[state=active]:shadow-sm"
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
                  <Skeleton key={i} className="h-20 w-full rounded-2xl bg-black/[0.04]" />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <MessageSquare className="h-10 w-10 text-[#86868B] mb-3" />
                <p className="text-sm font-semibold text-[#1D1D1F]">
                  No WhatsApp chats found
                </p>
                <p className="text-xs text-[#86868B] mt-1">
                  Try adjusting your search query or sync your WhatsApp list.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filtered.map((chat) => (
                  <div
                    key={chat.id}
                    className={`group flex items-center justify-between rounded-2xl border p-4 transition-all duration-300 ${
                      chat.isMonitored
                        ? 'border-[#0071E3]/25 bg-blue-50/50 shadow-sm'
                        : 'border-black/[0.05] bg-white/70 hover:bg-white hover:border-black/[0.1] hover:shadow-xs'
                    }`}
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border ${
                          chat.isGroup
                            ? 'border-blue-200 bg-blue-50 text-[#0071E3]'
                            : 'border-emerald-200 bg-emerald-50 text-[#34C759]'
                        }`}
                      >
                        {chat.isGroup ? (
                          <Users className="h-5 w-5" />
                        ) : (
                          <User className="h-5 w-5" />
                        )}
                      </div>
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2">
                          <p className="text-base font-bold text-[#1D1D1F] truncate font-heading">
                            {chat.name || chat.id}
                          </p>
                          {chat.isMonitored && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#0071E3] px-2.5 py-0.5 text-[10px] font-bold text-white shadow-2xs">
                              <Radio className="h-2.5 w-2.5 animate-pulse-live" />
                              MONITORING ON
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full border border-black/[0.08] bg-black/[0.04] px-2.5 py-0.5 text-[10px] font-semibold text-[#1D1D1F]">
                            {chat.isGroup ? 'GROUP' : 'DIRECT'}
                          </span>
                          <span className="text-[11px] font-mono text-[#86868B] truncate">
                            ID: {chat.id}
                          </span>
                          {chat.isMonitored && (
                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                                chat.rules && chat.rules.length > 0
                                  ? 'border-emerald-200 text-emerald-700 bg-emerald-50'
                                  : 'border-amber-200 text-amber-700 bg-amber-50'
                              }`}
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
                        variant={chat.isMonitored ? 'default' : 'outline'}
                        onClick={() => handleToggle(chat.id, chat.isMonitored)}
                        className={`rounded-full font-semibold text-xs px-5 py-2 transition-all duration-300 ${
                          chat.isMonitored
                            ? 'bg-[#0071E3] hover:bg-[#0A84FF] text-white shadow-xs'
                            : 'border-blue-200 bg-blue-50/70 text-[#0071E3] hover:bg-[#0071E3] hover:text-white'
                        }`}
                      >
                        {chat.isMonitored ? 'MONITORED ✓' : 'MONITOR'}
                      </Button>
                      <Switch
                        checked={chat.isMonitored}
                        onCheckedChange={(checked) =>
                          toggleMonitoring(chat.id, checked)
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </div>
      </div>
    </div>
  );
}
