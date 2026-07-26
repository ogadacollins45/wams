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
    <div className="space-y-8">
      {/* Header Banner - Apple Light Theme */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="rounded-full bg-blue-50 px-3 py-0.5 text-[10px] font-bold text-[#0071E3] border border-blue-200">
              KEYWORDS
            </span>
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-[#1D1D1F] font-heading">
            Alert Keywords
          </h2>
          <p className="text-sm text-[#86868B]">
            Add words or phrases to watch for in your monitored WhatsApp chats.
          </p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger className="inline-flex items-center justify-center whitespace-nowrap rounded-full text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] bg-[#0071E3] text-white hover:bg-[#0A84FF] h-10 px-6 py-2.5 gap-2 shadow-[0_4px_14px_rgba(0,113,227,0.32)] hover:-translate-y-0.5">
            <Plus className="h-4 w-4" />
            NEW KEYWORD
          </DialogTrigger>
          <DialogContent className="sm:max-w-[440px] rounded-3xl bg-white border border-black/[0.1] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.35)] p-6">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold text-[#1D1D1F] font-heading">Add Keyword</DialogTitle>
              <DialogDescription className="text-xs text-[#86868B]">
                Define a new phrase to watch out for.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="keyword-text" className="text-xs font-bold text-[#1D1D1F]">Phrase</Label>
                <Input
                  id="keyword-text"
                  placeholder="e.g. urgent, error, server down"
                  value={newText}
                  onChange={(e) => setNewText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleAdd();
                  }}
                  className="rounded-xl border-black/[0.1] bg-white"
                />
              </div>
              <div className="flex items-center justify-between rounded-xl border border-black/[0.06] bg-black/[0.02] p-3">
                <div>
                  <Label htmlFor="case-sensitive" className="text-xs font-bold text-[#1D1D1F]">Case Sensitive</Label>
                  <p className="text-[11px] text-[#86868B]">Match exact uppercase and lowercase letters</p>
                </div>
                <Switch
                  id="case-sensitive"
                  checked={isCaseSensitive}
                  onCheckedChange={setIsCaseSensitive}
                />
              </div>
              <div className="flex items-center justify-between rounded-xl border border-black/[0.06] bg-black/[0.02] p-3">
                <div>
                  <Label htmlFor="whole-word" className="text-xs font-bold text-[#1D1D1F]">Whole Word Only</Label>
                  <p className="text-[11px] text-[#86868B]">Prevent partial matches inside longer words</p>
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
                className="w-full rounded-full bg-[#0071E3] hover:bg-[#0A84FF] text-white font-semibold shadow-xs"
              >
                Add Keyword
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="apple-card rounded-3xl border-black/[0.06] p-6">
        <div className="flex items-center justify-between border-b border-black/[0.05] pb-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-indigo-50 border border-indigo-100 text-[#5E5CE6]">
              <Key className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1D1D1F] font-heading">
                Active Keywords
              </h3>
              <p className="text-xs text-[#86868B]">
                {keywords.length} KEYWORD{keywords.length === 1 ? '' : 'S'} ACTIVE
              </p>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-28 w-full rounded-2xl bg-black/[0.04]" />
            ))}
          </div>
        ) : keywords.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Key className="h-10 w-10 text-[#86868B] mb-3" />
            <p className="text-sm font-semibold text-[#1D1D1F]">
              No alert keywords defined yet
            </p>
            <p className="text-xs text-[#86868B] mt-1">
              Click "NEW KEYWORD" above to add your first keyword phrase.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {keywords.map((keyword) => (
              <div
                key={keyword.id}
                className="group relative flex flex-col justify-between rounded-2xl border border-black/[0.06] bg-white p-5 transition-all duration-300 hover:border-blue-200 hover:shadow-md hover:-translate-y-0.5"
              >
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold text-[#86868B] uppercase tracking-wider">
                      Keyword Phrase
                    </span>
                    <p className="text-xl font-bold text-[#1D1D1F] break-all tracking-tight mt-0.5 font-heading">
                      "{keyword.text}"
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 rounded-full text-[#86868B] hover:bg-black/[0.04] hover:text-[#1D1D1F]"
                      onClick={() => handleOpenEdit(keyword)}
                      title="Edit token"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 rounded-full text-[#86868B] hover:bg-red-50 hover:text-red-600"
                      onClick={() => handleDelete(keyword.id)}
                      title="Delete token"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-black/[0.05] pt-3 mt-auto">
                  <div className="flex flex-wrap gap-1.5">
                    {keyword.isCaseSensitive ? (
                      <span className="rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-[11px] font-bold text-[#0071E3]">
                        Aa CASE SENSITIVE
                      </span>
                    ) : (
                      <span className="rounded-full bg-black/[0.04] border border-black/[0.06] px-2.5 py-0.5 text-[11px] text-[#86868B]">
                        Aa IGNORE CASE
                      </span>
                    )}
                    {keyword.isWholeWord ? (
                      <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                        \b WHOLE WORD
                      </span>
                    ) : (
                      <span className="rounded-full bg-black/[0.04] border border-black/[0.06] px-2.5 py-0.5 text-[11px] text-[#86868B]">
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
        <DialogContent className="sm:max-w-[440px] rounded-3xl bg-white border border-black/[0.1] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.35)] p-6">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-[#1D1D1F] font-heading">Edit Keyword</DialogTitle>
            <DialogDescription className="text-xs text-[#86868B]">
              Update keyword phrase or matching rules.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-keyword-text" className="text-xs font-bold text-[#1D1D1F]">Phrase</Label>
              <Input
                id="edit-keyword-text"
                placeholder="e.g. urgent, error, server down"
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSaveEdit();
                }}
                className="rounded-xl border-black/[0.1] bg-white"
              />
            </div>
            <div className="flex items-center justify-between rounded-xl border border-black/[0.06] bg-black/[0.02] p-3 shadow-2xs">
              <div className="space-y-0.5">
                <Label className="text-sm font-semibold text-[#1D1D1F]">Case Sensitive</Label>
                <p className="text-xs text-[#86868B]">
                  Match exact uppercase/lowercase
                </p>
              </div>
              <Switch
                checked={editCaseSensitive}
                onCheckedChange={setEditCaseSensitive}
              />
            </div>
            <div className="flex items-center justify-between rounded-xl border border-black/[0.06] bg-black/[0.02] p-3 shadow-2xs">
              <div className="space-y-0.5">
                <Label className="text-sm font-semibold text-[#1D1D1F]">Whole Word</Label>
                <p className="text-xs text-[#86868B]">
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
              className="rounded-full"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveEdit}
              disabled={isUpdating || !editText.trim()}
              className="rounded-full bg-[#0071E3] hover:bg-[#0A84FF] text-white font-semibold shadow-sm"
            >
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
