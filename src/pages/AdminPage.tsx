import { useState, useMemo, useCallback } from 'react';
import { useDashboardData } from '@/hooks/useDashboardData';
import type { Kontext, Konversation, Benachrichtigung, Link, Nachricht, KommunikationStarten } from '@/types/app';
import { LivingAppsService, extractRecordId, cleanFieldsForApi } from '@/services/livingAppsService';
import { KontextDialog } from '@/components/dialogs/KontextDialog';
import { KontextViewDialog } from '@/components/dialogs/KontextViewDialog';
import { KonversationDialog } from '@/components/dialogs/KonversationDialog';
import { KonversationViewDialog } from '@/components/dialogs/KonversationViewDialog';
import { BenachrichtigungDialog } from '@/components/dialogs/BenachrichtigungDialog';
import { BenachrichtigungViewDialog } from '@/components/dialogs/BenachrichtigungViewDialog';
import { LinkDialog } from '@/components/dialogs/LinkDialog';
import { LinkViewDialog } from '@/components/dialogs/LinkViewDialog';
import { NachrichtDialog } from '@/components/dialogs/NachrichtDialog';
import { NachrichtViewDialog } from '@/components/dialogs/NachrichtViewDialog';
import { KommunikationStartenDialog } from '@/components/dialogs/KommunikationStartenDialog';
import { KommunikationStartenViewDialog } from '@/components/dialogs/KommunikationStartenViewDialog';
import { BulkEditDialog } from '@/components/dialogs/BulkEditDialog';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { PageShell } from '@/components/PageShell';
import { AI_PHOTO_SCAN, AI_PHOTO_LOCATION } from '@/config/ai-features';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Table, TableBody, TableCell, TableHead,
  TableHeader, TableRow,
} from '@/components/ui/table';
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { IconPencil, IconTrash, IconPlus, IconFilter, IconX, IconArrowsUpDown, IconArrowUp, IconArrowDown, IconSearch, IconCopy, IconFileText } from '@tabler/icons-react';
import { format, parseISO } from 'date-fns';
import { de } from 'date-fns/locale';

function fmtDate(d?: string) {
  if (!d) return '—';
  try { return format(parseISO(d), 'dd.MM.yyyy', { locale: de }); } catch { return d; }
}

// Field metadata per entity for bulk edit and column filters
const KONTEXT_FIELDS = [
  { key: 'kontext_id', label: 'Kontext-ID', type: 'string/text' },
  { key: 'kontext_typ', label: 'Kontext-Typ', type: 'lookup/select', options: [{ key: 'wohnungsangebot', label: 'Wohnungsangebot' }, { key: 'reparaturfall', label: 'Reparaturfall' }, { key: 'beschaffungsvorgang', label: 'Beschaffungsvorgang' }, { key: 'vertragsangelegenheit', label: 'Vertragsangelegenheit' }, { key: 'beschwerdefall', label: 'Beschwerdefall' }, { key: 'anfrage', label: 'Anfrage' }, { key: 'sonstiges', label: 'Sonstiges' }] },
  { key: 'kontext_bezeichnung', label: 'Bezeichnung', type: 'string/text' },
  { key: 'kontext_beschreibung', label: 'Beschreibung', type: 'string/textarea' },
  { key: 'kontext_erstellt_am', label: 'Erstellungsdatum', type: 'date/datetimeminute' },
  { key: 'kontext_referenz_url', label: 'Referenz-URL (optional)', type: 'string/url' },
];
const KONVERSATION_FIELDS = [
  { key: 'konversation_kontext_ref', label: 'Verknüpfter Kontext', type: 'applookup/select', targetEntity: 'kontext', targetAppId: 'KONTEXT', displayField: 'kontext_id' },
  { key: 'konversation_status', label: 'Status der Konversation', type: 'lookup/radio', options: [{ key: 'aktiv', label: 'Aktiv' }, { key: 'abgeschlossen', label: 'Abgeschlossen' }, { key: 'abgelaufen', label: 'Abgelaufen' }] },
  { key: 'konversation_ablaufdatum', label: 'Ablaufdatum des aktiven Links', type: 'date/datetimeminute' },
  { key: 'p1_vorname', label: 'Vorname Partner 1', type: 'string/text' },
  { key: 'p1_nachname', label: 'Nachname Partner 1', type: 'string/text' },
  { key: 'p1_email', label: 'E-Mail Partner 1', type: 'string/email' },
  { key: 'p1_telefon', label: 'Telefon Partner 1', type: 'string/tel' },
  { key: 'p1_rolle', label: 'Rolle Partner 1', type: 'lookup/select', options: [{ key: 'vermieter', label: 'Vermieter' }, { key: 'mieter', label: 'Mieter' }, { key: 'kaeufer', label: 'Käufer' }, { key: 'verkaeufer', label: 'Verkäufer' }, { key: 'auftraggeber', label: 'Auftraggeber' }, { key: 'auftragnehmer', label: 'Auftragnehmer' }, { key: 'sachbearbeiter', label: 'Sachbearbeiter' }, { key: 'sonstiges', label: 'Sonstiges' }] },
  { key: 'p1_anonymisierung', label: 'Anonymisierungsgrad Partner 1', type: 'lookup/radio', options: [{ key: 'klar', label: 'Klar (vollständige Identität)' }, { key: 'pseudonymisiert', label: 'Pseudonymisiert' }, { key: 'anonym', label: 'Anonym' }] },
  { key: 'p1_kanal', label: 'Bevorzugter Kontaktkanal Partner 1', type: 'lookup/select', options: [{ key: 'email', label: 'E-Mail' }, { key: 'sms', label: 'SMS' }, { key: 'push', label: 'Push-Benachrichtigung' }, { key: 'telefon', label: 'Telefon' }, { key: 'post', label: 'Post' }] },
  { key: 'p2_vorname', label: 'Vorname Partner 2', type: 'string/text' },
  { key: 'p2_nachname', label: 'Nachname Partner 2', type: 'string/text' },
  { key: 'p2_email', label: 'E-Mail Partner 2', type: 'string/email' },
  { key: 'p2_telefon', label: 'Telefon Partner 2', type: 'string/tel' },
  { key: 'p2_rolle', label: 'Rolle Partner 2', type: 'lookup/select', options: [{ key: 'vermieter', label: 'Vermieter' }, { key: 'mieter', label: 'Mieter' }, { key: 'kaeufer', label: 'Käufer' }, { key: 'verkaeufer', label: 'Verkäufer' }, { key: 'auftraggeber', label: 'Auftraggeber' }, { key: 'auftragnehmer', label: 'Auftragnehmer' }, { key: 'sachbearbeiter', label: 'Sachbearbeiter' }, { key: 'sonstiges', label: 'Sonstiges' }] },
  { key: 'p2_anonymisierung', label: 'Anonymisierungsgrad Partner 2', type: 'lookup/radio', options: [{ key: 'klar', label: 'Klar (vollständige Identität)' }, { key: 'pseudonymisiert', label: 'Pseudonymisiert' }, { key: 'anonym', label: 'Anonym' }] },
  { key: 'p2_kanal', label: 'Bevorzugter Kontaktkanal Partner 2', type: 'lookup/select', options: [{ key: 'email', label: 'E-Mail' }, { key: 'sms', label: 'SMS' }, { key: 'push', label: 'Push-Benachrichtigung' }, { key: 'telefon', label: 'Telefon' }, { key: 'post', label: 'Post' }] },
];
const BENACHRICHTIGUNG_FIELDS = [
  { key: 'benachrichtigung_konversation_ref', label: 'Zugehörige Konversation', type: 'applookup/select', targetEntity: 'konversation', targetAppId: 'KONVERSATION', displayField: 'p1_vorname' },
  { key: 'benachrichtigung_kanal_p1', label: 'Benachrichtigungskanäle Partner 1', type: 'multiplelookup/checkbox', options: [{ key: 'email', label: 'E-Mail' }, { key: 'sms', label: 'SMS' }, { key: 'push', label: 'Push-Benachrichtigung' }, { key: 'telefon', label: 'Telefon' }] },
  { key: 'erinnerung_frequenz_p1', label: 'Erinnerungsfrequenz Partner 1', type: 'lookup/select', options: [{ key: 'keine', label: 'Keine Erinnerung' }, { key: 'taeglich', label: 'Täglich' }, { key: 'alle_2_tage', label: 'Alle 2 Tage' }, { key: 'woechentlich', label: 'Wöchentlich' }, { key: 'bei_nachricht', label: 'Nur bei neuer Nachricht' }] },
  { key: 'erinnerung_bedingung_p1', label: 'Bedingung für Erinnerung Partner 1', type: 'string/textarea' },
  { key: 'benachrichtigung_kanal_p2', label: 'Benachrichtigungskanäle Partner 2', type: 'multiplelookup/checkbox', options: [{ key: 'email', label: 'E-Mail' }, { key: 'sms', label: 'SMS' }, { key: 'push', label: 'Push-Benachrichtigung' }, { key: 'telefon', label: 'Telefon' }] },
  { key: 'erinnerung_frequenz_p2', label: 'Erinnerungsfrequenz Partner 2', type: 'lookup/select', options: [{ key: 'keine', label: 'Keine Erinnerung' }, { key: 'taeglich', label: 'Täglich' }, { key: 'alle_2_tage', label: 'Alle 2 Tage' }, { key: 'woechentlich', label: 'Wöchentlich' }, { key: 'bei_nachricht', label: 'Nur bei neuer Nachricht' }] },
  { key: 'erinnerung_bedingung_p2', label: 'Bedingung für Erinnerung Partner 2', type: 'string/textarea' },
  { key: 'auto_link_erneuerung', label: 'Automatische Link-Erneuerung aktivieren', type: 'bool' },
  { key: 'link_erneuerung_tage', label: 'Tage vor Ablauf für automatische Erneuerung', type: 'number' },
  { key: 'link_erneuerung_bedingung', label: 'Bedingung für Link-Erneuerung', type: 'string/textarea' },
];
const LINK_FIELDS = [
  { key: 'link_konversation_ref', label: 'Zugehörige Konversation', type: 'applookup/select', targetEntity: 'konversation', targetAppId: 'KONVERSATION', displayField: 'p1_vorname' },
  { key: 'link_token', label: 'Kryptographischer Token', type: 'string/text' },
  { key: 'link_gueltig_von', label: 'Gültigkeitsbeginn', type: 'date/datetimeminute' },
  { key: 'link_gueltig_bis', label: 'Gültigkeitsende', type: 'date/datetimeminute' },
  { key: 'link_status', label: 'Link-Status', type: 'lookup/radio', options: [{ key: 'aktiv', label: 'Aktiv' }, { key: 'abgelaufen', label: 'Abgelaufen' }, { key: 'eingeloest', label: 'Eingelöst' }] },
  { key: 'link_geoeffnet_am', label: 'Zuletzt geöffnet am', type: 'date/datetimeminute' },
  { key: 'link_geraet_typ', label: 'Gerätetyp beim Öffnen', type: 'lookup/select', options: [{ key: 'desktop', label: 'Desktop' }, { key: 'smartphone', label: 'Smartphone' }, { key: 'tablet', label: 'Tablet' }, { key: 'unbekannt', label: 'Unbekannt' }] },
  { key: 'link_nutzungshistorie', label: 'Nutzungshistorie (Details)', type: 'string/textarea' },
];
const NACHRICHT_FIELDS = [
  { key: 'nachricht_konversation_ref', label: 'Zugehörige Konversation', type: 'applookup/select', targetEntity: 'konversation', targetAppId: 'KONVERSATION', displayField: 'p1_vorname' },
  { key: 'nachricht_sender_id', label: 'Sender-ID', type: 'string/text' },
  { key: 'nachricht_sender_typ', label: 'Sender-Identifikationstyp', type: 'lookup/radio', options: [{ key: 'klar', label: 'Klar (vollständige Identität)' }, { key: 'pseudonymisiert', label: 'Pseudonymisiert' }] },
  { key: 'nachricht_zeitstempel', label: 'Zeitstempel', type: 'date/datetimeminute' },
  { key: 'nachricht_inhalt', label: 'Nachrichteninhalt', type: 'string/textarea' },
  { key: 'nachricht_anhang', label: 'Anhang (optional)', type: 'file' },
  { key: 'nachricht_status', label: 'Nachrichtenstatus', type: 'lookup/radio', options: [{ key: 'gesendet', label: 'Gesendet' }, { key: 'zugestellt', label: 'Zugestellt' }, { key: 'gelesen', label: 'Gelesen' }] },
  { key: 'nachricht_hash', label: 'Hash-Signatur', type: 'string/text' },
];
const KOMMUNIKATIONSTARTEN_FIELDS = [
  { key: 'start_kontext_ref', label: 'Kontext auswählen', type: 'applookup/select', targetEntity: 'kontext', targetAppId: 'KONTEXT', displayField: 'kontext_id' },
  { key: 'start_ablaufdatum', label: 'Ablaufdatum des ersten Links', type: 'date/datetimeminute' },
  { key: 'start_p1_vorname', label: 'Vorname Partner 1', type: 'string/text' },
  { key: 'start_p1_nachname', label: 'Nachname Partner 1', type: 'string/text' },
  { key: 'start_p1_email', label: 'E-Mail Partner 1', type: 'string/email' },
  { key: 'start_p1_telefon', label: 'Telefon Partner 1', type: 'string/tel' },
  { key: 'start_p1_rolle', label: 'Rolle Partner 1', type: 'lookup/select', options: [{ key: 'vermieter', label: 'Vermieter' }, { key: 'mieter', label: 'Mieter' }, { key: 'kaeufer', label: 'Käufer' }, { key: 'verkaeufer', label: 'Verkäufer' }, { key: 'auftraggeber', label: 'Auftraggeber' }, { key: 'auftragnehmer', label: 'Auftragnehmer' }, { key: 'sachbearbeiter', label: 'Sachbearbeiter' }, { key: 'sonstiges', label: 'Sonstiges' }] },
  { key: 'start_p1_anonymisierung', label: 'Anonymisierungsgrad Partner 1', type: 'lookup/radio', options: [{ key: 'klar', label: 'Klar' }, { key: 'pseudonymisiert', label: 'Pseudonymisiert' }, { key: 'anonym', label: 'Anonym' }] },
  { key: 'start_p1_kanal', label: 'Benachrichtigungskanäle Partner 1', type: 'multiplelookup/checkbox', options: [{ key: 'email', label: 'E-Mail' }, { key: 'sms', label: 'SMS' }, { key: 'push', label: 'Push-Benachrichtigung' }, { key: 'telefon', label: 'Telefon' }] },
  { key: 'start_p2_vorname', label: 'Vorname Partner 2', type: 'string/text' },
  { key: 'start_p2_nachname', label: 'Nachname Partner 2', type: 'string/text' },
  { key: 'start_p2_email', label: 'E-Mail Partner 2', type: 'string/email' },
  { key: 'start_p2_telefon', label: 'Telefon Partner 2', type: 'string/tel' },
  { key: 'start_p2_rolle', label: 'Rolle Partner 2', type: 'lookup/select', options: [{ key: 'vermieter', label: 'Vermieter' }, { key: 'mieter', label: 'Mieter' }, { key: 'kaeufer', label: 'Käufer' }, { key: 'verkaeufer', label: 'Verkäufer' }, { key: 'auftraggeber', label: 'Auftraggeber' }, { key: 'auftragnehmer', label: 'Auftragnehmer' }, { key: 'sachbearbeiter', label: 'Sachbearbeiter' }, { key: 'sonstiges', label: 'Sonstiges' }] },
  { key: 'start_p2_anonymisierung', label: 'Anonymisierungsgrad Partner 2', type: 'lookup/radio', options: [{ key: 'klar', label: 'Klar' }, { key: 'pseudonymisiert', label: 'Pseudonymisiert' }, { key: 'anonym', label: 'Anonym' }] },
  { key: 'start_p2_kanal', label: 'Benachrichtigungskanäle Partner 2', type: 'multiplelookup/checkbox', options: [{ key: 'email', label: 'E-Mail' }, { key: 'sms', label: 'SMS' }, { key: 'push', label: 'Push-Benachrichtigung' }, { key: 'telefon', label: 'Telefon' }] },
  { key: 'start_auto_erneuerung', label: 'Automatische Link-Erneuerung aktivieren', type: 'bool' },
  { key: 'start_erneuerung_tage', label: 'Tage vor Ablauf für automatische Erneuerung', type: 'number' },
];

const ENTITY_TABS = [
  { key: 'kontext', label: 'Kontext', pascal: 'Kontext' },
  { key: 'konversation', label: 'Konversation', pascal: 'Konversation' },
  { key: 'benachrichtigung', label: 'Benachrichtigung', pascal: 'Benachrichtigung' },
  { key: 'link', label: 'Link', pascal: 'Link' },
  { key: 'nachricht', label: 'Nachricht', pascal: 'Nachricht' },
  { key: 'kommunikation_starten', label: 'Kommunikation starten', pascal: 'KommunikationStarten' },
] as const;

type EntityKey = typeof ENTITY_TABS[number]['key'];

export default function AdminPage() {
  const data = useDashboardData();
  const { loading, error, fetchAll } = data;

  const [activeTab, setActiveTab] = useState<EntityKey>('kontext');
  const [selectedIds, setSelectedIds] = useState<Record<EntityKey, Set<string>>>(() => ({
    'kontext': new Set(),
    'konversation': new Set(),
    'benachrichtigung': new Set(),
    'link': new Set(),
    'nachricht': new Set(),
    'kommunikation_starten': new Set(),
  }));
  const [filters, setFilters] = useState<Record<EntityKey, Record<string, string>>>(() => ({
    'kontext': {},
    'konversation': {},
    'benachrichtigung': {},
    'link': {},
    'nachricht': {},
    'kommunikation_starten': {},
  }));
  const [showFilters, setShowFilters] = useState(false);
  const [dialogState, setDialogState] = useState<{ entity: EntityKey; record: any } | null>(null);
  const [createEntity, setCreateEntity] = useState<EntityKey | null>(null);
  const [deleteTargets, setDeleteTargets] = useState<{ entity: EntityKey; ids: string[] } | null>(null);
  const [bulkEditOpen, setBulkEditOpen] = useState<EntityKey | null>(null);
  const [viewState, setViewState] = useState<{ entity: EntityKey; record: any } | null>(null);
  const [bulkLoading, setBulkLoading] = useState(false);
  const [sortKey, setSortKey] = useState('');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [search, setSearch] = useState('');

  const getRecords = useCallback((entity: EntityKey) => {
    switch (entity) {
      case 'kontext': return (data as any).kontext as Kontext[] ?? [];
      case 'konversation': return (data as any).konversation as Konversation[] ?? [];
      case 'benachrichtigung': return (data as any).benachrichtigung as Benachrichtigung[] ?? [];
      case 'link': return (data as any).link as Link[] ?? [];
      case 'nachricht': return (data as any).nachricht as Nachricht[] ?? [];
      case 'kommunikation_starten': return (data as any).kommunikationStarten as KommunikationStarten[] ?? [];
      default: return [];
    }
  }, [data]);

  const getLookupLists = useCallback((entity: EntityKey) => {
    const lists: Record<string, any[]> = {};
    switch (entity) {
      case 'konversation':
        lists.kontextList = (data as any).kontext ?? [];
        break;
      case 'benachrichtigung':
        lists.konversationList = (data as any).konversation ?? [];
        break;
      case 'link':
        lists.konversationList = (data as any).konversation ?? [];
        break;
      case 'nachricht':
        lists.konversationList = (data as any).konversation ?? [];
        break;
      case 'kommunikation_starten':
        lists.kontextList = (data as any).kontext ?? [];
        break;
    }
    return lists;
  }, [data]);

  const getApplookupDisplay = useCallback((entity: EntityKey, fieldKey: string, url?: unknown) => {
    if (!url) return '—';
    const id = extractRecordId(url);
    if (!id) return '—';
    const lists = getLookupLists(entity);
    void fieldKey; // ensure used for noUnusedParameters
    if (entity === 'konversation' && fieldKey === 'konversation_kontext_ref') {
      const match = (lists.kontextList ?? []).find((r: any) => r.record_id === id);
      return match?.fields.kontext_id ?? '—';
    }
    if (entity === 'benachrichtigung' && fieldKey === 'benachrichtigung_konversation_ref') {
      const match = (lists.konversationList ?? []).find((r: any) => r.record_id === id);
      return match?.fields.p1_vorname ?? '—';
    }
    if (entity === 'link' && fieldKey === 'link_konversation_ref') {
      const match = (lists.konversationList ?? []).find((r: any) => r.record_id === id);
      return match?.fields.p1_vorname ?? '—';
    }
    if (entity === 'nachricht' && fieldKey === 'nachricht_konversation_ref') {
      const match = (lists.konversationList ?? []).find((r: any) => r.record_id === id);
      return match?.fields.p1_vorname ?? '—';
    }
    if (entity === 'kommunikation_starten' && fieldKey === 'start_kontext_ref') {
      const match = (lists.kontextList ?? []).find((r: any) => r.record_id === id);
      return match?.fields.kontext_id ?? '—';
    }
    return String(url);
  }, [getLookupLists]);

  const getFieldMeta = useCallback((entity: EntityKey) => {
    switch (entity) {
      case 'kontext': return KONTEXT_FIELDS;
      case 'konversation': return KONVERSATION_FIELDS;
      case 'benachrichtigung': return BENACHRICHTIGUNG_FIELDS;
      case 'link': return LINK_FIELDS;
      case 'nachricht': return NACHRICHT_FIELDS;
      case 'kommunikation_starten': return KOMMUNIKATIONSTARTEN_FIELDS;
      default: return [];
    }
  }, []);

  const getFilteredRecords = useCallback((entity: EntityKey) => {
    const records = getRecords(entity);
    const s = search.toLowerCase();
    const searched = !s ? records : records.filter((r: any) => {
      return Object.values(r.fields).some((v: any) => {
        if (v == null) return false;
        if (Array.isArray(v)) return v.some((item: any) => typeof item === 'object' && item !== null && 'label' in item ? String((item as any).label).toLowerCase().includes(s) : String(item).toLowerCase().includes(s));
        if (typeof v === 'object' && 'label' in (v as any)) return String((v as any).label).toLowerCase().includes(s);
        return String(v).toLowerCase().includes(s);
      });
    });
    const entityFilters = filters[entity] ?? {};
    const fieldMeta = getFieldMeta(entity);
    return searched.filter((r: any) => {
      return fieldMeta.every((fm: any) => {
        const fv = entityFilters[fm.key];
        if (!fv || fv === '') return true;
        const val = r.fields?.[fm.key];
        if (fm.type === 'bool') {
          if (fv === 'true') return val === true;
          if (fv === 'false') return val !== true;
          return true;
        }
        if (fm.type === 'lookup/select' || fm.type === 'lookup/radio') {
          const label = val && typeof val === 'object' && 'label' in val ? val.label : '';
          return String(label).toLowerCase().includes(fv.toLowerCase());
        }
        if (fm.type.includes('multiplelookup')) {
          if (!Array.isArray(val)) return false;
          return val.some((item: any) => String(item?.label ?? '').toLowerCase().includes(fv.toLowerCase()));
        }
        if (fm.type.includes('applookup')) {
          const display = getApplookupDisplay(entity, fm.key, val);
          return String(display).toLowerCase().includes(fv.toLowerCase());
        }
        return String(val ?? '').toLowerCase().includes(fv.toLowerCase());
      });
    });
  }, [getRecords, filters, getFieldMeta, getApplookupDisplay, search]);

  function toggleSort(key: string) {
    if (sortKey === key) {
      if (sortDir === 'asc') setSortDir('desc');
      else { setSortKey(''); setSortDir('asc'); }
    } else { setSortKey(key); setSortDir('asc'); }
  }

  function sortRecords<T extends { fields: Record<string, any> }>(recs: T[]): T[] {
    if (!sortKey) return recs;
    return [...recs].sort((a, b) => {
      let va: any = a.fields[sortKey], vb: any = b.fields[sortKey];
      if (va == null && vb == null) return 0;
      if (va == null) return 1;
      if (vb == null) return -1;
      if (typeof va === 'object' && 'label' in va) va = va.label;
      if (typeof vb === 'object' && 'label' in vb) vb = vb.label;
      if (typeof va === 'number' && typeof vb === 'number') return sortDir === 'asc' ? va - vb : vb - va;
      return sortDir === 'asc' ? String(va).localeCompare(String(vb)) : String(vb).localeCompare(String(va));
    });
  }

  const toggleSelect = useCallback((entity: EntityKey, id: string) => {
    setSelectedIds(prev => {
      const next = { ...prev, [entity]: new Set(prev[entity]) };
      if (next[entity].has(id)) next[entity].delete(id);
      else next[entity].add(id);
      return next;
    });
  }, []);

  const toggleSelectAll = useCallback((entity: EntityKey) => {
    const filtered = getFilteredRecords(entity);
    setSelectedIds(prev => {
      const allSelected = filtered.every((r: any) => prev[entity].has(r.record_id));
      const next = { ...prev, [entity]: new Set(prev[entity]) };
      if (allSelected) {
        filtered.forEach((r: any) => next[entity].delete(r.record_id));
      } else {
        filtered.forEach((r: any) => next[entity].add(r.record_id));
      }
      return next;
    });
  }, [getFilteredRecords]);

  const clearSelection = useCallback((entity: EntityKey) => {
    setSelectedIds(prev => ({ ...prev, [entity]: new Set() }));
  }, []);

  const getServiceMethods = useCallback((entity: EntityKey) => {
    switch (entity) {
      case 'kontext': return {
        create: (fields: any) => LivingAppsService.createKontextEntry(fields),
        update: (id: string, fields: any) => LivingAppsService.updateKontextEntry(id, fields),
        remove: (id: string) => LivingAppsService.deleteKontextEntry(id),
      };
      case 'konversation': return {
        create: (fields: any) => LivingAppsService.createKonversationEntry(fields),
        update: (id: string, fields: any) => LivingAppsService.updateKonversationEntry(id, fields),
        remove: (id: string) => LivingAppsService.deleteKonversationEntry(id),
      };
      case 'benachrichtigung': return {
        create: (fields: any) => LivingAppsService.createBenachrichtigungEntry(fields),
        update: (id: string, fields: any) => LivingAppsService.updateBenachrichtigungEntry(id, fields),
        remove: (id: string) => LivingAppsService.deleteBenachrichtigungEntry(id),
      };
      case 'link': return {
        create: (fields: any) => LivingAppsService.createLinkEntry(fields),
        update: (id: string, fields: any) => LivingAppsService.updateLinkEntry(id, fields),
        remove: (id: string) => LivingAppsService.deleteLinkEntry(id),
      };
      case 'nachricht': return {
        create: (fields: any) => LivingAppsService.createNachrichtEntry(fields),
        update: (id: string, fields: any) => LivingAppsService.updateNachrichtEntry(id, fields),
        remove: (id: string) => LivingAppsService.deleteNachrichtEntry(id),
      };
      case 'kommunikation_starten': return {
        create: (fields: any) => LivingAppsService.createKommunikationStartenEntry(fields),
        update: (id: string, fields: any) => LivingAppsService.updateKommunikationStartenEntry(id, fields),
        remove: (id: string) => LivingAppsService.deleteKommunikationStartenEntry(id),
      };
      default: return null;
    }
  }, []);

  async function handleCreate(entity: EntityKey, fields: any) {
    const svc = getServiceMethods(entity);
    if (!svc) return;
    await svc.create(fields);
    fetchAll();
    setCreateEntity(null);
  }

  async function handleUpdate(fields: any) {
    if (!dialogState) return;
    const svc = getServiceMethods(dialogState.entity);
    if (!svc) return;
    await svc.update(dialogState.record.record_id, fields);
    fetchAll();
    setDialogState(null);
  }

  async function handleBulkDelete() {
    if (!deleteTargets) return;
    const svc = getServiceMethods(deleteTargets.entity);
    if (!svc) return;
    setBulkLoading(true);
    try {
      for (const id of deleteTargets.ids) {
        await svc.remove(id);
      }
      clearSelection(deleteTargets.entity);
      fetchAll();
    } finally {
      setBulkLoading(false);
      setDeleteTargets(null);
    }
  }

  async function handleBulkClone() {
    const svc = getServiceMethods(activeTab);
    if (!svc) return;
    setBulkLoading(true);
    try {
      const records = getRecords(activeTab);
      const ids = Array.from(selectedIds[activeTab]);
      for (const id of ids) {
        const rec = records.find((r: any) => r.record_id === id);
        if (!rec) continue;
        const clean = cleanFieldsForApi(rec.fields, activeTab);
        await svc.create(clean as any);
      }
      clearSelection(activeTab);
      fetchAll();
    } finally {
      setBulkLoading(false);
    }
  }

  async function handleBulkEdit(fieldKey: string, value: any) {
    if (!bulkEditOpen) return;
    const svc = getServiceMethods(bulkEditOpen);
    if (!svc) return;
    setBulkLoading(true);
    try {
      const ids = Array.from(selectedIds[bulkEditOpen]);
      for (const id of ids) {
        await svc.update(id, { [fieldKey]: value });
      }
      clearSelection(bulkEditOpen);
      fetchAll();
    } finally {
      setBulkLoading(false);
      setBulkEditOpen(null);
    }
  }

  function updateFilter(entity: EntityKey, fieldKey: string, value: string) {
    setFilters(prev => ({
      ...prev,
      [entity]: { ...prev[entity], [fieldKey]: value },
    }));
  }

  function clearEntityFilters(entity: EntityKey) {
    setFilters(prev => ({ ...prev, [entity]: {} }));
  }

  const activeFilterCount = useMemo(() => {
    const f = filters[activeTab] ?? {};
    return Object.values(f).filter(v => v && v !== '').length;
  }, [filters, activeTab]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-4">
        <p className="text-destructive">{error.message}</p>
        <Button onClick={fetchAll}>Erneut versuchen</Button>
      </div>
    );
  }

  const filtered = getFilteredRecords(activeTab);
  const sel = selectedIds[activeTab];
  const allFiltered = filtered.every((r: any) => sel.has(r.record_id)) && filtered.length > 0;
  const fieldMeta = getFieldMeta(activeTab);

  return (
    <PageShell
      title="Verwaltung"
      subtitle="Alle Daten verwalten"
      action={
        <Button onClick={() => setCreateEntity(activeTab)} className="shrink-0">
          <IconPlus className="h-4 w-4 mr-2" /> Hinzufügen
        </Button>
      }
    >
      <div className="flex gap-2 flex-wrap">
        {ENTITY_TABS.map(tab => {
          const count = getRecords(tab.key).length;
          return (
            <button
              key={tab.key}
              onClick={() => { setActiveTab(tab.key); setSearch(''); setSortKey(''); setSortDir('asc'); fetchAll(); }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
                activeTab === tab.key
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              {tab.label}
              <Badge variant="secondary" className="ml-1 text-xs">{count}</Badge>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          <div className="relative w-full max-w-sm">
            <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Suchen..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9 h-9"
            />
          </div>
          <Button variant="outline" size="sm" onClick={() => setShowFilters(f => !f)} className="gap-2">
            <IconFilter className="h-4 w-4" />
            Filtern
            {activeFilterCount > 0 && (
              <Badge variant="secondary" className="ml-1">{activeFilterCount}</Badge>
            )}
          </Button>
          {activeFilterCount > 0 && (
            <Button variant="ghost" size="sm" onClick={() => clearEntityFilters(activeTab)}>
              Filter zurücksetzen
            </Button>
          )}
        </div>
        {sel.size > 0 && (
          <div className="flex items-center gap-2 flex-wrap bg-muted/60 rounded-lg px-3 py-1.5">
            <span className="text-sm font-medium">{sel.size} ausgewählt</span>
            <Button variant="outline" size="sm" onClick={() => setBulkEditOpen(activeTab)}>
              <IconPencil className="h-3.5 w-3.5 sm:mr-1" /> <span className="hidden sm:inline">Feld bearbeiten</span>
            </Button>
            <Button variant="outline" size="sm" onClick={() => handleBulkClone()}>
              <IconCopy className="h-3.5 w-3.5 sm:mr-1" /> <span className="hidden sm:inline">Kopieren</span>
            </Button>
            <Button variant="destructive" size="sm" onClick={() => setDeleteTargets({ entity: activeTab, ids: Array.from(sel) })}>
              <IconTrash className="h-3.5 w-3.5 sm:mr-1" /> <span className="hidden sm:inline">Ausgewählte löschen</span>
            </Button>
            <Button variant="ghost" size="sm" onClick={() => clearSelection(activeTab)}>
              <IconX className="h-3.5 w-3.5 sm:mr-1" /> <span className="hidden sm:inline">Auswahl aufheben</span>
            </Button>
          </div>
        )}
      </div>

      {showFilters && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 p-4 rounded-lg border bg-muted/30">
          {fieldMeta.map((fm: any) => (
            <div key={fm.key} className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">{fm.label}</label>
              {fm.type === 'bool' ? (
                <Select value={filters[activeTab]?.[fm.key] ?? ''} onValueChange={v => updateFilter(activeTab, fm.key, v === 'all' ? '' : v)}>
                  <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Alle" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Alle</SelectItem>
                    <SelectItem value="true">Ja</SelectItem>
                    <SelectItem value="false">Nein</SelectItem>
                  </SelectContent>
                </Select>
              ) : fm.type === 'lookup/select' || fm.type === 'lookup/radio' ? (
                <Select value={filters[activeTab]?.[fm.key] ?? ''} onValueChange={v => updateFilter(activeTab, fm.key, v === 'all' ? '' : v)}>
                  <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Alle" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Alle</SelectItem>
                    {fm.options?.map((o: any) => (
                      <SelectItem key={o.key} value={o.label}>{o.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <Input
                  className="h-8 text-xs"
                  placeholder="Filtern..."
                  value={filters[activeTab]?.[fm.key] ?? ''}
                  onChange={e => updateFilter(activeTab, fm.key, e.target.value)}
                />
              )}
            </div>
          ))}
        </div>
      )}

      <div className="rounded-[27px] bg-card shadow-lg overflow-x-auto">
        <Table className="[&_tbody_td]:px-6 [&_tbody_td]:py-2 [&_tbody_td]:text-base [&_tbody_td]:font-medium [&_tbody_tr:first-child_td]:pt-6 [&_tbody_tr:last-child_td]:pb-10">
          <TableHeader className="bg-secondary">
            <TableRow className="border-b border-input">
              <TableHead className="w-10 px-6">
                <Checkbox
                  checked={allFiltered}
                  onCheckedChange={() => toggleSelectAll(activeTab)}
                />
              </TableHead>
              {fieldMeta.map((fm: any) => (
                <TableHead key={fm.key} className="uppercase text-xs font-semibold text-secondary-foreground tracking-wider px-6 cursor-pointer select-none hover:text-foreground transition-colors" onClick={() => toggleSort(fm.key)}>
                  <span className="inline-flex items-center gap-1">
                    {fm.label}
                    {sortKey === fm.key ? (sortDir === 'asc' ? <IconArrowUp size={14} /> : <IconArrowDown size={14} />) : <IconArrowsUpDown size={14} className="opacity-30" />}
                  </span>
                </TableHead>
              ))}
              <TableHead className="w-24 uppercase text-xs font-semibold text-secondary-foreground tracking-wider px-6">Aktionen</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortRecords(filtered).map((record: any) => (
              <TableRow key={record.record_id} className={`transition-colors cursor-pointer ${sel.has(record.record_id) ? "bg-primary/5" : "hover:bg-muted/50"}`} onClick={(e) => { if ((e.target as HTMLElement).closest('button, [role="checkbox"]')) return; setViewState({ entity: activeTab, record }); }}>
                <TableCell>
                  <Checkbox
                    checked={sel.has(record.record_id)}
                    onCheckedChange={() => toggleSelect(activeTab, record.record_id)}
                  />
                </TableCell>
                {fieldMeta.map((fm: any) => {
                  const val = record.fields?.[fm.key];
                  if (fm.type === 'bool') {
                    return (
                      <TableCell key={fm.key}>
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                          val ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
                        }`}>
                          {val ? 'Ja' : 'Nein'}
                        </span>
                      </TableCell>
                    );
                  }
                  if (fm.type === 'lookup/select' || fm.type === 'lookup/radio') {
                    return <TableCell key={fm.key}><span className="inline-flex items-center bg-secondary border border-[#bfdbfe] text-[#2563eb] rounded-[10px] px-2 py-1 text-sm font-medium">{val?.label ?? '—'}</span></TableCell>;
                  }
                  if (fm.type.includes('multiplelookup')) {
                    return <TableCell key={fm.key}>{Array.isArray(val) ? val.map((v: any) => v?.label ?? v).join(', ') : '—'}</TableCell>;
                  }
                  if (fm.type.includes('applookup')) {
                    return <TableCell key={fm.key}><span className="inline-flex items-center bg-secondary border border-[#bfdbfe] text-[#2563eb] rounded-[10px] px-2 py-1 text-sm font-medium">{getApplookupDisplay(activeTab, fm.key, val)}</span></TableCell>;
                  }
                  if (fm.type.includes('date')) {
                    return <TableCell key={fm.key} className="text-muted-foreground">{fmtDate(val)}</TableCell>;
                  }
                  if (fm.type.startsWith('file')) {
                    return (
                      <TableCell key={fm.key}>
                        {val ? (
                          <div className="relative h-8 w-8 rounded bg-muted overflow-hidden">
                            <img src={val} alt="" className="h-full w-full object-cover" onError={e => { (e.target as HTMLImageElement).style.display = "none"; }} />
                          </div>
                        ) : '—'}
                      </TableCell>
                    );
                  }
                  if (fm.type === 'string/textarea') {
                    return <TableCell key={fm.key} className="max-w-xs"><span className="truncate block">{val ?? '—'}</span></TableCell>;
                  }
                  if (fm.type === 'geo') {
                    return (
                      <TableCell key={fm.key} className="max-w-[200px]">
                        <span className="truncate block" title={val ? `${val.lat}, ${val.long}` : undefined}>
                          {val?.info ?? (val ? `${val.lat?.toFixed(4)}, ${val.long?.toFixed(4)}` : '—')}
                        </span>
                      </TableCell>
                    );
                  }
                  return <TableCell key={fm.key}>{val ?? '—'}</TableCell>;
                })}
                <TableCell>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => setDialogState({ entity: activeTab, record })}>
                      <IconPencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => setDeleteTargets({ entity: activeTab, ids: [record.record_id] })}>
                      <IconTrash className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={fieldMeta.length + 2} className="text-center py-16 text-muted-foreground">
                  Keine Ergebnisse gefunden.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {(createEntity === 'kontext' || dialogState?.entity === 'kontext') && (
        <KontextDialog
          open={createEntity === 'kontext' || dialogState?.entity === 'kontext'}
          onClose={() => { setCreateEntity(null); setDialogState(null); }}
          onSubmit={dialogState?.entity === 'kontext' ? handleUpdate : (fields: any) => handleCreate('kontext', fields)}
          defaultValues={dialogState?.entity === 'kontext' ? dialogState.record?.fields : undefined}
          enablePhotoScan={AI_PHOTO_SCAN['Kontext']}
          enablePhotoLocation={AI_PHOTO_LOCATION['Kontext']}
        />
      )}
      {(createEntity === 'konversation' || dialogState?.entity === 'konversation') && (
        <KonversationDialog
          open={createEntity === 'konversation' || dialogState?.entity === 'konversation'}
          onClose={() => { setCreateEntity(null); setDialogState(null); }}
          onSubmit={dialogState?.entity === 'konversation' ? handleUpdate : (fields: any) => handleCreate('konversation', fields)}
          defaultValues={dialogState?.entity === 'konversation' ? dialogState.record?.fields : undefined}
          kontextList={(data as any).kontext ?? []}
          enablePhotoScan={AI_PHOTO_SCAN['Konversation']}
          enablePhotoLocation={AI_PHOTO_LOCATION['Konversation']}
        />
      )}
      {(createEntity === 'benachrichtigung' || dialogState?.entity === 'benachrichtigung') && (
        <BenachrichtigungDialog
          open={createEntity === 'benachrichtigung' || dialogState?.entity === 'benachrichtigung'}
          onClose={() => { setCreateEntity(null); setDialogState(null); }}
          onSubmit={dialogState?.entity === 'benachrichtigung' ? handleUpdate : (fields: any) => handleCreate('benachrichtigung', fields)}
          defaultValues={dialogState?.entity === 'benachrichtigung' ? dialogState.record?.fields : undefined}
          konversationList={(data as any).konversation ?? []}
          enablePhotoScan={AI_PHOTO_SCAN['Benachrichtigung']}
          enablePhotoLocation={AI_PHOTO_LOCATION['Benachrichtigung']}
        />
      )}
      {(createEntity === 'link' || dialogState?.entity === 'link') && (
        <LinkDialog
          open={createEntity === 'link' || dialogState?.entity === 'link'}
          onClose={() => { setCreateEntity(null); setDialogState(null); }}
          onSubmit={dialogState?.entity === 'link' ? handleUpdate : (fields: any) => handleCreate('link', fields)}
          defaultValues={dialogState?.entity === 'link' ? dialogState.record?.fields : undefined}
          konversationList={(data as any).konversation ?? []}
          enablePhotoScan={AI_PHOTO_SCAN['Link']}
          enablePhotoLocation={AI_PHOTO_LOCATION['Link']}
        />
      )}
      {(createEntity === 'nachricht' || dialogState?.entity === 'nachricht') && (
        <NachrichtDialog
          open={createEntity === 'nachricht' || dialogState?.entity === 'nachricht'}
          onClose={() => { setCreateEntity(null); setDialogState(null); }}
          onSubmit={dialogState?.entity === 'nachricht' ? handleUpdate : (fields: any) => handleCreate('nachricht', fields)}
          defaultValues={dialogState?.entity === 'nachricht' ? dialogState.record?.fields : undefined}
          konversationList={(data as any).konversation ?? []}
          enablePhotoScan={AI_PHOTO_SCAN['Nachricht']}
          enablePhotoLocation={AI_PHOTO_LOCATION['Nachricht']}
        />
      )}
      {(createEntity === 'kommunikation_starten' || dialogState?.entity === 'kommunikation_starten') && (
        <KommunikationStartenDialog
          open={createEntity === 'kommunikation_starten' || dialogState?.entity === 'kommunikation_starten'}
          onClose={() => { setCreateEntity(null); setDialogState(null); }}
          onSubmit={dialogState?.entity === 'kommunikation_starten' ? handleUpdate : (fields: any) => handleCreate('kommunikation_starten', fields)}
          defaultValues={dialogState?.entity === 'kommunikation_starten' ? dialogState.record?.fields : undefined}
          kontextList={(data as any).kontext ?? []}
          enablePhotoScan={AI_PHOTO_SCAN['KommunikationStarten']}
          enablePhotoLocation={AI_PHOTO_LOCATION['KommunikationStarten']}
        />
      )}
      {viewState?.entity === 'kontext' && (
        <KontextViewDialog
          open={viewState?.entity === 'kontext'}
          onClose={() => setViewState(null)}
          record={viewState?.record}
          onEdit={(r: any) => { setViewState(null); setDialogState({ entity: 'kontext', record: r }); }}
        />
      )}
      {viewState?.entity === 'konversation' && (
        <KonversationViewDialog
          open={viewState?.entity === 'konversation'}
          onClose={() => setViewState(null)}
          record={viewState?.record}
          onEdit={(r: any) => { setViewState(null); setDialogState({ entity: 'konversation', record: r }); }}
          kontextList={(data as any).kontext ?? []}
        />
      )}
      {viewState?.entity === 'benachrichtigung' && (
        <BenachrichtigungViewDialog
          open={viewState?.entity === 'benachrichtigung'}
          onClose={() => setViewState(null)}
          record={viewState?.record}
          onEdit={(r: any) => { setViewState(null); setDialogState({ entity: 'benachrichtigung', record: r }); }}
          konversationList={(data as any).konversation ?? []}
        />
      )}
      {viewState?.entity === 'link' && (
        <LinkViewDialog
          open={viewState?.entity === 'link'}
          onClose={() => setViewState(null)}
          record={viewState?.record}
          onEdit={(r: any) => { setViewState(null); setDialogState({ entity: 'link', record: r }); }}
          konversationList={(data as any).konversation ?? []}
        />
      )}
      {viewState?.entity === 'nachricht' && (
        <NachrichtViewDialog
          open={viewState?.entity === 'nachricht'}
          onClose={() => setViewState(null)}
          record={viewState?.record}
          onEdit={(r: any) => { setViewState(null); setDialogState({ entity: 'nachricht', record: r }); }}
          konversationList={(data as any).konversation ?? []}
        />
      )}
      {viewState?.entity === 'kommunikation_starten' && (
        <KommunikationStartenViewDialog
          open={viewState?.entity === 'kommunikation_starten'}
          onClose={() => setViewState(null)}
          record={viewState?.record}
          onEdit={(r: any) => { setViewState(null); setDialogState({ entity: 'kommunikation_starten', record: r }); }}
          kontextList={(data as any).kontext ?? []}
        />
      )}

      <BulkEditDialog
        open={!!bulkEditOpen}
        onClose={() => setBulkEditOpen(null)}
        onApply={handleBulkEdit}
        fields={bulkEditOpen ? getFieldMeta(bulkEditOpen) : []}
        selectedCount={bulkEditOpen ? selectedIds[bulkEditOpen].size : 0}
        loading={bulkLoading}
        lookupLists={bulkEditOpen ? getLookupLists(bulkEditOpen) : {}}
      />

      <ConfirmDialog
        open={!!deleteTargets}
        onClose={() => setDeleteTargets(null)}
        onConfirm={handleBulkDelete}
        title="Ausgewählte löschen"
        description={`Sollen ${deleteTargets?.ids.length ?? 0} Einträge wirklich gelöscht werden? Diese Aktion kann nicht rückgängig gemacht werden.`}
      />
    </PageShell>
  );
}