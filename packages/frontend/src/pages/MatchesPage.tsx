import { useState } from 'react';
import { useMatches } from '@/hooks/useMatches';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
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
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Match History</h2>
          <p className="text-sm text-muted-foreground">
            Real-time feed of all intercepted keyword matches and alerts.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant={filterArchived === false ? 'default' : 'outline'}
            size="sm"
            onClick={() => {
              setFilterArchived(false);
              setPage(1);
            }}
          >
            Active
          </Button>
          <Button
            variant={filterArchived === true ? 'default' : 'outline'}
            size="sm"
            onClick={() => {
              setFilterArchived(true);
              setPage(1);
            }}
          >
            Archived
          </Button>
          <Button
            variant={filterArchived === undefined ? 'default' : 'outline'}
            size="sm"
            onClick={() => {
              setFilterArchived(undefined);
              setPage(1);
            }}
          >
            <Filter className="mr-1.5 h-3.5 w-3.5" />
            All
          </Button>
        </div>
      </div>

      <Card className="border-border/50">
        <CardHeader className="pb-3 border-b border-border/50">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="flex items-center gap-2 text-base">
              <Bell className="h-4 w-4 text-muted-foreground" />
              {pagination.total} {filterArchived === true ? 'Archived' : ''} Matches
            </CardTitle>
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search messages, keywords, or senders…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <ScrollArea className="h-[calc(100vh-330px)]">
            {isLoading ? (
              <div className="p-4 space-y-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-28 w-full rounded-lg" />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-12 text-center text-muted-foreground">
                <Bell className="mb-4 h-12 w-12 opacity-20" />
                <p className="text-lg font-medium">No matches found</p>
                <p className="text-sm">
                  Waiting for keywords to be triggered on WhatsApp…
                </p>
              </div>
            ) : (
              <div className="divide-y divide-border/50">
                {filtered.map((match) => (
                  <div
                    key={match.id}
                    className="flex flex-col gap-3 p-5 transition-colors hover:bg-accent/30 sm:flex-row sm:items-start"
                  >
                    {/* Left: Metadata */}
                    <div className="flex w-full flex-col gap-2 sm:w-48 shrink-0">
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Calendar className="h-3.5 w-3.5" />
                        {new Date(match.timestamp).toLocaleString()}
                      </div>
                      <Badge
                        variant="secondary"
                        className="w-fit bg-emerald-500/10 text-emerald-500"
                      >
                        {match.keyword.text}
                      </Badge>
                      {match.isArchived && (
                        <Badge variant="outline" className="w-fit text-[10px] text-muted-foreground">
                          Archived
                        </Badge>
                      )}
                    </div>

                    {/* Right: Message Context */}
                    <div className="flex-1 min-w-0">
                      <div className="mb-1 flex items-center gap-3 text-sm">
                        <span className="font-semibold text-foreground flex items-center gap-1.5">
                          <User className="h-3.5 w-3.5 text-muted-foreground" />
                          {match.senderName || match.senderJid?.split('@')[0] || 'Unknown'}
                        </span>
                        {match.chat.name && (
                          <span className="flex items-center gap-1.5 text-muted-foreground truncate">
                            <MessageCircle className="h-3.5 w-3.5" />
                            {match.chat.name}
                          </span>
                        )}
                      </div>
                      <div className="rounded-lg bg-muted/50 p-3 font-mono text-sm leading-relaxed text-foreground border border-border/50">
                        {match.messageBody}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1 self-end sm:self-start">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-foreground"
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
                        className="h-8 w-8 text-muted-foreground hover:text-destructive"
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
            <div className="flex items-center justify-between border-t border-border/50 px-5 py-3 text-sm text-muted-foreground">
              <div>
                Page {pagination.page} of {pagination.totalPages}
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={pagination.page <= 1}
                >
                  <ChevronLeft className="h-4 w-4 mr-1" />
                  Prev
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setPage((p) => Math.min(pagination.totalPages, p + 1))
                  }
                  disabled={pagination.page >= pagination.totalPages}
                >
                  Next
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
