import { useState } from 'react';
import { useMatches } from '@/hooks/useMatches';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Bell,
  Search,
  Calendar,
  MessageCircle,
  User,
  Trash2,
  Archive,
  ArchiveRestore,
  ChevronLeft,
  ChevronRight,
  Filter,
} from 'lucide-react';
import toast from 'react-hot-toast';

export function MatchesPage() {
  const [search, setSearch] = useState('');
  const [filterArchived, setFilterArchived] = useState<boolean | undefined>(false);
  const [page, setPage] = useState(1);
  const limit = 50;

  const {
    matches,
    pagination,
    isLoading,
    archiveMatch,
    removeMatch,
  } = useMatches({
    isArchived: filterArchived,
    page,
    limit,
  });

  const handleToggleArchive = async (id: string, current: boolean) => {
    try {
      await archiveMatch(id, !current);
      toast.success(current ? 'Match unarchived' : 'Match archived');
    } catch {
      toast.error('Failed to update match');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await removeMatch(id);
      toast.success('Match deleted');
    } catch {
      toast.error('Failed to delete match');
    }
  };

  const filtered = matches.filter((m) => {
    if (!search) return true;
    const s = search.toLowerCase();
    return (
      m.messageBody.toLowerCase().includes(s) ||
      m.keyword.text.toLowerCase().includes(s) ||
      (m.senderName || '').toLowerCase().includes(s) ||
      (m.chat.name || '').toLowerCase().includes(s)
    );
  });

  return (
    <div className="space-y-8">
      {/* Header Banner - Apple Light Theme */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="rounded-full bg-amber-50 px-3 py-0.5 text-[10px] font-bold text-[#FF9500] border border-amber-200">
              ALERTS
            </span>
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-[#1D1D1F] font-heading">
            Keyword Alerts
          </h2>
          <p className="text-sm text-[#86868B]">
            History of all WhatsApp messages that matched your alert keywords.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            onClick={() => {
              setFilterArchived(false);
              setPage(1);
            }}
            className={`rounded-full text-xs font-semibold px-5 py-2 transition-all ${
              filterArchived === false
                ? 'bg-[#0071E3] text-white hover:bg-[#0A84FF] shadow-[0_4px_14px_rgba(0,113,227,0.32)]'
                : 'border border-black/[0.08] bg-white/70 text-[#1D1D1F] hover:bg-white shadow-2xs'
            }`}
          >
            ACTIVE ALERTS
          </Button>
          <Button
            size="sm"
            onClick={() => {
              setFilterArchived(true);
              setPage(1);
            }}
            className={`rounded-full text-xs font-semibold px-5 py-2 transition-all ${
              filterArchived === true
                ? 'bg-[#0071E3] text-white hover:bg-[#0A84FF] shadow-[0_4px_14px_rgba(0,113,227,0.32)]'
                : 'border border-black/[0.08] bg-white/70 text-[#1D1D1F] hover:bg-white shadow-2xs'
            }`}
          >
            ARCHIVED
          </Button>
          <Button
            size="sm"
            onClick={() => {
              setFilterArchived(undefined);
              setPage(1);
            }}
            className={`rounded-full text-xs font-semibold px-5 py-2 transition-all ${
              filterArchived === undefined
                ? 'bg-[#0071E3] text-white hover:bg-[#0A84FF] shadow-[0_4px_14px_rgba(0,113,227,0.32)]'
                : 'border border-black/[0.08] bg-white/70 text-[#1D1D1F] hover:bg-white shadow-2xs'
            }`}
          >
            <Filter className="mr-1.5 h-3.5 w-3.5" />
            ALL ALERTS
          </Button>
        </div>
      </div>

      <div className="apple-card rounded-3xl border-black/[0.06] overflow-hidden shadow-sm">
        <div className="border-b border-black/[0.05] bg-white/80 p-5">
          <div className="relative max-w-md">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#86868B]" />
            <Input
              placeholder="Search messages, keywords, or senders..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-11 rounded-full bg-white border-black/[0.08] text-sm focus-visible:ring-[#0071E3] text-[#1D1D1F] shadow-2xs h-10"
            />
          </div>
        </div>

        <div className="p-5">
          <ScrollArea className="h-[600px] pr-3">
            {isLoading ? (
              <div className="space-y-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-28 w-full rounded-2xl bg-black/[0.04]" />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <Bell className="mb-4 h-12 w-12 text-[#86868B]" />
                <p className="text-base font-bold text-[#1D1D1F] font-heading">No matched alerts found</p>
                <p className="text-xs text-[#86868B] mt-1 max-w-sm">
                  Waiting for messages to match your keywords in your monitored WhatsApp chats...
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filtered.map((match) => (
                  <div
                    key={match.id}
                    className="group flex flex-col gap-4 rounded-2xl border border-black/[0.06] bg-white p-5 transition-all duration-300 hover:border-blue-200 hover:shadow-md hover:-translate-y-0.5 sm:flex-row sm:items-start justify-between"
                  >
                    {/* Left: Telemetry Token & Time */}
                    <div className="flex w-full flex-col gap-2.5 sm:w-56 shrink-0">
                      <div className="flex items-center gap-1.5 font-mono text-xs text-[#86868B]">
                        <Calendar className="h-3.5 w-3.5 text-[#0071E3]" />
                        {new Date(match.timestamp).toLocaleString()}
                      </div>
                      <span className="w-fit rounded-full border border-amber-200 bg-amber-50 px-3 py-1 font-bold text-xs text-[#FF9500] shadow-2xs">
                        KEYWORD: {match.keyword.text}
                      </span>
                      {match.isArchived && (
                        <span className="w-fit rounded-full border border-black/[0.08] bg-black/[0.04] px-2.5 py-0.5 text-[10px] font-semibold text-[#86868B]">
                          ARCHIVED
                        </span>
                      )}
                    </div>

                    {/* Middle: Message Context */}
                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-[#1D1D1F] text-sm flex items-center gap-1.5">
                          <User className="h-3.5 w-3.5 text-[#86868B]" />
                          {match.senderName || match.senderJid?.split('@')[0] || 'Unknown Sender'}
                        </span>
                        {match.chat.name && (
                          <span className="rounded-full bg-black/[0.04] px-3 py-0.5 text-xs font-medium text-[#1D1D1F] flex items-center gap-1.5">
                            <MessageCircle className="h-3.5 w-3.5 text-[#0071E3]" />
                            {match.chat.name}
                          </span>
                        )}
                      </div>
                      <div className="rounded-2xl border border-black/[0.05] bg-black/[0.02] p-4 font-mono text-xs leading-relaxed text-[#1D1D1F]">
                        {match.messageBody}
                      </div>
                    </div>

                    {/* Right: Actions */}
                    <div className="flex items-center gap-1.5 self-end sm:self-start shrink-0">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 rounded-full text-[#86868B] hover:bg-black/[0.04] hover:text-[#1D1D1F]"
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
                        className="h-8 w-8 rounded-full text-[#86868B] hover:bg-red-50 hover:text-red-600"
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

          {/* Pagination Footer */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-black/[0.05] px-5 py-4 text-xs font-semibold text-[#86868B] mt-2">
              <div>
                PAGE {pagination.page} OF {pagination.totalPages}
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={pagination.page <= 1}
                  className="rounded-full font-semibold border-black/[0.08] bg-white hover:bg-black/[0.04] text-[#1D1D1F]"
                >
                  <ChevronLeft className="h-4 w-4 mr-1" />
                  PREV
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setPage((p) => Math.min(pagination.totalPages, p + 1))
                  }
                  disabled={pagination.page >= pagination.totalPages}
                  className="rounded-full font-semibold border-black/[0.08] bg-white hover:bg-black/[0.04] text-[#1D1D1F]"
                >
                  NEXT
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
