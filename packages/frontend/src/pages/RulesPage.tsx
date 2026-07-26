import { useState, useEffect } from 'react';
import { useChats } from '@/hooks/useChats';
import { useKeywords } from '@/hooks/useKeywords';
import { createRule, deleteRule, getRules } from '@/api/client';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Link2, MessageSquare, Plus, Trash2, Users, User } from 'lucide-react';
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
    <div className="space-y-8">
      {/* Header Banner - Apple Light Theme */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="rounded-full bg-blue-50 px-3 py-0.5 text-[10px] font-bold text-[#0071E3] border border-blue-200">
              RULES
            </span>
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-[#1D1D1F] font-heading">
            Keyword Rules
          </h2>
          <p className="text-sm text-[#86868B]">
            Choose which keywords trigger alerts for each specific WhatsApp chat.
          </p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-12">
        {/* Left Column: Monitored Chats */}
        <div className="apple-card rounded-3xl border-black/[0.06] flex flex-col h-[650px] md:col-span-5 overflow-hidden shadow-sm">
          <div className="border-b border-black/[0.05] bg-white/80 p-5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2.5 text-base font-bold text-[#1D1D1F] font-heading">
                <MessageSquare className="h-4 w-4 text-[#0071E3]" />
                Monitored Chats
              </span>
              <span className="rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-[10px] font-bold text-[#0071E3]">
                {monitoredChats.length} CHATS
              </span>
            </div>
          </div>
          <ScrollArea className="flex-1 p-4">
            <div className="space-y-2.5">
              {monitoredChats.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 px-4 space-y-3 text-center">
                  <MessageSquare className="h-10 w-10 text-[#86868B]" />
                  <p className="text-sm font-semibold text-[#1D1D1F]">
                    No monitored chats yet
                  </p>
                  <p className="text-xs text-[#86868B]">
                    Go to Chats and enable monitoring on your chats first.
                  </p>
                </div>
              ) : (
                monitoredChats.map((chat) => (
                  <button
                    key={chat.id}
                    onClick={() => setSelectedChatId(chat.id)}
                    className={`w-full flex items-center justify-between rounded-2xl p-4 text-left transition-all ${
                      selectedChatId === chat.id
                        ? 'bg-[#0071E3]/10 border border-[#0071E3]/40 shadow-xs'
                        : 'border border-black/[0.05] bg-white hover:bg-black/[0.02] hover:border-black/[0.1]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#0071E3]">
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
                        <p className="text-xs font-mono text-[#86868B] truncate">
                          {chat.id}
                        </p>
                      </div>
                    </div>
                    {chat.rules && chat.rules.length > 0 ? (
                      <span className="rounded-full bg-[#0071E3] px-2.5 py-0.5 text-[10px] font-bold text-white shadow-2xs shrink-0">
                        {chat.rules.length} {chat.rules.length === 1 ? 'RULE' : 'RULES'}
                      </span>
                    ) : (
                      <span className="rounded-full bg-black/[0.04] px-2.5 py-0.5 text-[10px] font-semibold text-[#86868B] shrink-0">
                        0 RULES
                      </span>
                    )}
                  </button>
                ))
              )}
            </div>
          </ScrollArea>
        </div>

        {/* Right Column: Rule Assignment */}
        <div className="apple-card rounded-3xl border-black/[0.06] flex flex-col h-[650px] md:col-span-7 overflow-hidden shadow-sm">
          <div className="border-b border-black/[0.05] bg-white/80 p-5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2.5 text-base font-bold text-[#1D1D1F] font-heading">
                <Link2 className="h-4 w-4 text-[#0071E3]" />
                Assigned Keywords
              </span>
              {selectedChat && (
                <span className="font-mono text-xs font-semibold text-[#1D1D1F] truncate max-w-xs">
                  Chat: {selectedChat.name || selectedChat.id}
                </span>
              )}
            </div>
          </div>
          <ScrollArea className="flex-1 bg-black/[0.01]">
            {!selectedChat ? (
              <div className="flex flex-col items-center justify-center h-full py-24 text-center">
                <Link2 className="h-10 w-10 text-[#86868B] mb-3" />
                <p className="text-sm font-semibold text-[#1D1D1F]">
                  Select a chat from the left
                </p>
                <p className="text-xs text-[#86868B] mt-1">
                  Choose a chat to assign or remove alert keywords.
                </p>
              </div>
            ) : isLoadingRules ? (
              <div className="flex h-full items-center justify-center p-8 text-center text-sm font-mono text-[#86868B]">
                Syncing keyword rules...
              </div>
            ) : (
              <div className="p-6 space-y-8">
                {/* Active Bindings Section */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-xs font-bold text-[#0071E3] uppercase tracking-wider">
                      Assigned Keywords ({activeKeywordIds.size})
                    </h3>
                    <span className="text-xs font-semibold text-[#86868B]">
                      Click keyword to remove
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2.5 rounded-2xl border border-blue-200 bg-blue-50/40 p-5 min-h-[100px]">
                    {keywords
                      .filter((k) => activeKeywordIds.has(k.id))
                      .map((keyword) => (
                        <span
                          key={keyword.id}
                          onClick={() => handleRemove(keyword.id)}
                          className="group inline-flex items-center gap-2 rounded-full border border-blue-200 bg-[#0071E3] px-4 py-2 text-xs font-bold text-white shadow-xs cursor-pointer transition-all hover:bg-red-600 hover:border-red-600"
                        >
                          <span>{keyword.text}</span>
                          <Trash2 className="h-3 w-3 text-white transition-colors" />
                        </span>
                      ))}
                    {activeKeywordIds.size === 0 && (
                      <p className="text-xs text-[#86868B] italic my-auto">
                        No keywords assigned to this chat yet. Click an available keyword below to assign it.
                      </p>
                    )}
                  </div>
                </div>

                {/* Available Keywords Section */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-xs font-bold text-[#86868B] uppercase tracking-wider">
                      Available Keywords ({keywords.filter((k) => !activeKeywordIds.has(k.id)).length})
                    </h3>
                    <span className="text-xs font-semibold text-[#86868B]">
                      Click to assign
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2.5 rounded-2xl border border-black/[0.06] bg-white/70 p-5 min-h-[100px]">
                    {keywords
                      .filter((k) => !activeKeywordIds.has(k.id))
                      .map((keyword) => (
                        <span
                          key={keyword.id}
                          onClick={() => handleAssign(keyword.id)}
                          className="inline-flex items-center gap-2 rounded-full border border-black/[0.08] bg-white px-4 py-2 text-xs font-semibold text-[#1D1D1F] cursor-pointer transition-all hover:bg-[#0071E3] hover:border-[#0071E3] hover:text-white hover:shadow-xs"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>{keyword.text}</span>
                        </span>
                      ))}
                    {keywords.filter((k) => !activeKeywordIds.has(k.id)).length === 0 && (
                      <p className="text-xs text-[#86868B] italic my-auto">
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
