import type { KommunikationStarten, Kontext } from '@/types/app';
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

interface KommunikationStartenViewDialogProps {
  open: boolean;
  onClose: () => void;
  record: KommunikationStarten | null;
  onEdit: (record: KommunikationStarten) => void;
  kontextList: Kontext[];
}

export function KommunikationStartenViewDialog({ open, onClose, record, onEdit, kontextList }: KommunikationStartenViewDialogProps) {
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
          <DialogTitle>Kommunikation starten anzeigen</DialogTitle>
        </DialogHeader>
        <div className="flex justify-end">
          <Button size="sm" onClick={() => { onClose(); onEdit(record); }}>
            <IconPencil className="h-3.5 w-3.5 mr-1.5" />
            Bearbeiten
          </Button>
        </div>

        <div className="space-y-4">
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Kontext auswählen</Label>
            <p className="text-sm">{getKontextDisplayName(record.fields.start_kontext_ref)}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Ablaufdatum des ersten Links</Label>
            <p className="text-sm">{formatDate(record.fields.start_ablaufdatum)}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Vorname Partner 1</Label>
            <p className="text-sm">{record.fields.start_p1_vorname ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Nachname Partner 1</Label>
            <p className="text-sm">{record.fields.start_p1_nachname ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">E-Mail Partner 1</Label>
            <p className="text-sm">{record.fields.start_p1_email ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Telefon Partner 1</Label>
            <p className="text-sm">{record.fields.start_p1_telefon ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Rolle Partner 1</Label>
            <Badge variant="secondary">{record.fields.start_p1_rolle?.label ?? '—'}</Badge>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Anonymisierungsgrad Partner 1</Label>
            <Badge variant="secondary">{record.fields.start_p1_anonymisierung?.label ?? '—'}</Badge>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Benachrichtigungskanäle Partner 1</Label>
            <p className="text-sm">{Array.isArray(record.fields.start_p1_kanal) ? record.fields.start_p1_kanal.map((v: any) => v?.label ?? v).join(', ') : '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Vorname Partner 2</Label>
            <p className="text-sm">{record.fields.start_p2_vorname ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Nachname Partner 2</Label>
            <p className="text-sm">{record.fields.start_p2_nachname ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">E-Mail Partner 2</Label>
            <p className="text-sm">{record.fields.start_p2_email ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Telefon Partner 2</Label>
            <p className="text-sm">{record.fields.start_p2_telefon ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Rolle Partner 2</Label>
            <Badge variant="secondary">{record.fields.start_p2_rolle?.label ?? '—'}</Badge>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Anonymisierungsgrad Partner 2</Label>
            <Badge variant="secondary">{record.fields.start_p2_anonymisierung?.label ?? '—'}</Badge>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Benachrichtigungskanäle Partner 2</Label>
            <p className="text-sm">{Array.isArray(record.fields.start_p2_kanal) ? record.fields.start_p2_kanal.map((v: any) => v?.label ?? v).join(', ') : '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Automatische Link-Erneuerung aktivieren</Label>
            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
              record.fields.start_auto_erneuerung ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
            }`}>
              {record.fields.start_auto_erneuerung ? 'Ja' : 'Nein'}
            </span>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Tage vor Ablauf für automatische Erneuerung</Label>
            <p className="text-sm">{record.fields.start_erneuerung_tage ?? '—'}</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}