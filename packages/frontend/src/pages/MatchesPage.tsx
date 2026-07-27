import { useState } from 'react';
import { useMatches } from '@/hooks/useMatches';
import { clearAllMatches } from '@/api/client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Bell,
  Search,
  Trash2,
  Calendar,
  Filter,
  User,
  MessageCircle,
  Archive,
  ArchiveRestore,
  RefreshCw,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/lib/utils';

export function MatchesPage() {
  const [search, setSearch] = useState('');
  const [filterArchived, setFilterArchived] = useState<boolean | undefined>(undefined);
  const [page, setPage] = useState(1);
  const [isClearing, setIsClearing] = useState(false);
  const { theme } = useTheme();
  const isSpotify = theme === 'spotify';

  const {
    matches,
    pagination,
    isLoading,
    archiveMatch,
    removeMatch,
    refetch,
  } = useMatches({
    isArchived: filterArchived,
    page,
    limit: 10,
  });

  const total = pagination.total;

  const filtered = matches.filter((match) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      match.messageBody.toLowerCase().includes(q) ||
      match.keyword.text.toLowerCase().includes(q) ||
      (match.senderName && match.senderName.toLowerCase().includes(q)) ||
      (match.chat.name && match.chat.name.toLowerCase().includes(q))
    );
  });

  const handleToggleArchive = async (id: string, isArchived: boolean) => {
    try {
      await archiveMatch(id, !isArchived);
      toast.success(isArchived ? 'Alert unarchived' : 'Alert archived');
    } catch {
      toast.error('Failed to update alert status');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await removeMatch(id);
      toast.success('Alert deleted');
    } catch {
      toast.error('Failed to delete alert');
    }
  };

  const handleClearAll = async () => {
    if (!window.confirm('Are you sure you want to delete ALL alert match logs? This cannot be undone.')) {
      return;
    }
    setIsClearing(true);
    try {
      const res = await clearAllMatches();
      toast.success(`Cleared ${res.count} alert matches`);
      refetch();
    } catch {
      toast.error('Failed to clear matches');
    } finally {
      setIsClearing(false);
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
              ALERT ARCHIVE
            </span>
          </div>
          <h2
            className={cn(
              'text-3xl font-extrabold tracking-tight font-heading',
              isSpotify ? 'text-white' : 'text-[#1D1D1F]'
            )}
          >
            Matched Messages
          </h2>
          <p
            className={cn(
              'text-sm',
              isSpotify ? 'text-[#B3B3B3]' : 'text-[#86868B]'
            )}
          >
            Real-time log of all WhatsApp messages that triggered your keyword monitoring alerts.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            size="sm"
            onClick={refetch}
            variant="outline"
            className={cn(
              'rounded-full font-semibold px-4 transition-all',
              isSpotify
                ? 'border-white/[0.12] bg-[#242424] text-white hover:bg-[#2e2e2e]'
                : 'border-black/[0.08] bg-white text-[#1D1D1F] hover:bg-black/[0.04]'
            )}
          >
            <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
            REFRESH
          </Button>
          {total > 0 && (
            <Button
              size="sm"
              variant="destructive"
              onClick={handleClearAll}
              disabled={isClearing}
              className="rounded-full font-semibold px-4 shadow-xs"
            >
              <Trash2 className="mr-1.5 h-3.5 w-3.5" />
              {isClearing ? 'CLEARING...' : 'CLEAR ALL LOGS'}
            </Button>
          )}
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            onClick={() => {
              setFilterArchived(false);
              setPage(1);
            }}
            className={cn(
              'rounded-full text-xs font-semibold px-5 py-2 transition-all',
              filterArchived === false
                ? isSpotify
                  ? 'bg-[#1ED760] text-black font-bold shadow-md'
                  : 'bg-[#0071E3] text-white shadow-md'
                : isSpotify
                  ? 'border border-white/[0.12] bg-[#242424] text-white hover:bg-[#2e2e2e]'
                  : 'border border-black/[0.08] bg-white text-[#1D1D1F] hover:bg-black/[0.04]'
            )}
          >
            ACTIVE ALERTS
          </Button>
          <Button
            size="sm"
            onClick={() => {
              setFilterArchived(true);
              setPage(1);
            }}
            className={cn(
              'rounded-full text-xs font-semibold px-5 py-2 transition-all',
              filterArchived === true
                ? isSpotify
                  ? 'bg-[#1ED760] text-black font-bold shadow-md'
                  : 'bg-[#0071E3] text-white shadow-md'
                : isSpotify
                  ? 'border border-white/[0.12] bg-[#242424] text-white hover:bg-[#2e2e2e]'
                  : 'border border-black/[0.08] bg-white text-[#1D1D1F] hover:bg-black/[0.04]'
            )}
          >
            ARCHIVED
          </Button>
          <Button
            size="sm"
            onClick={() => {
              setFilterArchived(undefined);
              setPage(1);
            }}
            className={cn(
              'rounded-full text-xs font-semibold px-5 py-2 transition-all',
              filterArchived === undefined
                ? isSpotify
                  ? 'bg-[#1ED760] text-black font-bold shadow-md'
                  : 'bg-[#0071E3] text-white shadow-md'
                : isSpotify
                  ? 'border border-white/[0.12] bg-[#242424] text-white hover:bg-[#2e2e2e]'
                  : 'border border-black/[0.08] bg-white text-[#1D1D1F] hover:bg-black/[0.04]'
            )}
          >
            <Filter className="mr-1.5 h-3.5 w-3.5" />
            ALL ALERTS
          </Button>
        </div>
      </div>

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
          <div className="relative max-w-md">
            <Search
              className={cn(
                'absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2',
                isSpotify ? 'text-[#7A7A7A]' : 'text-[#86868B]'
              )}
            />
            <Input
              placeholder="Search messages, keywords, or senders..."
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
        </div>

        <div className="p-5">
          <ScrollArea className="h-[600px] pr-3">
            {isLoading ? (
              <div className="space-y-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton
                    key={i}
                    className={cn(
                      'h-28 w-full rounded-2xl',
                      isSpotify ? 'bg-[#242424]' : 'bg-black/[0.04]'
                    )}
                  />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <Bell
                  className={cn(
                    'mb-4 h-12 w-12',
                    isSpotify ? 'text-[#7A7A7A]' : 'text-[#86868B]'
                  )}
                />
                <p
                  className={cn(
                    'text-base font-bold font-heading',
                    isSpotify ? 'text-white' : 'text-[#1D1D1F]'
                  )}
                >
                  No matched alerts found
                </p>
                <p
                  className={cn(
                    'text-xs mt-1 max-w-sm',
                    isSpotify ? 'text-[#B3B3B3]' : 'text-[#86868B]'
                  )}
                >
                  Waiting for messages to match your keywords in your monitored WhatsApp chats...
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filtered.map((match) => (
                  <div
                    key={match.id}
                    className={cn(
                      'group flex flex-col gap-4 rounded-2xl border p-5 transition-all duration-300 hover:shadow-md hover:-translate-y-0.5 sm:flex-row sm:items-start justify-between',
                      isSpotify
                        ? 'bg-[#242424]/50 border-white/[0.08] text-white hover:bg-[#242424] hover:border-[#1ED760]/40'
                        : 'bg-white border-black/[0.06] hover:border-blue-200'
                    )}
                  >
                    {/* Left: Telemetry Token & Time */}
                    <div className="flex w-full flex-col gap-2.5 sm:w-56 shrink-0">
                      <div
                        className={cn(
                          'flex items-center gap-1.5 font-mono text-xs',
                          isSpotify ? 'text-[#B3B3B3]' : 'text-[#86868B]'
                        )}
                      >
                        <Calendar
                          className={cn(
                            'h-3.5 w-3.5',
                            isSpotify ? 'text-[#1ED760]' : 'text-[#0071E3]'
                          )}
                        />
                        {new Date(match.timestamp).toLocaleString()}
                      </div>
                      <span
                        className={cn(
                          'w-fit rounded-full border px-3 py-1 font-semibold text-xs',
                          isSpotify
                            ? 'bg-[#1ED760]/10 border-[#1ED760]/30 text-[#1ED760]'
                            : 'bg-blue-50 border-blue-200 text-[#0071E3]'
                        )}
                      >
                        KEYWORD: {match.keyword.text}
                      </span>
                      {match.isArchived && (
                        <span
                          className={cn(
                            'w-fit rounded-full border px-2.5 py-0.5 text-[10px] font-semibold',
                            isSpotify
                              ? 'border-white/[0.08] bg-[#181818] text-[#7A7A7A]'
                              : 'border-black/[0.08] bg-black/[0.04] text-[#86868B]'
                          )}
                        >
                          ARCHIVED
                        </span>
                      )}
                    </div>

                    {/* Middle: Message Context */}
                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={cn(
                            'font-bold text-sm flex items-center gap-1.5',
                            isSpotify ? 'text-white' : 'text-[#1D1D1F]'
                          )}
                        >
                          <User
                            className={cn(
                              'h-3.5 w-3.5',
                              isSpotify ? 'text-[#B3B3B3]' : 'text-[#86868B]'
                            )}
                          />
                          {match.senderName || match.senderJid?.split('@')[0] || 'Unknown Sender'}
                        </span>
                        {match.chat.name && (
                          <span
                            className={cn(
                              'rounded-full px-3 py-0.5 text-xs font-medium flex items-center gap-1.5',
                              isSpotify
                                ? 'bg-[#181818] text-white border border-white/[0.06]'
                                : 'bg-black/[0.04] text-[#1D1D1F]'
                            )}
                          >
                            <MessageCircle
                              className={cn(
                                'h-3.5 w-3.5',
                                isSpotify ? 'text-[#1ED760]' : 'text-[#0071E3]'
                              )}
                            />
                            {match.chat.name}
                          </span>
                        )}
                      </div>
                      <div
                        className={cn(
                          'rounded-2xl border p-4 font-mono text-xs leading-relaxed',
                          isSpotify
                            ? 'bg-[#181818] border-white/[0.08] text-white'
                            : 'bg-black/[0.02] border-black/[0.05] text-[#1D1D1F]'
                        )}
                      >
                        {match.messageBody}
                      </div>
                    </div>

                    {/* Right: Actions */}
                    <div className="flex items-center gap-1.5 self-end sm:self-start shrink-0">
                      <Button
                        variant="ghost"
                        size="icon"
                        className={cn(
                          'h-8 w-8 rounded-full transition-colors',
                          isSpotify
                            ? 'text-[#B3B3B3] hover:bg-white/[0.08] hover:text-white'
                            : 'text-[#86868B] hover:bg-black/[0.04] hover:text-[#1D1D1F]'
                        )}
                        onClick={() => handleToggleArchive(match.id, match.isArchived)}
                        title={match.isArchived ? 'Unarchive match' : 'Archive match'}
                      >
                        {match.isArchived ? (
                          <ArchiveRestore className="h-4 w-4" />
                        ) : (
                          <Archive className="h-4 w-4" />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className={cn(
                          'h-8 w-8 rounded-full transition-colors',
                          isSpotify
                            ? 'text-[#B3B3B3] hover:bg-red-900/40 hover:text-red-400'
                            : 'text-[#86868B] hover:bg-red-50 hover:text-red-600'
                        )}
                        onClick={() => handleDelete(match.id)}
                        title="Delete match"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </div>
      </div>

      {/* Pagination Footer */}
      {total > 10 && (
        <div className="flex items-center justify-between border-t pt-4">
          <p
            className={cn(
              'text-xs',
              isSpotify ? 'text-[#B3B3B3]' : 'text-[#86868B]'
            )}
          >
            Page <span className="font-bold">{page}</span> of{' '}
            <span className="font-bold">{Math.ceil(total / 10)}</span>
          </p>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
              className="rounded-full text-xs font-semibold px-4"
            >
              Previous
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={page * 10 >= total}
              onClick={() => setPage(page + 1)}
              className="rounded-full text-xs font-semibold px-4"
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
