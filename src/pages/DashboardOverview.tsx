import { useDashboardData } from '@/hooks/useDashboardData';
import { enrichKonversation, enrichKommunikationStarten } from '@/lib/enrich';
import type { EnrichedKonversation } from '@/types/enriched';
import type { Kontext } from '@/types/app';
import { APP_IDS, LOOKUP_OPTIONS } from '@/types/app';
import { LivingAppsService, createRecordUrl } from '@/services/livingAppsService';
import { formatDate } from '@/lib/formatters';
import { useState, useMemo } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { StatCard } from '@/components/StatCard';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import {
  IconAlertCircle, IconTool, IconRefresh, IconCheck,
  IconPlus, IconPencil, IconTrash, IconMessages, IconTag,
  IconUsers, IconLink, IconBell, IconMessage,
  IconFilter, IconX, IconCalendar, IconChevronRight, IconEye,
} from '@tabler/icons-react';
import { KontextDialog } from '@/components/dialogs/KontextDialog';
import { KonversationDialog } from '@/components/dialogs/KonversationDialog';
import { AI_PHOTO_SCAN } from '@/config/ai-features';

const APPGROUP_ID = '69bfdfc97a3d90782567922f';
const REPAIR_ENDPOINT = '/claude/build/repair';

// Status badge colors
function StatusBadge({ status }: { status?: { key: string; label: string } }) {
  if (!status) return <span className="text-muted-foreground text-xs">—</span>;
  const colors: Record<string, string> = {
    aktiv: 'bg-green-100 text-green-800',
    abgeschlossen: 'bg-gray-100 text-gray-700',
    abgelaufen: 'bg-red-100 text-red-700',
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${colors[status.key] ?? 'bg-muted text-muted-foreground'}`}>
      {status.label}
    </span>
  );
}

function KontextTypBadge({ typ }: { typ?: { key: string; label: string } }) {
  if (!typ) return null;
  const colors: Record<string, string> = {
    wohnungsangebot: 'bg-blue-100 text-blue-800',
    reparaturfall: 'bg-orange-100 text-orange-800',
    beschaffungsvorgang: 'bg-purple-100 text-purple-800',
    vertragsangelegenheit: 'bg-indigo-100 text-indigo-800',
    beschwerdefall: 'bg-red-100 text-red-800',
    anfrage: 'bg-teal-100 text-teal-800',
    sonstiges: 'bg-gray-100 text-gray-700',
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${colors[typ.key] ?? 'bg-muted text-muted-foreground'}`}>
      {typ.label}
    </span>
  );
}

export default function DashboardOverview() {
  const {
    kontext, konversation, benachrichtigung, link, nachricht, kommunikationStarten,
    kontextMap, konversationMap,
    loading, error, fetchAll,
  } = useDashboardData();

  const enrichedKonversation = enrichKonversation(konversation, { kontextMap });
  const enrichedKommunikationStarten = enrichKommunikationStarten(kommunikationStarten, { kontextMap });

  // Dialog state
  const [kontextDialogOpen, setKontextDialogOpen] = useState(false);
  const [editKontext, setEditKontext] = useState<Kontext | null>(null);
  const [deleteKontextTarget, setDeleteKontextTarget] = useState<Kontext | null>(null);

  const [konversationDialogOpen, setKonversationDialogOpen] = useState(false);
  const [editKonversation, setEditKonversation] = useState<EnrichedKonversation | null>(null);
  const [deleteKonversationTarget, setDeleteKonversationTarget] = useState<EnrichedKonversation | null>(null);

  // Filter state
  const [selectedKontextId, setSelectedKontextId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('alle');
  const [newKonversationKontextId, setNewKonversationKontextId] = useState<string | null>(null);

  // Filtered conversations
  const filteredKonversationen = useMemo(() => {
    let filtered = enrichedKonversation;
    if (selectedKontextId) {
      filtered = filtered.filter(k => {
        const url = k.fields.konversation_kontext_ref;
        return url && url.endsWith(selectedKontextId);
      });
    }
    if (statusFilter !== 'alle') {
      filtered = filtered.filter(k => k.fields.konversation_status?.key === statusFilter);
    }
    return filtered;
  }, [enrichedKonversation, selectedKontextId, statusFilter]);

  // Stats
  const activeKonversationen = konversation.filter(k => k.fields.konversation_status?.key === 'aktiv').length;
  const expiredLinks = link.filter(l => l.fields.link_status?.key === 'abgelaufen').length;

  // Build defaultValues for KonversationDialog when pre-filling Kontext
  const konversationDefaultValues = useMemo(() => {
    if (!newKonversationKontextId) return editKonversation?.fields;
    return {
      konversation_kontext_ref: createRecordUrl(APP_IDS.KONTEXT, newKonversationKontextId),
    };
  }, [newKonversationKontextId, editKonversation]);

  // Hooks must all be before early returns
  const kontextList = kontext;
  const konversationList = konversation;

  if (loading) return <DashboardSkeleton />;
  if (error) return <DashboardError error={error} onRetry={fetchAll} />;

  const handleCreateKontext = async (fields: Kontext['fields']) => {
    await LivingAppsService.createKontextEntry(fields);
    fetchAll();
  };

  const handleUpdateKontext = async (fields: Kontext['fields']) => {
    if (!editKontext) return;
    await LivingAppsService.updateKontextEntry(editKontext.record_id, fields);
    fetchAll();
  };

  const handleDeleteKontext = async () => {
    if (!deleteKontextTarget) return;
    await LivingAppsService.deleteKontextEntry(deleteKontextTarget.record_id);
    if (selectedKontextId === deleteKontextTarget.record_id) setSelectedKontextId(null);
    setDeleteKontextTarget(null);
    fetchAll();
  };

  const handleCreateKonversation = async (fields: EnrichedKonversation['fields']) => {
    await LivingAppsService.createKonversationEntry(fields);
    setNewKonversationKontextId(null);
    fetchAll();
  };

  const handleUpdateKonversation = async (fields: EnrichedKonversation['fields']) => {
    if (!editKonversation) return;
    await LivingAppsService.updateKonversationEntry(editKonversation.record_id, fields);
    fetchAll();
  };

  const handleDeleteKonversation = async () => {
    if (!deleteKonversationTarget) return;
    await LivingAppsService.deleteKonversationEntry(deleteKonversationTarget.record_id);
    setDeleteKonversationTarget(null);
    fetchAll();
  };

  const openNewKonversation = (kontextId?: string) => {
    setEditKonversation(null);
    setNewKonversationKontextId(kontextId ?? null);
    setKonversationDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Intent-Workflows */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <a href="#/intents/konversation-starten" className="flex items-center gap-4 bg-card border border-border border-l-4 border-l-primary rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow no-underline">
          <IconMessages size={24} className="text-primary shrink-0" />
          <div className="min-w-0 flex-1">
            <div className="font-semibold text-sm text-foreground truncate">Neue Konversation starten</div>
            <div className="text-xs text-muted-foreground mt-0.5">Kontext wählen, Parteien konfigurieren, Links generieren</div>
          </div>
          <IconChevronRight size={18} className="text-muted-foreground shrink-0" />
        </a>
        <a href="#/intents/konversation-ueberwachen" className="flex items-center gap-4 bg-card border border-border border-l-4 border-l-primary rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow no-underline">
          <IconEye size={24} className="text-primary shrink-0" />
          <div className="min-w-0 flex-1">
            <div className="font-semibold text-sm text-foreground truncate">Konversation überwachen & abschließen</div>
            <div className="text-xs text-muted-foreground mt-0.5">Nachrichten prüfen, Links verwalten, Konversation abschließen</div>
          </div>
          <IconChevronRight size={18} className="text-muted-foreground shrink-0" />
        </a>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          title="Kontext"
          value={String(kontext.length)}
          description="Vorgänge gesamt"
          icon={<IconTag size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Konversationen"
          value={String(konversation.length)}
          description={`${activeKonversationen} aktiv`}
          icon={<IconMessages size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Nachrichten"
          value={String(nachricht.length)}
          description="Gesamtnachrichten"
          icon={<IconMessage size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Links"
          value={String(link.length)}
          description={expiredLinks > 0 ? `${expiredLinks} abgelaufen` : 'Alle aktiv'}
          icon={<IconLink size={18} className="text-muted-foreground" />}
        />
      </div>

      {/* Quick stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-2xl border bg-card p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center shrink-0">
            <IconUsers size={18} className="text-blue-700" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium truncate">Benachrichtigungen</p>
            <p className="text-2xl font-bold">{benachrichtigung.length}</p>
          </div>
        </div>
        <div className="rounded-2xl border bg-card p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center shrink-0">
            <IconBell size={18} className="text-green-700" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium truncate">Kommunikation starten</p>
            <p className="text-2xl font-bold">{kommunikationStarten.length}</p>
          </div>
        </div>
        <div className="rounded-2xl border bg-card p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center shrink-0">
            <IconCalendar size={18} className="text-orange-700" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium truncate">Aktive Konversationen</p>
            <p className="text-2xl font-bold">{activeKonversationen}</p>
          </div>
        </div>
      </div>

      {/* Main workspace: Kontext list + Konversationen */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Kontext Panel */}
        <div className="lg:col-span-2 rounded-2xl border bg-card overflow-hidden flex flex-col">
          <div className="flex items-center justify-between px-4 py-3 border-b">
            <h2 className="font-semibold text-sm flex items-center gap-2">
              <IconTag size={16} className="shrink-0 text-muted-foreground" />
              Kontext
            </h2>
            <Button
              size="sm"
              variant="outline"
              className="h-7 px-2 text-xs"
              onClick={() => { setEditKontext(null); setKontextDialogOpen(true); }}
            >
              <IconPlus size={14} className="shrink-0 mr-1" />
              Neu
            </Button>
          </div>
          <div className="overflow-y-auto flex-1" style={{ maxHeight: '520px' }}>
            {kontext.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 gap-2 text-muted-foreground">
                <IconTag size={32} stroke={1.5} />
                <p className="text-sm">Noch kein Kontext angelegt</p>
                <Button size="sm" variant="outline" onClick={() => { setEditKontext(null); setKontextDialogOpen(true); }}>
                  <IconPlus size={14} className="mr-1" />Ersten erstellen
                </Button>
              </div>
            ) : (
              <ul className="divide-y">
                {kontext.map(k => {
                  const isSelected = selectedKontextId === k.record_id;
                  const konvCount = enrichedKonversation.filter(kv => kv.fields.konversation_kontext_ref?.endsWith(k.record_id)).length;
                  return (
                    <li
                      key={k.record_id}
                      className={`px-4 py-3 cursor-pointer transition-colors ${isSelected ? 'bg-accent' : 'hover:bg-muted/50'}`}
                      onClick={() => setSelectedKontextId(isSelected ? null : k.record_id)}
                    >
                      <div className="flex items-start justify-between gap-2 min-w-0">
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium truncate">{k.fields.kontext_bezeichnung || k.fields.kontext_id || '—'}</p>
                          <div className="flex flex-wrap items-center gap-1 mt-1">
                            <KontextTypBadge typ={k.fields.kontext_typ} />
                            {konvCount > 0 && (
                              <span className="text-xs text-muted-foreground">{konvCount} Konv.</span>
                            )}
                          </div>
                          {k.fields.kontext_beschreibung && (
                            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{k.fields.kontext_beschreibung}</p>
                          )}
                        </div>
                        <div className="flex gap-1 shrink-0">
                          <button
                            className="p-1 rounded hover:bg-accent-foreground/10 transition-colors"
                            onClick={e => { e.stopPropagation(); openNewKonversation(k.record_id); }}
                            title="Neue Konversation"
                          >
                            <IconPlus size={14} className="text-muted-foreground" />
                          </button>
                          <button
                            className="p-1 rounded hover:bg-accent-foreground/10 transition-colors"
                            onClick={e => { e.stopPropagation(); setEditKontext(k); setKontextDialogOpen(true); }}
                            title="Bearbeiten"
                          >
                            <IconPencil size={14} className="text-muted-foreground" />
                          </button>
                          <button
                            className="p-1 rounded hover:bg-destructive/10 transition-colors"
                            onClick={e => { e.stopPropagation(); setDeleteKontextTarget(k); }}
                            title="Löschen"
                          >
                            <IconTrash size={14} className="text-destructive" />
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
          {selectedKontextId && (
            <div className="px-4 py-2 border-t bg-accent/50">
              <button
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
                onClick={() => setSelectedKontextId(null)}
              >
                <IconX size={12} />
                Filter aufheben
              </button>
            </div>
          )}
        </div>

        {/* Konversationen Panel */}
        <div className="lg:col-span-3 rounded-2xl border bg-card overflow-hidden flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b">
            <div className="flex items-center gap-2 min-w-0">
              <IconMessages size={16} className="shrink-0 text-muted-foreground" />
              <h2 className="font-semibold text-sm">
                Konversationen
                {selectedKontextId && (
                  <span className="ml-1 text-muted-foreground font-normal">
                    — {kontextMap.get(selectedKontextId)?.fields.kontext_bezeichnung || 'Gefiltert'}
                  </span>
                )}
              </h2>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {/* Status filter */}
              <div className="flex items-center gap-1">
                <IconFilter size={14} className="text-muted-foreground shrink-0" />
                <select
                  value={statusFilter}
                  onChange={e => setStatusFilter(e.target.value)}
                  className="text-xs border rounded-lg px-2 py-1 bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="alle">Alle</option>
                  {LOOKUP_OPTIONS.konversation?.konversation_status?.map(opt => (
                    <option key={opt.key} value={opt.key}>{opt.label}</option>
                  ))}
                </select>
              </div>
              <Button
                size="sm"
                variant="outline"
                className="h-7 px-2 text-xs"
                onClick={() => openNewKonversation(selectedKontextId ?? undefined)}
              >
                <IconPlus size={14} className="shrink-0 mr-1" />
                Neu
              </Button>
            </div>
          </div>
          <div className="overflow-y-auto flex-1" style={{ maxHeight: '520px' }}>
            {filteredKonversationen.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 gap-2 text-muted-foreground">
                <IconMessages size={32} stroke={1.5} />
                <p className="text-sm">Keine Konversationen gefunden</p>
                <Button size="sm" variant="outline" onClick={() => openNewKonversation(selectedKontextId ?? undefined)}>
                  <IconPlus size={14} className="mr-1" />Neue Konversation
                </Button>
              </div>
            ) : (
              <ul className="divide-y">
                {filteredKonversationen.map(kv => {
                  const nachrichtenCount = nachricht.filter(n => n.fields.nachricht_konversation_ref?.endsWith(kv.record_id)).length;
                  const konvKontextName = kv.konversation_kontext_refName;
                  return (
                    <li key={kv.record_id} className="px-4 py-3 hover:bg-muted/40 transition-colors">
                      <div className="flex items-start justify-between gap-2 min-w-0">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <StatusBadge status={kv.fields.konversation_status} />
                            {konvKontextName && !selectedKontextId && (
                              <span className="text-xs text-muted-foreground truncate max-w-[120px]">{konvKontextName}</span>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-3">
                            <div className="min-w-0">
                              <p className="text-xs text-muted-foreground">Person 1</p>
                              <p className="text-sm font-medium truncate">
                                {[kv.fields.p1_vorname, kv.fields.p1_nachname].filter(Boolean).join(' ') || '—'}
                              </p>
                              {kv.fields.p1_rolle && (
                                <p className="text-xs text-muted-foreground">{kv.fields.p1_rolle.label}</p>
                              )}
                            </div>
                            <div className="text-muted-foreground">↔</div>
                            <div className="min-w-0">
                              <p className="text-xs text-muted-foreground">Person 2</p>
                              <p className="text-sm font-medium truncate">
                                {[kv.fields.p2_vorname, kv.fields.p2_nachname].filter(Boolean).join(' ') || '—'}
                              </p>
                              {kv.fields.p2_rolle && (
                                <p className="text-xs text-muted-foreground">{kv.fields.p2_rolle.label}</p>
                              )}
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center gap-3 mt-1">
                            {kv.fields.konversation_ablaufdatum && (
                              <span className="text-xs text-muted-foreground flex items-center gap-1">
                                <IconCalendar size={12} className="shrink-0" />
                                Ablauf: {formatDate(kv.fields.konversation_ablaufdatum)}
                              </span>
                            )}
                            {nachrichtenCount > 0 && (
                              <span className="text-xs text-muted-foreground flex items-center gap-1">
                                <IconMessage size={12} className="shrink-0" />
                                {nachrichtenCount} Nachricht{nachrichtenCount !== 1 ? 'en' : ''}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-1 shrink-0">
                          <button
                            className="p-1 rounded hover:bg-accent-foreground/10 transition-colors"
                            onClick={() => { setEditKonversation(kv); setNewKonversationKontextId(null); setKonversationDialogOpen(true); }}
                            title="Bearbeiten"
                          >
                            <IconPencil size={14} className="text-muted-foreground" />
                          </button>
                          <button
                            className="p-1 rounded hover:bg-destructive/10 transition-colors"
                            onClick={() => setDeleteKonversationTarget(kv)}
                            title="Löschen"
                          >
                            <IconTrash size={14} className="text-destructive" />
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Kommunikation Starten quick-start section */}
      {enrichedKommunikationStarten.length > 0 && (
        <div className="rounded-2xl border bg-card overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b">
            <h2 className="font-semibold text-sm flex items-center gap-2">
              <IconBell size={16} className="shrink-0 text-muted-foreground" />
              Kommunikation starten — Ausstehend
            </h2>
            <Badge variant="secondary">{enrichedKommunikationStarten.length}</Badge>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Kontext</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Person 1</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Person 2</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Ablaufdatum</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {enrichedKommunikationStarten.map(ks => (
                  <tr key={ks.record_id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-2">
                      <span className="text-xs text-muted-foreground truncate max-w-[120px] block">{ks.start_kontext_refName || '—'}</span>
                    </td>
                    <td className="px-4 py-2">
                      <span className="truncate block max-w-[140px]">
                        {[ks.fields.start_p1_vorname, ks.fields.start_p1_nachname].filter(Boolean).join(' ') || '—'}
                      </span>
                      {ks.fields.start_p1_rolle && (
                        <span className="text-xs text-muted-foreground">{ks.fields.start_p1_rolle.label}</span>
                      )}
                    </td>
                    <td className="px-4 py-2">
                      <span className="truncate block max-w-[140px]">
                        {[ks.fields.start_p2_vorname, ks.fields.start_p2_nachname].filter(Boolean).join(' ') || '—'}
                      </span>
                      {ks.fields.start_p2_rolle && (
                        <span className="text-xs text-muted-foreground">{ks.fields.start_p2_rolle.label}</span>
                      )}
                    </td>
                    <td className="px-4 py-2 text-xs text-muted-foreground">
                      {ks.fields.start_ablaufdatum ? formatDate(ks.fields.start_ablaufdatum) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Dialogs */}
      <KontextDialog
        open={kontextDialogOpen}
        onClose={() => { setKontextDialogOpen(false); setEditKontext(null); }}
        onSubmit={async (fields) => {
          if (editKontext) {
            await handleUpdateKontext(fields);
          } else {
            await handleCreateKontext(fields);
          }
        }}
        defaultValues={editKontext?.fields}
        enablePhotoScan={AI_PHOTO_SCAN['Kontext']}
      />

      <KonversationDialog
        open={konversationDialogOpen}
        onClose={() => { setKonversationDialogOpen(false); setEditKonversation(null); setNewKonversationKontextId(null); }}
        onSubmit={async (fields) => {
          if (editKonversation) {
            await handleUpdateKonversation(fields);
          } else {
            await handleCreateKonversation(fields);
          }
        }}
        defaultValues={konversationDefaultValues}
        kontextList={kontextList}
        enablePhotoScan={AI_PHOTO_SCAN['Konversation']}
      />

      <ConfirmDialog
        open={!!deleteKontextTarget}
        title="Kontext löschen"
        description={`Möchtest du den Kontext "${deleteKontextTarget?.fields.kontext_bezeichnung || deleteKontextTarget?.fields.kontext_id || ''}" wirklich löschen?`}
        onConfirm={handleDeleteKontext}
        onClose={() => setDeleteKontextTarget(null)}
      />

      <ConfirmDialog
        open={!!deleteKonversationTarget}
        title="Konversation löschen"
        description="Möchtest du diese Konversation wirklich löschen?"
        onConfirm={handleDeleteKonversation}
        onClose={() => setDeleteKonversationTarget(null)}
      />
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-20 rounded-2xl" />)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        <Skeleton className="lg:col-span-2 h-96 rounded-2xl" />
        <Skeleton className="lg:col-span-3 h-96 rounded-2xl" />
      </div>
    </div>
  );
}

function DashboardError({ error, onRetry }: { error: Error; onRetry: () => void }) {
  const [repairing, setRepairing] = useState(false);
  const [repairStatus, setRepairStatus] = useState('');
  const [repairDone, setRepairDone] = useState(false);
  const [repairFailed, setRepairFailed] = useState(false);

  const handleRepair = async () => {
    setRepairing(true);
    setRepairStatus('Reparatur wird gestartet...');
    setRepairFailed(false);

    const errorContext = JSON.stringify({
      type: 'data_loading',
      message: error.message,
      stack: (error.stack ?? '').split('\n').slice(0, 10).join('\n'),
      url: window.location.href,
    });

    try {
      const resp = await fetch(REPAIR_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ appgroup_id: APPGROUP_ID, error_context: errorContext }),
      });

      if (!resp.ok || !resp.body) {
        setRepairing(false);
        setRepairFailed(true);
        return;
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        for (const raw of lines) {
          const line = raw.trim();
          if (!line.startsWith('data: ')) continue;
          const content = line.slice(6);
          if (content.startsWith('[STATUS]')) {
            setRepairStatus(content.replace(/^\[STATUS]\s*/, ''));
          }
          if (content.startsWith('[DONE]')) {
            setRepairDone(true);
            setRepairing(false);
          }
          if (content.startsWith('[ERROR]') && !content.includes('Dashboard-Links')) {
            setRepairFailed(true);
          }
        }
      }
    } catch {
      setRepairing(false);
      setRepairFailed(true);
    }
  };

  if (repairDone) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <div className="w-12 h-12 rounded-2xl bg-green-500/10 flex items-center justify-center">
          <IconCheck size={22} className="text-green-500" />
        </div>
        <div className="text-center">
          <h3 className="font-semibold text-foreground mb-1">Dashboard repariert</h3>
          <p className="text-sm text-muted-foreground max-w-xs">Das Problem wurde behoben. Bitte laden Sie die Seite neu.</p>
        </div>
        <Button size="sm" onClick={() => window.location.reload()}>
          <IconRefresh size={14} className="mr-1" />Neu laden
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-24 gap-4">
      <div className="w-12 h-12 rounded-2xl bg-destructive/10 flex items-center justify-center">
        <IconAlertCircle size={22} className="text-destructive" />
      </div>
      <div className="text-center">
        <h3 className="font-semibold text-foreground mb-1">Fehler beim Laden</h3>
        <p className="text-sm text-muted-foreground max-w-xs">
          {repairing ? repairStatus : error.message}
        </p>
      </div>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={onRetry} disabled={repairing}>Erneut versuchen</Button>
        <Button size="sm" onClick={handleRepair} disabled={repairing}>
          {repairing
            ? <span className="inline-block w-3.5 h-3.5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin mr-1" />
            : <IconTool size={14} className="mr-1" />}
          {repairing ? 'Reparatur läuft...' : 'Dashboard reparieren'}
        </Button>
      </div>
      {repairFailed && <p className="text-sm text-destructive">Automatische Reparatur fehlgeschlagen. Bitte kontaktieren Sie den Support.</p>}
    </div>
  );
}
