import type { Konversation, Kontext } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { IconPencil } from '@tabler/icons-react';
import { format, parseISO } from 'date-fns';
import { de } from 'date-fns/locale';

function formatDate(d?: string) {
  if (!d) return '—';
  try { return format(parseISO(d), 'dd.MM.yyyy', { locale: de }); } catch { return d; }
}

interface KonversationViewDialogProps {
  open: boolean;
  onClose: () => void;
  record: Konversation | null;
  onEdit: (record: Konversation) => void;
  kontextList: Kontext[];
}

export function KonversationViewDialog({ open, onClose, record, onEdit, kontextList }: KonversationViewDialogProps) {
  function getKontextDisplayName(url?: unknown) {
    if (!url) return '—';
    const id = extractRecordId(url);
    return kontextList.find(r => r.record_id === id)?.fields.kontext_id ?? '—';
  }

  if (!record) return null;

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Konversation anzeigen</DialogTitle>
        </DialogHeader>
        <div className="flex justify-end">
          <Button size="sm" onClick={() => { onClose(); onEdit(record); }}>
            <IconPencil className="h-3.5 w-3.5 mr-1.5" />
            Bearbeiten
          </Button>
        </div>

        <div className="space-y-4">
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Verknüpfter Kontext</Label>
            <p className="text-sm">{getKontextDisplayName(record.fields.konversation_kontext_ref)}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Status der Konversation</Label>
            <Badge variant="secondary">{record.fields.konversation_status?.label ?? '—'}</Badge>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Ablaufdatum des aktiven Links</Label>
            <p className="text-sm">{formatDate(record.fields.konversation_ablaufdatum)}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Vorname Partner 1</Label>
            <p className="text-sm">{record.fields.p1_vorname ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Nachname Partner 1</Label>
            <p className="text-sm">{record.fields.p1_nachname ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">E-Mail Partner 1</Label>
            <p className="text-sm">{record.fields.p1_email ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Telefon Partner 1</Label>
            <p className="text-sm">{record.fields.p1_telefon ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Rolle Partner 1</Label>
            <Badge variant="secondary">{record.fields.p1_rolle?.label ?? '—'}</Badge>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Anonymisierungsgrad Partner 1</Label>
            <Badge variant="secondary">{record.fields.p1_anonymisierung?.label ?? '—'}</Badge>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Bevorzugter Kontaktkanal Partner 1</Label>
            <Badge variant="secondary">{record.fields.p1_kanal?.label ?? '—'}</Badge>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Vorname Partner 2</Label>
            <p className="text-sm">{record.fields.p2_vorname ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Nachname Partner 2</Label>
            <p className="text-sm">{record.fields.p2_nachname ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">E-Mail Partner 2</Label>
            <p className="text-sm">{record.fields.p2_email ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Telefon Partner 2</Label>
            <p className="text-sm">{record.fields.p2_telefon ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Rolle Partner 2</Label>
            <Badge variant="secondary">{record.fields.p2_rolle?.label ?? '—'}</Badge>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Anonymisierungsgrad Partner 2</Label>
            <Badge variant="secondary">{record.fields.p2_anonymisierung?.label ?? '—'}</Badge>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Bevorzugter Kontaktkanal Partner 2</Label>
            <Badge variant="secondary">{record.fields.p2_kanal?.label ?? '—'}</Badge>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}