import { useState } from 'react';
import { useKeywords } from '@/hooks/useKeywords';
import type { KeywordResponse } from '@/api/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Key, Plus, Trash2, Edit2 } from 'lucide-react';
import toast from 'react-hot-toast';

export function KeywordsPage() {
  const { keywords, isLoading, addKeyword, editKeyword, removeKeyword } = useKeywords();
  const [isOpen, setIsOpen] = useState(false);
  const [newText, setNewText] = useState('');
  const [isCaseSensitive, setIsCaseSensitive] = useState(false);
  const [isWholeWord, setIsWholeWord] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Edit State
  const [editingKeyword, setEditingKeyword] = useState<KeywordResponse | null>(null);
  const [editText, setEditText] = useState('');
  const [editCaseSensitive, setEditCaseSensitive] = useState(false);
  const [editWholeWord, setEditWholeWord] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const handleAdd = async () => {
    if (!newText.trim()) return;
    setIsSubmitting(true);
    try {
      await addKeyword({
        text: newText.trim(),
        isCaseSensitive,
        isWholeWord,
      });
      toast.success('Keyword added');
      setIsOpen(false);
      setNewText('');
      setIsCaseSensitive(false);
      setIsWholeWord(false);
    } catch {
      toast.error('Failed to add keyword');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenEdit = (k: KeywordResponse) => {
    setEditingKeyword(k);
    setEditText(k.text);
    setEditCaseSensitive(k.isCaseSensitive);
    setEditWholeWord(k.isWholeWord);
  };

  const handleSaveEdit = async () => {
    if (!editingKeyword || !editText.trim()) return;
    setIsUpdating(true);
    try {
      await editKeyword(editingKeyword.id, {
        text: editText.trim(),
        isCaseSensitive: editCaseSensitive,
        isWholeWord: editWholeWord,
      });
      toast.success('Keyword updated');
      setEditingKeyword(null);
    } catch {
      toast.error('Failed to update keyword');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await removeKeyword(id);
      toast.success('Keyword removed');
    } catch {
      toast.error('Failed to remove keyword');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Keywords</h2>
          <p className="text-sm text-muted-foreground">
            Manage the global dictionary of keywords to monitor.
          </p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2 gap-2">
            <Plus className="h-4 w-4" />
            Add Keyword
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Add Keyword</DialogTitle>
              <DialogDescription>
                Define a new phrase to watch out for.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="keyword-text">Phrase</Label>
                <Input
                  id="keyword-text"
                  placeholder="e.g. urgent, error, server down"
                  value={newText}
                  onChange={(e) => setNewText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleAdd();
                  }}
                />
              </div>
              <div className="flex items-center justify-between rounded-lg border border-border/50 p-3 shadow-sm">
                <div className="space-y-0.5">
                  <Label className="text-sm font-medium">Case Sensitive</Label>
                  <p className="text-xs text-muted-foreground">
                    Match exact uppercase/lowercase
                  </p>
                </div>
                <Switch
                  checked={isCaseSensitive}
                  onCheckedChange={setIsCaseSensitive}
                />
              </div>
              <div className="flex items-center justify-between rounded-lg border border-border/50 p-3 shadow-sm">
                <div className="space-y-0.5">
                  <Label className="text-sm font-medium">Whole Word</Label>
                  <p className="text-xs text-muted-foreground">
                    Match only standalone words
                  </p>
                </div>
                <Switch
                  checked={isWholeWord}
                  onCheckedChange={setIsWholeWord}
                />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleAdd} disabled={isSubmitting || !newText.trim()}>
                Save Keyword
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Key className="h-4 w-4 text-muted-foreground" />
            {keywords.length} active keywords
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full rounded-lg" />
              ))}
            </div>
          ) : keywords.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted-foreground">
              No keywords defined. Add one to get started.
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {keywords.map((keyword) => (
                <div
                  key={keyword.id}
                  className="group flex flex-col justify-between rounded-lg border border-border/50 bg-card p-4 transition-all hover:border-emerald-500/30"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-medium break-all">{keyword.text}</p>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-foreground"
                        onClick={() => handleOpenEdit(keyword)}
                        title="Edit keyword"
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-destructive"
                        onClick={() => handleDelete(keyword.id)}
                        title="Delete keyword"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {keyword.isCaseSensitive && (
                      <Badge variant="outline" className="text-[10px]">
                        Aa
                      </Badge>
                    )}
                    {keyword.isWholeWord && (
                      <Badge variant="outline" className="text-[10px]">
                        \b
                      </Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Keyword Dialog */}
      <Dialog
        open={!!editingKeyword}
        onOpenChange={(open) => {
          if (!open) setEditingKeyword(null);
        }}
      >
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit Keyword</DialogTitle>
            <DialogDescription>
              Update keyword phrase or matching rules.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-keyword-text">Phrase</Label>
              <Input
                id="edit-keyword-text"
                placeholder="e.g. urgent, error, server down"
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSaveEdit();
                }}
              />
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border/50 p-3 shadow-sm">
              <div className="space-y-0.5">
                <Label className="text-sm font-medium">Case Sensitive</Label>
                <p className="text-xs text-muted-foreground">
                  Match exact uppercase/lowercase
                </p>
              </div>
              <Switch
                checked={editCaseSensitive}
                onCheckedChange={setEditCaseSensitive}
              />
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border/50 p-3 shadow-sm">
              <div className="space-y-0.5">
                <Label className="text-sm font-medium">Whole Word</Label>
                <p className="text-xs text-muted-foreground">
                  Match only standalone words
                </p>
              </div>
              <Switch
                checked={editWholeWord}
                onCheckedChange={setEditWholeWord}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setEditingKeyword(null)}
              disabled={isUpdating}
            >
              Cancel
            </Button>
            <Button onClick={handleSaveEdit} disabled={isUpdating || !editText.trim()}>
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
