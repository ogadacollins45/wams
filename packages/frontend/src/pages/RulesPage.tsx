import { useState, useEffect } from 'react';
import { useChats } from '@/hooks/useChats';
import { useKeywords } from '@/hooks/useKeywords';
import { createRule, deleteRule, getRules } from '@/api/client';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Link2, MessageSquare, Plus, Trash2, Users, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/lib/utils';

export function RulesPage() {
  const { chats, refetch: refetchChats } = useChats();
  const { keywords } = useKeywords();
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [activeKeywordIds, setActiveKeywordIds] = useState<Set<string>>(new Set());
  const [isLoadingRules, setIsLoadingRules] = useState(false);
  const { theme } = useTheme();
  const isSpotify = theme === 'spotify';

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
              ALERT BINDINGS
            </span>
          </div>
          <h2
            className={cn(
              'text-3xl font-extrabold tracking-tight font-heading',
              isSpotify ? 'text-white' : 'text-[#1D1D1F]'
            )}
          >
            Chat Keyword Bindings
          </h2>
          <p
            className={cn(
              'text-sm',
              isSpotify ? 'text-[#B3B3B3]' : 'text-[#86868B]'
            )}
          >
            Select a monitored WhatsApp chat on the left, then assign or remove keyword rules on the right.
          </p>
        </div>
      </div>

      {/* Main Split Interface */}
      <div className="grid gap-6 md:grid-cols-12">
        {/* Left Column: Monitored Chats Selection List */}
        <div
          className={cn(
            'rounded-3xl border flex flex-col h-[650px] md:col-span-5 overflow-hidden shadow-sm transition-colors',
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
            <div className="flex items-center justify-between">
              <span
                className={cn(
                  'flex items-center gap-2 text-base font-bold font-heading',
                  isSpotify ? 'text-white' : 'text-[#1D1D1F]'
                )}
              >
                <MessageSquare
                  className={cn(
                    'h-4 w-4',
                    isSpotify ? 'text-[#1ED760]' : 'text-[#0071E3]'
                  )}
                />
                Monitored Chats ({monitoredChats.length})
              </span>
              <span
                className={cn(
                  'text-xs font-semibold',
                  isSpotify ? 'text-[#7A7A7A]' : 'text-[#86868B]'
                )}
              >
                Select Target
              </span>
            </div>
          </div>

          <ScrollArea className="flex-1 p-3">
            <div className="space-y-2">
              {monitoredChats.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-8 text-center my-auto">
                  <MessageSquare
                    className={cn(
                      'h-8 w-8 mb-2',
                      isSpotify ? 'text-[#7A7A7A]' : 'text-[#86868B]'
                    )}
                  />
                  <p
                    className={cn(
                      'text-sm font-bold',
                      isSpotify ? 'text-white' : 'text-[#1D1D1F]'
                    )}
                  >
                    No monitored chats
                  </p>
                  <p
                    className={cn(
                      'text-xs mt-1',
                      isSpotify ? 'text-[#B3B3B3]' : 'text-[#86868B]'
                    )}
                  >
                    Enable monitoring on chats in the "Chats & Groups" page first.
                  </p>
                </div>
              ) : (
                monitoredChats.map((chat) => {
                  const isSelected = selectedChatId === chat.id;
                  return (
                    <button
                      key={chat.id}
                      onClick={() => setSelectedChatId(chat.id)}
                      className={cn(
                        'w-full flex items-center justify-between rounded-2xl border p-3.5 text-left transition-all duration-200',
                        isSelected
                          ? isSpotify
                            ? 'border-[#1ED760]/40 bg-[#1a261d] text-white shadow-md'
                            : 'border-zinc-800 bg-zinc-900 text-white shadow-md'
                          : isSpotify
                            ? 'border-white/[0.06] bg-[#242424]/40 text-white hover:bg-[#242424]'
                            : 'border-black/[0.05] bg-white/60 text-[#1D1D1F] hover:bg-white'
                      )}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={cn(
                            'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border',
                            isSelected
                              ? isSpotify
                                ? 'bg-[#242424] border-[#1ED760]/40 text-[#1ED760]'
                                : 'bg-zinc-800 border-zinc-700 text-white'
                              : isSpotify
                                ? 'bg-[#242424] border-white/[0.08] text-[#B3B3B3]'
                                : 'bg-blue-50 border-blue-200 text-[#0071E3]'
                          )}
                        >
                          {chat.isGroup ? (
                            <Users className="h-4 w-4" />
                          ) : (
                            <User className="h-4 w-4" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold truncate">
                            {chat.name || chat.id}
                          </p>
                          <p
                            className={cn(
                              'text-xs font-mono truncate',
                              isSelected
                                ? 'text-zinc-400'
                                : isSpotify
                                  ? 'text-[#7A7A7A]'
                                  : 'text-[#86868B]'
                            )}
                          >
                            {chat.id}
                          </p>
                        </div>
                      </div>
                      {chat.rules && chat.rules.length > 0 ? (
                        <span
                          className={cn(
                            'rounded-full px-2.5 py-0.5 text-[10px] font-bold shadow-2xs shrink-0',
                            isSpotify
                              ? 'bg-[#1ED760] text-black'
                              : 'bg-[#0071E3] text-white'
                          )}
                        >
                          {chat.rules.length} {chat.rules.length === 1 ? 'RULE' : 'RULES'}
                        </span>
                      ) : (
                        <span
                          className={cn(
                            'rounded-full px-2.5 py-0.5 text-[10px] font-semibold shrink-0',
                            isSelected
                              ? 'bg-zinc-800 text-zinc-300'
                              : isSpotify
                                ? 'bg-[#242424] text-[#B3B3B3]'
                                : 'bg-black/[0.04] text-[#86868B]'
                          )}
                        >
                          0 RULES
                        </span>
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </ScrollArea>
        </div>

        {/* Right Column: Rule Assignment */}
        <div
          className={cn(
            'rounded-3xl border flex flex-col h-[650px] md:col-span-7 overflow-hidden shadow-sm transition-colors',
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
            <div className="flex items-center justify-between">
              <span
                className={cn(
                  'flex items-center gap-2.5 text-base font-bold font-heading',
                  isSpotify ? 'text-white' : 'text-[#1D1D1F]'
                )}
              >
                <Link2
                  className={cn(
                    'h-4 w-4',
                    isSpotify ? 'text-[#1ED760]' : 'text-[#0071E3]'
                  )}
                />
                Assigned Keywords
              </span>
              {selectedChat && (
                <span
                  className={cn(
                    'font-mono text-xs font-semibold truncate max-w-xs',
                    isSpotify ? 'text-white' : 'text-[#1D1D1F]'
                  )}
                >
                  Chat: {selectedChat.name || selectedChat.id}
                </span>
              )}
            </div>
          </div>
          <ScrollArea className="flex-1">
            {!selectedChatId ? (
              <div className="flex h-full flex-col items-center justify-center p-8 text-center my-auto">
                <Link2
                  className={cn(
                    'h-10 w-10 mb-3',
                    isSpotify ? 'text-[#7A7A7A]' : 'text-[#86868B]'
                  )}
                />
                <p
                  className={cn(
                    'text-sm font-bold',
                    isSpotify ? 'text-white' : 'text-[#1D1D1F]'
                  )}
                >
                  No chat selected
                </p>
                <p
                  className={cn(
                    'text-xs mt-1',
                    isSpotify ? 'text-[#B3B3B3]' : 'text-[#86868B]'
                  )}
                >
                  Click a monitored chat on the left to configure its alert keyword bindings.
                </p>
              </div>
            ) : isLoadingRules ? (
              <div
                className={cn(
                  'flex h-full items-center justify-center p-8 text-center text-sm font-mono',
                  isSpotify ? 'text-[#B3B3B3]' : 'text-[#86868B]'
                )}
              >
                Syncing keyword rules...
              </div>
            ) : (
              <div className="p-6 space-y-8">
                {/* Active Bindings Section - Dark-Oriented Box */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3
                      className={cn(
                        'text-xs font-bold uppercase tracking-wider',
                        isSpotify ? 'text-[#1ED760]' : 'text-[#0071E3]'
                      )}
                    >
                      Assigned Keywords ({activeKeywordIds.size})
                    </h3>
                    <span
                      className={cn(
                        'text-xs font-semibold',
                        isSpotify ? 'text-[#B3B3B3]' : 'text-[#86868B]'
                      )}
                    >
                      Click keyword to remove
                    </span>
                  </div>
                  <div
                    className={cn(
                      'flex flex-wrap gap-2.5 rounded-2xl border p-5 min-h-[100px] transition-colors',
                      isSpotify
                        ? 'border-white/[0.08] bg-[#242424]/60'
                        : 'border-zinc-800 bg-zinc-900 text-white'
                    )}
                  >
                    {keywords
                      .filter((k) => activeKeywordIds.has(k.id))
                      .map((keyword) => (
                        <span
                          key={keyword.id}
                          onClick={() => handleRemove(keyword.id)}
                          className={cn(
                            'group inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold shadow-xs cursor-pointer transition-all hover:bg-red-600 hover:border-red-600 hover:text-white',
                            isSpotify
                              ? 'bg-[#1ED760] border-[#1ED760] text-black'
                              : 'bg-[#0071E3] border-blue-400 text-white'
                          )}
                        >
                          <span>{keyword.text}</span>
                          <Trash2
                            className={cn(
                              'h-3 w-3 transition-colors',
                              isSpotify ? 'text-black group-hover:text-white' : 'text-white'
                            )}
                          />
                        </span>
                      ))}
                    {activeKeywordIds.size === 0 && (
                      <p
                        className={cn(
                          'text-xs italic my-auto',
                          isSpotify ? 'text-[#7A7A7A]' : 'text-zinc-400'
                        )}
                      >
                        No keywords assigned to this chat yet. Click an available keyword below to assign it.
                      </p>
                    )}
                  </div>
                </div>

                {/* Available Keywords Section */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3
                      className={cn(
                        'text-xs font-bold uppercase tracking-wider',
                        isSpotify ? 'text-[#B3B3B3]' : 'text-[#86868B]'
                      )}
                    >
                      Available Keywords ({keywords.filter((k) => !activeKeywordIds.has(k.id)).length})
                    </h3>
                    <span
                      className={cn(
                        'text-xs font-semibold',
                        isSpotify ? 'text-[#B3B3B3]' : 'text-[#86868B]'
                      )}
                    >
                      Click to assign
                    </span>
                  </div>
                  <div
                    className={cn(
                      'flex flex-wrap gap-2.5 rounded-2xl border p-5 min-h-[100px] transition-colors',
                      isSpotify
                        ? 'border-white/[0.08] bg-[#181818]'
                        : 'border-black/[0.06] bg-white/70'
                    )}
                  >
                    {keywords
                      .filter((k) => !activeKeywordIds.has(k.id))
                      .map((keyword) => (
                        <span
                          key={keyword.id}
                          onClick={() => handleAssign(keyword.id)}
                          className={cn(
                            'inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold cursor-pointer transition-all',
                            isSpotify
                              ? 'border-white/[0.08] bg-[#242424] text-white hover:bg-[#1ED760] hover:border-[#1ED760] hover:text-black hover:font-bold'
                              : 'border-black/[0.08] bg-white text-[#1D1D1F] hover:bg-[#0071E3] hover:border-[#0071E3] hover:text-white hover:shadow-xs'
                          )}
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>{keyword.text}</span>
                        </span>
                      ))}
                    {keywords.filter((k) => !activeKeywordIds.has(k.id)).length === 0 && (
                      <p
                        className={cn(
                          'text-xs italic my-auto',
                          isSpotify ? 'text-[#7A7A7A]' : 'text-[#86868B]'
                        )}
                      >
                        All available keywords are currently assigned to this chat.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </ScrollArea>
        </div>
      </div>
    </div>
  );
}
