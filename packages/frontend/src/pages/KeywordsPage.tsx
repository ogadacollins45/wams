import { useState } from 'react';
import { useKeywords } from '@/hooks/useKeywords';
import type { KeywordResponse } from '@/api/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
} from '@/components/ui/dialog';
import { Key, Plus, Trash2, Edit2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/lib/utils';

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

  const { theme } = useTheme();
  const isSpotify = theme === 'spotify';

  const handleOpenEdit = (keyword: KeywordResponse) => {
    setEditingKeyword(keyword);
    setEditText(keyword.text);
    setEditCaseSensitive(keyword.isCaseSensitive);
    setEditWholeWord(keyword.isWholeWord);
  };

  const handleAdd = async () => {
    if (!newText.trim()) return;
    setIsSubmitting(true);
    try {
      await addKeyword({
        text: newText.trim(),
        isCaseSensitive,
        isWholeWord,
      });
      setNewText('');
      setIsCaseSensitive(false);
      setIsWholeWord(false);
      setIsOpen(false);
      toast.success('Keyword rule added');
    } catch {
      toast.error('Failed to add keyword rule');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdate = async () => {
    if (!editingKeyword || !editText.trim()) return;
    setIsUpdating(true);
    try {
      await editKeyword(editingKeyword.id, {
        text: editText.trim(),
        isCaseSensitive: editCaseSensitive,
        isWholeWord: editWholeWord,
      });
      setEditingKeyword(null);
      toast.success('Keyword rule updated');
    } catch {
      toast.error('Failed to update keyword rule');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await removeKeyword(id);
      toast.success('Keyword rule removed');
    } catch {
      toast.error('Failed to delete keyword rule');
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
              MONITORING RULES
            </span>
          </div>
          <h2
            className={cn(
              'text-3xl font-extrabold tracking-tight font-heading',
              isSpotify ? 'text-white' : 'text-[#1D1D1F]'
            )}
          >
            Alert Keywords
          </h2>
          <p
            className={cn(
              'text-sm',
              isSpotify ? 'text-[#B3B3B3]' : 'text-[#86868B]'
            )}
          >
            Manage the words and phrases that trigger instant mobile phone alerts when detected in your WhatsApp chats.
          </p>
        </div>

        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <Button
            size="sm"
            onClick={() => setIsOpen(true)}
            className={cn(
              'rounded-full font-semibold px-6 shadow-md transition-all',
              isSpotify
                ? 'bg-[#1ED760] hover:bg-[#1DB954] text-black font-bold'
                : 'bg-[#0071E3] hover:bg-[#0A84FF] text-white'
            )}
          >
            <Plus className="mr-1.5 h-4 w-4" />
            NEW KEYWORD
          </Button>
          <DialogContent
            className={cn(
              'sm:max-w-[440px] rounded-3xl border p-6 shadow-xl',
              isSpotify
                ? 'bg-[#181818] border-white/[0.12] text-white'
                : 'bg-white border-black/[0.1]'
            )}
          >
            <DialogHeader>
              <DialogTitle className="text-xl font-bold font-heading">
                Create Keyword Rule
              </DialogTitle>
              <DialogDescription
                className={cn(
                  'text-xs',
                  isSpotify ? 'text-[#B3B3B3]' : 'text-[#86868B]'
                )}
              >
                Define a new phrase and set its case & word boundary matching rules.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="keyword-text" className="text-xs font-bold">
                  Phrase
                </Label>
                <Input
                  id="keyword-text"
                  placeholder="e.g. urgent, error, server down"
                  value={newText}
                  onChange={(e) => setNewText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleAdd();
                  }}
                  className={cn(
                    'rounded-xl text-sm h-10',
                    isSpotify
                      ? 'bg-[#242424] border-white/[0.12] text-white placeholder:text-[#7A7A7A]'
                      : 'bg-white border-black/[0.1]'
                  )}
                />
              </div>
              <div
                className={cn(
                  'flex items-center justify-between rounded-xl border p-3',
                  isSpotify
                    ? 'border-white/[0.08] bg-[#242424]/60'
                    : 'border-black/[0.06] bg-black/[0.02]'
                )}
              >
                <div>
                  <Label htmlFor="case-sensitive" className="text-xs font-bold">
                    Case Sensitive
                  </Label>
                  <p
                    className={cn(
                      'text-[11px]',
                      isSpotify ? 'text-[#B3B3B3]' : 'text-[#86868B]'
                    )}
                  >
                    Match exact uppercase and lowercase letters
                  </p>
                </div>
                <Switch
                  id="case-sensitive"
                  checked={isCaseSensitive}
                  onCheckedChange={setIsCaseSensitive}
                />
              </div>
              <div
                className={cn(
                  'flex items-center justify-between rounded-xl border p-3',
                  isSpotify
                    ? 'border-white/[0.08] bg-[#242424]/60'
                    : 'border-black/[0.06] bg-black/[0.02]'
                )}
              >
                <div>
                  <Label htmlFor="whole-word" className="text-xs font-bold">
                    Whole Word Only
                  </Label>
                  <p
                    className={cn(
                      'text-[11px]',
                      isSpotify ? 'text-[#B3B3B3]' : 'text-[#86868B]'
                    )}
                  >
                    Prevent partial matches inside longer words
                  </p>
                </div>
                <Switch
                  id="whole-word"
                  checked={isWholeWord}
                  onCheckedChange={setIsWholeWord}
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                onClick={handleAdd}
                disabled={isSubmitting || !newText.trim()}
                className={cn(
                  'w-full rounded-full font-semibold shadow-xs',
                  isSpotify
                    ? 'bg-[#1ED760] hover:bg-[#1DB954] text-black font-bold'
                    : 'bg-[#0071E3] hover:bg-[#0A84FF] text-white'
                )}
              >
                Add Keyword
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div
        className={cn(
          'rounded-3xl border p-6 transition-colors',
          isSpotify
            ? 'bg-[#181818] border-white/[0.08]'
            : 'apple-card border-black/[0.06]'
        )}
      >
        <div
          className={cn(
            'flex items-center justify-between border-b pb-4 mb-6',
            isSpotify ? 'border-white/[0.08]' : 'border-black/[0.05]'
          )}
        >
          <div className="flex items-center gap-3">
            <div
              className={cn(
                'flex h-9 w-9 items-center justify-center rounded-2xl border',
                isSpotify
                  ? 'bg-[#242424] border-white/[0.08] text-[#1ED760]'
                  : 'bg-indigo-50 border-indigo-100 text-[#5E5CE6]'
              )}
            >
              <Key className="h-4 w-4" />
            </div>
            <div>
              <h3
                className={cn(
                  'text-lg font-bold font-heading',
                  isSpotify ? 'text-white' : 'text-[#1D1D1F]'
                )}
              >
                Active Keywords
              </h3>
              <p
                className={cn(
                  'text-xs',
                  isSpotify ? 'text-[#B3B3B3]' : 'text-[#86868B]'
                )}
              >
                {keywords.length} KEYWORD{keywords.length === 1 ? '' : 'S'} ACTIVE
              </p>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton
                key={i}
                className={cn(
                  'h-28 w-full rounded-2xl',
                  isSpotify ? 'bg-[#242424]' : 'bg-black/[0.04]'
                )}
              />
            ))}
          </div>
        ) : keywords.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Key
              className={cn(
                'h-10 w-10 mb-3',
                isSpotify ? 'text-[#7A7A7A]' : 'text-[#86868B]'
              )}
            />
            <p
              className={cn(
                'text-sm font-semibold',
                isSpotify ? 'text-white' : 'text-[#1D1D1F]'
              )}
            >
              No alert keywords defined yet
            </p>
            <p
              className={cn(
                'text-xs mt-1',
                isSpotify ? 'text-[#B3B3B3]' : 'text-[#86868B]'
              )}
            >
              Click "NEW KEYWORD" above to add your first keyword phrase.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {keywords.map((keyword) => (
              <div
                key={keyword.id}
                className={cn(
                  'group relative flex flex-col justify-between rounded-2xl border p-5 transition-all duration-300 hover:shadow-md hover:-translate-y-0.5',
                  isSpotify
                    ? 'bg-[#242424]/60 border-white/[0.08] text-white hover:bg-[#242424] hover:border-[#1ED760]/40'
                    : 'bg-white border-black/[0.06] hover:border-blue-200'
                )}
              >
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="min-w-0">
                    <span
                      className={cn(
                        'text-[10px] font-bold uppercase tracking-wider',
                        isSpotify ? 'text-[#B3B3B3]' : 'text-[#86868B]'
                      )}
                    >
                      Keyword Phrase
                    </span>
                    <p
                      className={cn(
                        'text-xl font-bold break-all tracking-tight mt-0.5 font-heading',
                        isSpotify ? 'text-white' : 'text-[#1D1D1F]'
                      )}
                    >
                      "{keyword.text}"
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button
                      variant="ghost"
                      size="icon"
                      className={cn(
                        'h-8 w-8 rounded-full transition-colors',
                        isSpotify
                          ? 'text-[#B3B3B3] hover:bg-white/[0.08] hover:text-white'
                          : 'text-[#86868B] hover:bg-black/[0.04] hover:text-[#1D1D1F]'
                      )}
                      onClick={() => handleOpenEdit(keyword)}
                      title="Edit token"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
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
                      onClick={() => handleDelete(keyword.id)}
                      title="Delete token"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
                <div
                  className={cn(
                    'flex items-center justify-between border-t pt-3 mt-auto',
                    isSpotify ? 'border-white/[0.08]' : 'border-black/[0.05]'
                  )}
                >
                  <div className="flex flex-wrap gap-1.5">
                    {keyword.isCaseSensitive ? (
                      <span
                        className={cn(
                          'rounded-full px-2.5 py-0.5 text-[11px] font-bold border',
                          isSpotify
                            ? 'bg-[#1ED760]/15 border-[#1ED760]/30 text-[#1ED760]'
                            : 'bg-blue-50 border-blue-200 text-[#0071E3]'
                        )}
                      >
                        Aa CASE SENSITIVE
                      </span>
                    ) : (
                      <span
                        className={cn(
                          'rounded-full px-2.5 py-0.5 text-[11px] border',
                          isSpotify
                            ? 'bg-[#181818] border-white/[0.06] text-[#B3B3B3]'
                            : 'bg-black/[0.04] border-black/[0.06] text-[#86868B]'
                        )}
                      >
                        Aa IGNORE CASE
                      </span>
                    )}
                    {keyword.isWholeWord ? (
                      <span
                        className={cn(
                          'rounded-full px-2.5 py-0.5 text-[11px] font-bold border',
                          isSpotify
                            ? 'bg-emerald-950/60 border-emerald-500/30 text-emerald-400'
                            : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                        )}
                      >
                        \b WHOLE WORD
                      </span>
                    ) : (
                      <span
                        className={cn(
                          'rounded-full px-2.5 py-0.5 text-[11px] border',
                          isSpotify
                            ? 'bg-[#181818] border-white/[0.06] text-[#B3B3B3]'
                            : 'bg-black/[0.04] border-black/[0.06] text-[#86868B]'
                        )}
                      >
                        * SUBSTRING
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit Keyword Dialog */}
      <Dialog
        open={!!editingKeyword}
        onOpenChange={(open) => {
          if (!open) setEditingKeyword(null);
        }}
      >
        <DialogContent
          className={cn(
            'sm:max-w-[440px] rounded-3xl border p-6 shadow-xl',
            isSpotify
              ? 'bg-[#181818] border-white/[0.12] text-white'
              : 'bg-white border-black/[0.1]'
          )}
        >
          <DialogHeader>
            <DialogTitle className="text-xl font-bold font-heading">
              Edit Keyword
            </DialogTitle>
            <DialogDescription
              className={cn(
                'text-xs',
                isSpotify ? 'text-[#B3B3B3]' : 'text-[#86868B]'
              )}
            >
              Update keyword phrase or matching rules.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-keyword-text" className="text-xs font-bold">
                Phrase
              </Label>
              <Input
                id="edit-keyword-text"
                placeholder="e.g. urgent, error, server down"
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleUpdate();
                }}
                className={cn(
                  'rounded-xl text-sm h-10',
                  isSpotify
                    ? 'bg-[#242424] border-white/[0.12] text-white placeholder:text-[#7A7A7A]'
                    : 'bg-white border-black/[0.1]'
                )}
              />
            </div>
            <div
              className={cn(
                'flex items-center justify-between rounded-xl border p-3',
                isSpotify
                  ? 'border-white/[0.08] bg-[#242424]/60'
                  : 'border-black/[0.06] bg-black/[0.02]'
              )}
            >
              <div>
                <Label htmlFor="edit-case-sensitive" className="text-xs font-bold">
                  Case Sensitive
                </Label>
                <p
                  className={cn(
                    'text-[11px]',
                    isSpotify ? 'text-[#B3B3B3]' : 'text-[#86868B]'
                  )}
                >
                  Match exact uppercase and lowercase letters
                </p>
              </div>
              <Switch
                id="edit-case-sensitive"
                checked={editCaseSensitive}
                onCheckedChange={setEditCaseSensitive}
              />
            </div>
            <div
              className={cn(
                'flex items-center justify-between rounded-xl border p-3',
                isSpotify
                  ? 'border-white/[0.08] bg-[#242424]/60'
                  : 'border-black/[0.06] bg-black/[0.02]'
              )}
            >
              <div>
                <Label htmlFor="edit-whole-word" className="text-xs font-bold">
                  Whole Word Only
                </Label>
                <p
                  className={cn(
                    'text-[11px]',
                    isSpotify ? 'text-[#B3B3B3]' : 'text-[#86868B]'
                  )}
                >
                  Prevent partial matches inside longer words
                </p>
              </div>
              <Switch
                id="edit-whole-word"
                checked={editWholeWord}
                onCheckedChange={setEditWholeWord}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              onClick={handleUpdate}
              disabled={isUpdating || !editText.trim()}
              className={cn(
                'w-full rounded-full font-semibold shadow-xs',
                isSpotify
                  ? 'bg-[#1ED760] hover:bg-[#1DB954] text-black font-bold'
                  : 'bg-[#0071E3] hover:bg-[#0A84FF] text-white'
              )}
            >
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
