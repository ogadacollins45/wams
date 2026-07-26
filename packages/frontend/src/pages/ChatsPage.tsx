import { useState } from 'react';
import { useChats } from '@/hooks/useChats';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MessageSquare, Search, Users, User, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

type Filter = 'all' | 'groups' | 'direct' | 'monitored';

export function ChatsPage() {
  const { chats, isLoading, toggleMonitoring, syncFromWhatsApp } = useChats();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [isSyncing, setIsSyncing] = useState(false);

  const handleSync = async () => {
    try {
      setIsSyncing(true);
      await syncFromWhatsApp();
      toast.success('Synced groups from WhatsApp');
    } catch {
      toast.error('Failed to sync from WhatsApp');
    } finally {
      setIsSyncing(false);
    }
  };

  const filtered = chats.filter((chat) => {
    const matchesSearch =
      !search ||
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

  const handleToggle = async (id: string, current: boolean) => {
    try {
      await toggleMonitoring(id, !current);
      toast.success(!current ? 'Monitored! Assign keywords on the Rules page to get alerts.' : 'Chat monitoring disabled');
    } catch {
      toast.error('Failed to update chat');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Chats</h2>
        <p className="text-sm text-muted-foreground">
          Select which WhatsApp chats and groups to monitor.
        </p>
      </div>

      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="flex items-center gap-2 text-base">
              <MessageSquare className="h-4 w-4 text-muted-foreground" />
              {filtered.length} chats
            </CardTitle>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-64">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search chats…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleSync}
                disabled={isSyncing}
                className="gap-2 shrink-0"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                {isSyncing ? 'Syncing…' : 'Sync from WA'}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <Tabs
            value={filter}
            onValueChange={(v) => setFilter(v as Filter)}
          >
            <TabsList>
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="groups">Groups</TabsTrigger>
              <TabsTrigger value="direct">Direct</TabsTrigger>
              <TabsTrigger value="monitored">Monitored</TabsTrigger>
            </TabsList>
          </Tabs>

          <ScrollArea className="h-[calc(100vh-320px)]">
            {isLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Skeleton key={i} className="h-14 w-full rounded-lg" />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 space-y-4 text-center">
                <p className="text-sm text-muted-foreground">
                  {chats.length === 0
                    ? 'No chats synced yet. Click below to load your WhatsApp groups!'
                    : 'No chats match your filter.'}
                </p>
                <Button
                  onClick={handleSync}
                  disabled={isSyncing}
                  className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  <RefreshCw className={`h-4 w-4 ${isSyncing ? 'animate-spin' : ''}`} />
                  {isSyncing ? 'Syncing Groups…' : 'Sync WhatsApp Groups Now'}
                </Button>
              </div>
            ) : (
              <div className="space-y-2">
                {filtered.map((chat) => (
                  <div
                    key={chat.id}
                    className="flex items-center justify-between rounded-lg border border-border/50 px-4 py-3 transition-colors hover:bg-accent/50"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted">
                        {chat.isGroup ? (
                          <Users className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <User className="h-4 w-4 text-muted-foreground" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">
                          {chat.name || chat.id}
                        </p>
                        <div className="flex items-center gap-2">
                          <Badge
                            variant="secondary"
                            className="text-xs"
                          >
                            {chat.isGroup ? 'Group' : 'DM'}
                          </Badge>
                          {chat.isMonitored && (
                            <Badge
                              variant={chat.rules && chat.rules.length > 0 ? 'default' : 'destructive'}
                              className="text-xs"
                            >
                              {chat.rules && chat.rules.length > 0
                                ? `${chat.rules.length} rule${chat.rules.length === 1 ? '' : 's'}`
                                : '⚠️ 0 rules assigned'}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <Button
                        size="sm"
                        variant={chat.isMonitored ? "default" : "outline"}
                        onClick={() => handleToggle(chat.id, chat.isMonitored)}
                        className={chat.isMonitored ? "bg-emerald-600 hover:bg-emerald-700 text-white" : "border-emerald-500/50 text-emerald-500 hover:bg-emerald-500 hover:text-white"}
                      >
                        {chat.isMonitored ? "Monitored ✓" : "Monitor"}
                      </Button>
                      <Switch
                        checked={chat.isMonitored}
                        onCheckedChange={() =>
                          handleToggle(chat.id, chat.isMonitored)
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
