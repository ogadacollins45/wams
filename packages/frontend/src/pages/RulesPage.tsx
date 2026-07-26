import { useState, useEffect } from 'react';
import { useChats } from '@/hooks/useChats';
import { useKeywords } from '@/hooks/useKeywords';
import { createRule, deleteRule, getRules } from '@/api/client';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Link2, MessageSquare, Plus, Trash2, Users, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import toast from 'react-hot-toast';

export function RulesPage() {
  const { chats, refetch: refetchChats } = useChats();
  const { keywords } = useKeywords();
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [activeKeywordIds, setActiveKeywordIds] = useState<Set<string>>(new Set());
  const [isLoadingRules, setIsLoadingRules] = useState(false);

  // We only care about monitored chats for rules
  const monitoredChats = chats.filter((c) => c.isMonitored);
  const selectedChat = chats.find((c) => c.id === selectedChatId);

  useEffect(() => {
    if (!selectedChatId) {
      setActiveKeywordIds(new Set());
      return;
    }
    setIsLoadingRules(true);
    getRules(selectedChatId)
      .then((rules) => {
        setActiveKeywordIds(new Set(rules.map((r) => r.keywordId)));
      })
      .catch(() => {
        setActiveKeywordIds(new Set());
      })
      .finally(() => {
        setIsLoadingRules(false);
      });
  }, [selectedChatId]);

  const handleAssign = async (keywordId: string) => {
    if (!selectedChatId) return;
    try {
      await createRule(selectedChatId, keywordId);
      setActiveKeywordIds((prev) => new Set(prev).add(keywordId));
      refetchChats();
      toast.success('Keyword assigned');
    } catch {
      toast.error('Failed to assign keyword (maybe already assigned?)');
    }
  };

  const handleRemove = async (keywordId: string) => {
    if (!selectedChatId) return;
    try {
      await deleteRule(selectedChatId, keywordId);
      setActiveKeywordIds((prev) => {
        const next = new Set(prev);
        next.delete(keywordId);
        return next;
      });
      refetchChats();
      toast.success('Keyword removed');
    } catch {
      toast.error('Failed to remove keyword');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Rules</h2>
        <p className="text-sm text-muted-foreground">
          Assign keywords to specific chats.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Left Column: Monitored Chats */}
        <Card className="border-border/50 flex flex-col h-[calc(100vh-200px)]">
          <CardHeader className="pb-3 border-b border-border/50 shrink-0">
            <CardTitle className="flex items-center gap-2 text-base">
              <MessageSquare className="h-4 w-4 text-muted-foreground" />
              Monitored Chats
            </CardTitle>
          </CardHeader>
          <ScrollArea className="flex-1">
            <div className="p-4 space-y-2">
              {monitoredChats.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 space-y-4 text-center">
                  <p className="text-sm text-muted-foreground">
                    You haven't enabled monitoring for any chats yet.
                  </p>
                  <Link to="/chats">
                    <Button className="bg-emerald-600 hover:bg-emerald-700 text-white">
                      Go to Chats Page to Enable Monitoring
                    </Button>
                  </Link>
                </div>
              ) : (
                monitoredChats.map((chat) => (
                  <button
                    key={chat.id}
                    onClick={() => setSelectedChatId(chat.id)}
                    className={cn(
                      'w-full flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left transition-colors',
                      selectedChatId === chat.id
                        ? 'border-emerald-500/50 bg-emerald-500/10'
                        : 'border-border/50 hover:bg-accent'
                    )}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-background">
                        {chat.isGroup ? (
                          <Users className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <User className="h-4 w-4 text-muted-foreground" />
                        )}
                      </div>
                      <span className="text-sm font-medium truncate">
                        {chat.name || chat.id}
                      </span>
                    </div>
                    {chat.rules && chat.rules.length > 0 && (
                      <Badge variant="secondary" className="text-xs shrink-0">
                        {chat.rules.length} {chat.rules.length === 1 ? 'rule' : 'rules'}
                      </Badge>
                    )}
                  </button>
                ))
              )}
            </div>
          </ScrollArea>
        </Card>

        {/* Right Column: Rule Assignment */}
        <Card className="border-border/50 flex flex-col h-[calc(100vh-200px)]">
          <CardHeader className="pb-3 border-b border-border/50 shrink-0">
            <CardTitle className="flex items-center gap-2 text-base">
              <Link2 className="h-4 w-4 text-muted-foreground" />
              Assigned Keywords
            </CardTitle>
          </CardHeader>
          <ScrollArea className="flex-1 bg-muted/20">
            {!selectedChat ? (
              <div className="flex h-full items-center justify-center p-8 text-center text-sm text-muted-foreground">
                Select a chat from the left to manage its keyword rules.
              </div>
            ) : isLoadingRules ? (
              <div className="flex h-full items-center justify-center p-8 text-center text-sm text-muted-foreground">
                Loading rules…
              </div>
            ) : (
              <div className="p-4 space-y-6">
                <div>
                  <h3 className="mb-3 text-sm font-medium">Available Keywords</h3>
                  <div className="flex flex-wrap gap-2">
                    {keywords
                      .filter((k) => !activeKeywordIds.has(k.id))
                      .map((keyword) => (
                        <Badge
                          key={keyword.id}
                          variant="outline"
                          className="cursor-pointer hover:bg-emerald-500 hover:text-white transition-colors"
                          onClick={() => handleAssign(keyword.id)}
                        >
                          <Plus className="mr-1 h-3 w-3" />
                          {keyword.text}
                        </Badge>
                      ))}
                    {keywords.filter((k) => !activeKeywordIds.has(k.id)).length === 0 && (
                      <p className="text-xs text-muted-foreground italic">
                        All keywords are currently assigned to this chat.
                      </p>
                    )}
                  </div>
                </div>

                <div className="border-t border-border/50 pt-6">
                  <h3 className="mb-3 text-sm font-medium text-emerald-500">Currently Active</h3>
                  <div className="flex flex-wrap gap-2">
                    {keywords
                      .filter((k) => activeKeywordIds.has(k.id))
                      .map((keyword) => (
                        <Badge
                          key={keyword.id}
                          variant="default"
                          className="bg-emerald-500/20 text-emerald-500 hover:bg-emerald-500/30 cursor-pointer pr-1"
                          onClick={() => handleRemove(keyword.id)}
                        >
                          {keyword.text}
                          <div className="ml-2 rounded-full p-0.5 hover:bg-emerald-500/50">
                            <Trash2 className="h-3 w-3" />
                          </div>
                        </Badge>
                      ))}
                    {activeKeywordIds.size === 0 && (
                      <p className="text-xs text-muted-foreground italic">
                        No keywords assigned yet. Click an available keyword above to assign.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </ScrollArea>
        </Card>
      </div>
    </div>
  );
}
