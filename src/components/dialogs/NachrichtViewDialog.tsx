import type { Nachricht, Konversation } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { IconPencil, IconFileText } from '@tabler/icons-react';
import { format, parseISO } from 'date-fns';
import { de } from 'date-fns/locale';

function formatDate(d?: string) {
  if (!d) return '—';
  try { return format(parseISO(d), 'dd.MM.yyyy', { locale: de }); } catch { return d; }
}

interface NachrichtViewDialogProps {
  open: boolean;
  onClose: () => void;
  record: Nachricht | null;
  onEdit: (record: Nachricht) => void;
  konversationList: Konversation[];
}

export function NachrichtViewDialog({ open, onClose, record, onEdit, konversationList }: NachrichtViewDialogProps) {
  function getKonversationDisplayName(url?: unknown) {
    if (!url) return '—';
    const id = extractRecordId(url);
    return konversationList.find(r => r.record_id === id)?.fields.p1_vorname ?? '—';
  }

  if (!record) return null;

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Nachricht anzeigen</DialogTitle>
        </DialogHeader>
        <div className="flex justify-end">
          <Button size="sm" onClick={() => { onClose(); onEdit(record); }}>
            <IconPencil className="h-3.5 w-3.5 mr-1.5" />
            Bearbeiten
          </Button>
        </div>

        <div className="space-y-4">
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Zugehörige Konversation</Label>
            <p className="text-sm">{getKonversationDisplayName(record.fields.nachricht_konversation_ref)}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Sender-ID</Label>
            <p className="text-sm">{record.fields.nachricht_sender_id ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Sender-Identifikationstyp</Label>
            <Badge variant="secondary">{record.fields.nachricht_sender_typ?.label ?? '—'}</Badge>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Zeitstempel</Label>
            <p className="text-sm">{formatDate(record.fields.nachricht_zeitstempel)}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Nachrichteninhalt</Label>
            <p className="text-sm whitespace-pre-wrap">{record.fields.nachricht_inhalt ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Anhang (optional)</Label>
            {record.fields.nachricht_anhang ? (
              <div className="relative w-full rounded-lg bg-muted overflow-hidden border">
                <img src={record.fields.nachricht_anhang} alt="" className="w-full h-auto object-contain" />
              </div>
            ) : <p className="text-sm text-muted-foreground">—</p>}
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Nachrichtenstatus</Label>
            <Badge variant="secondary">{record.fields.nachricht_status?.label ?? '—'}</Badge>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Hash-Signatur</Label>
            <p className="text-sm">{record.fields.nachricht_hash ?? '—'}</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}