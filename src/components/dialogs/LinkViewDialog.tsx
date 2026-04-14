import type { Link, Konversation } from '@/types/app';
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

interface LinkViewDialogProps {
  open: boolean;
  onClose: () => void;
  record: Link | null;
  onEdit: (record: Link) => void;
  konversationList: Konversation[];
}

export function LinkViewDialog({ open, onClose, record, onEdit, konversationList }: LinkViewDialogProps) {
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
          <DialogTitle>Link anzeigen</DialogTitle>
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
            <p className="text-sm">{getKonversationDisplayName(record.fields.link_konversation_ref)}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Kryptographischer Token</Label>
            <p className="text-sm">{record.fields.link_token ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Gültigkeitsbeginn</Label>
            <p className="text-sm">{formatDate(record.fields.link_gueltig_von)}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Gültigkeitsende</Label>
            <p className="text-sm">{formatDate(record.fields.link_gueltig_bis)}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Link-Status</Label>
            <Badge variant="secondary">{record.fields.link_status?.label ?? '—'}</Badge>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Zuletzt geöffnet am</Label>
            <p className="text-sm">{formatDate(record.fields.link_geoeffnet_am)}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Gerätetyp beim Öffnen</Label>
            <Badge variant="secondary">{record.fields.link_geraet_typ?.label ?? '—'}</Badge>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Nutzungshistorie (Details)</Label>
            <p className="text-sm whitespace-pre-wrap">{record.fields.link_nutzungshistorie ?? '—'}</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}