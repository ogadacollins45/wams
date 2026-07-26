import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { QRCodeDisplay } from '@/components/connection/QRCodeDisplay';
import { useWhatsAppStatus } from '@/hooks/useWhatsAppStatus';
import { useChats } from '@/hooks/useChats';
import { useKeywords } from '@/hooks/useKeywords';
import { useMatches } from '@/hooks/useMatches';
import { Badge } from '@/components/ui/badge';
import { MessageSquare, Key, Bell, Clock } from 'lucide-react';

export function DashboardPage() {
  const { status, qrDataUrl, isLoading: statusLoading, refetch } = useWhatsAppStatus();
  const { chats } = useChats();
  const { keywords } = useKeywords();
  const { matches } = useMatches();

  const monitoredCount = chats.filter((c) => c.isMonitored).length;
  const recentMatches = matches.slice(0, 5);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Dashboard</h2>
        <p className="text-sm text-muted-foreground">
          Overview of your WhatsApp monitoring setup.
        </p>
      </div>

      {/* Connection + Stats Row */}
      <div className="grid gap-4 md:grid-cols-2">
        <QRCodeDisplay
          status={status}
          qrDataUrl={qrDataUrl}
          isLoading={statusLoading}
          onStatusChange={refetch}
        />

        <div className="grid gap-4">
          <Card className="border-border/50">
            <CardContent className="flex items-center gap-4 py-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10">
                <MessageSquare className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{monitoredCount}</p>
                <p className="text-xs text-muted-foreground">
                  Chats Monitored
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50">
            <CardContent className="flex items-center gap-4 py-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/10">
                <Key className="h-5 w-5 text-amber-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{keywords.length}</p>
                <p className="text-xs text-muted-foreground">
                  Active Keywords
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50">
            <CardContent className="flex items-center gap-4 py-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10">
                <Bell className="h-5 w-5 text-emerald-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{matches.length}</p>
                <p className="text-xs text-muted-foreground">Total Matches</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Recent Matches */}
      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Clock className="h-4 w-4 text-muted-foreground" />
            Recent Matches
          </CardTitle>
        </CardHeader>
        <CardContent>
          {recentMatches.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No matches yet. Set up chats, keywords, and rules to get started.
            </p>
          ) : (
            <div className="space-y-3">
              {recentMatches.map((match) => (
                <div
                  key={match.id}
                  className="flex items-start gap-3 rounded-lg border border-border/50 p-3"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-medium truncate">
                        {match.senderName || 'Unknown'}
                      </span>
                      {match.chat.name && (
                        <span className="text-xs text-muted-foreground truncate">
                          in {match.chat.name}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2 font-mono text-xs">
                      {match.messageBody}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <Badge
                      variant="secondary"
                      className="bg-emerald-500/10 text-emerald-500 text-xs"
                    >
                      {match.keyword.text}
                    </Badge>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">
                      {new Date(match.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
