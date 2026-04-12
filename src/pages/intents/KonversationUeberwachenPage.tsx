import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useDashboardData } from '@/hooks/useDashboardData';
import type { Konversation, Nachricht, Link, Benachrichtigung } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { LivingAppsService, extractRecordId, createRecordUrl } from '@/services/livingAppsService';
import { IntentWizardShell } from '@/components/IntentWizardShell';
import { EntitySelectStep } from '@/components/EntitySelectStep';
import { StatusBadge } from '@/components/StatusBadge';
import { KonversationDialog } from '@/components/dialogs/KonversationDialog';
import { NachrichtDialog } from '@/components/dialogs/NachrichtDialog';
import { LinkDialog } from '@/components/dialogs/LinkDialog';
import { BenachrichtigungDialog } from '@/components/dialogs/BenachrichtigungDialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  IconMessage,
  IconLink,
  IconCheck,
  IconAlertTriangle,
  IconChevronRight,
  IconPlus,
  IconLock,
  IconUsers,
  IconBell,
  IconShieldCheck,
} from '@tabler/icons-react';

const WIZARD_STEPS = [
  { label: 'Auswählen' },
  { label: 'Nachrichten' },
  { label: 'Links' },
  { label: 'Abschließen' },
];

export default function KonversationUeberwachenPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const { konversation, kontext, nachricht, link, benachrichtigung, loading, error, fetchAll } =
    useDashboardData();

  // Wizard state
  const [currentStep, setCurrentStep] = useState<number>(() => {
    const s = parseInt(searchParams.get('step') ?? '', 10);
    return s >= 1 && s <= 4 ? s : 1;
  });

  const [selectedKonversationId, setSelectedKonversationId] = useState<string | null>(
    () => searchParams.get('konversationId') ?? null
  );

  // Dialog open state
  const [konversationDialogOpen, setKonversationDialogOpen] = useState(false);
  const [nachrichtDialogOpen, setNachrichtDialogOpen] = useState(false);
  const [linkDialogOpen, setLinkDialogOpen] = useState(false);
  const [benachrichtigungDialogOpen, setBenachrichtigungDialogOpen] = useState(false);

  // Closing state
  const [closing, setClosing] = useState(false);
  const [closed, setClosed] = useState(false);

  // Sync step and konversationId to URL
  useEffect(() => {
    const params = new URLSearchParams(searchParams);
    if (currentStep > 1) {
      params.set('step', String(currentStep));
    } else {
      params.delete('step');
    }
    if (selectedKonversationId) {
      params.set('konversationId', selectedKonversationId);
    } else {
      params.delete('konversationId');
    }
    setSearchParams(params, { replace: true });
  }, [currentStep, selectedKonversationId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-advance to step 2 if konversationId is pre-set via URL
  useEffect(() => {
    const urlKonversationId = searchParams.get('konversationId');
    if (urlKonversationId && currentStep === 1 && !loading) {
      setSelectedKonversationId(urlKonversationId);
      setCurrentStep(2);
    }
  }, [loading]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleStepChange = useCallback((step: number) => {
    setCurrentStep(step);
  }, []);

  const selectedKonversation = selectedKonversationId
    ? konversation.find((k) => k.record_id === selectedKonversationId) ?? null
    : null;

  const konversationNachrichten: Nachricht[] = selectedKonversationId
    ? nachricht.filter((n) => {
        const refId = extractRecordId(n.fields.nachricht_konversation_ref);
        return refId === selectedKonversationId;
      })
    : [];

  const konversationLinks: Link[] = selectedKonversationId
    ? link.filter((l) => {
        const refId = extractRecordId(l.fields.link_konversation_ref);
        return refId === selectedKonversationId;
      })
    : [];

  const konversationBenachrichtigungen: Benachrichtigung[] = selectedKonversationId
    ? benachrichtigung.filter((b) => {
        const refId = extractRecordId(b.fields.benachrichtigung_konversation_ref);
        return refId === selectedKonversationId;
      })
    : [];

  const activeLinks = konversationLinks.filter(
    (l) => l.fields.link_status?.key === 'aktiv'
  );

  const lastNachricht =
    konversationNachrichten.length > 0
      ? konversationNachrichten.reduce((a, b) => {
          const aTime = a.fields.nachricht_zeitstempel ?? a.createdat;
          const bTime = b.fields.nachricht_zeitstempel ?? b.createdat;
          return aTime > bTime ? a : b;
        })
      : null;

  function formatDateTime(dt: string | undefined | null): string {
    if (!dt) return '—';
    try {
      return new Date(dt).toLocaleString('de-DE', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dt;
    }
  }

  function formatDate(dt: string | undefined | null): string {
    if (!dt) return '—';
    try {
      return new Date(dt).toLocaleDateString('de-DE', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });
    } catch {
      return dt;
    }
  }

  function getSenderLabel(nachricht: Nachricht): string {
    const typ = nachricht.fields.nachricht_sender_typ?.key;
    if (typ === 'klar') return 'P1/P2';
    if (typ === 'pseudonymisiert') return 'Anonym';
    return nachricht.fields.nachricht_sender_id ?? 'System';
  }

  function getSenderBadgeColor(nachricht: Nachricht): string {
    const typ = nachricht.fields.nachricht_sender_typ?.key;
    if (typ === 'klar') return 'bg-blue-100 text-blue-700';
    if (typ === 'pseudonymisiert') return 'bg-purple-100 text-purple-700';
    return 'bg-gray-100 text-gray-600';
  }

  async function handleCloseKonversation() {
    if (!selectedKonversationId) return;
    setClosing(true);
    try {
      await LivingAppsService.updateKonversationEntry(selectedKonversationId, {
        konversation_status: 'abgeschlossen',
      });
      await fetchAll();
      setClosed(true);
    } catch (err) {
      console.error('Fehler beim Abschließen:', err);
      alert(err instanceof Error ? err.message : 'Fehler beim Abschließen der Konversation');
    } finally {
      setClosing(false);
    }
  }

  function getPartyLabel(k: Konversation): string {
    const p1 = [k.fields.p1_vorname, k.fields.p1_nachname].filter(Boolean).join(' ');
    const p2 = [k.fields.p2_vorname, k.fields.p2_nachname].filter(Boolean).join(' ');
    return `${p1 || 'P1'} ↔ ${p2 || 'P2'}`;
  }

  // ALL hooks BEFORE early returns — done above

  return (
    <IntentWizardShell
      title="Konversation überwachen & abschließen"
      subtitle="Verfolge den Nachrichtenverlauf, prüfe Link-Status und schließe die Konversation ab."
      steps={WIZARD_STEPS}
      currentStep={currentStep}
      onStepChange={handleStepChange}
      loading={loading}
      error={error}
      onRetry={fetchAll}
    >
      {/* ───────────────── SCHRITT 1: Konversation auswählen ───────────────── */}
      {currentStep === 1 && (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Wähle eine laufende Konversation aus, die du überwachen oder abschließen möchtest.
          </p>
          <EntitySelectStep
            items={konversation.map((k) => ({
              id: k.record_id,
              title: getPartyLabel(k),
              subtitle: k.fields.konversation_status?.label ?? '—',
              status: k.fields.konversation_status
                ? { key: k.fields.konversation_status.key, label: k.fields.konversation_status.label }
                : undefined,
              stats: [
                {
                  label: 'Nachrichten',
                  value: nachricht.filter(
                    (n) => extractRecordId(n.fields.nachricht_konversation_ref) === k.record_id
                  ).length,
                },
                {
                  label: 'Aktive Links',
                  value: link.filter(
                    (l) =>
                      extractRecordId(l.fields.link_konversation_ref) === k.record_id &&
                      l.fields.link_status?.key === 'aktiv'
                  ).length,
                },
              ],
              icon: <IconUsers size={18} className="text-primary" />,
            }))}
            onSelect={(id) => {
              setSelectedKonversationId(id);
              setCurrentStep(2);
            }}
            searchPlaceholder="Konversation suchen..."
            emptyIcon={<IconMessage size={32} />}
            emptyText="Keine Konversationen gefunden."
            createLabel="Neue Konversation"
            onCreateNew={() => setKonversationDialogOpen(true)}
            createDialog={
              <KonversationDialog
                open={konversationDialogOpen}
                onClose={() => setKonversationDialogOpen(false)}
                onSubmit={async (fields) => {
                  const result = await LivingAppsService.createKonversationEntry(fields);
                  await fetchAll();
                  // Auto-select newly created record
                  const entries = Object.entries(result ?? {});
                  if (entries.length > 0) {
                    const newId = entries[0][0];
                    setSelectedKonversationId(newId);
                    setCurrentStep(2);
                  }
                }}
                kontextList={kontext}
              />
            }
          />
        </div>
      )}

      {/* ───────────────── SCHRITT 2: Nachrichten-Verlauf ───────────────── */}
      {currentStep === 2 && selectedKonversation && (
        <div className="space-y-4">
          {/* Konversations-Header */}
          <Card className="overflow-hidden w-full">
            <CardContent className="pt-4 pb-4">
              <div className="flex items-center gap-3 flex-wrap">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <IconUsers size={18} className="text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm truncate">{getPartyLabel(selectedKonversation)}</p>
                  <div className="flex items-center gap-2 flex-wrap mt-1">
                    <StatusBadge
                      statusKey={selectedKonversation.fields.konversation_status?.key}
                      label={selectedKonversation.fields.konversation_status?.label}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Live-Statistiken */}
          <div className="grid grid-cols-2 gap-3">
            <Card className="overflow-hidden">
              <CardContent className="pt-4 pb-4">
                <p className="text-xs text-muted-foreground mb-1">Nachrichten gesamt</p>
                <p className="text-2xl font-bold">{konversationNachrichten.length}</p>
              </CardContent>
            </Card>
            <Card className="overflow-hidden">
              <CardContent className="pt-4 pb-4">
                <p className="text-xs text-muted-foreground mb-1">Letzte Nachricht</p>
                <p className="text-sm font-medium truncate">
                  {formatDateTime(lastNachricht?.fields.nachricht_zeitstempel ?? lastNachricht?.createdat)}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Nachrichten-Thread */}
          <Card className="overflow-hidden w-full">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <IconMessage size={16} className="text-muted-foreground" />
                Nachrichten-Verlauf
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="max-h-96 overflow-y-auto divide-y divide-border">
                {konversationNachrichten.length === 0 ? (
                  <div className="text-center py-10 text-muted-foreground">
                    <IconMessage size={32} className="mx-auto mb-2 opacity-30" />
                    <p className="text-sm">Noch keine Nachrichten vorhanden.</p>
                  </div>
                ) : (
                  konversationNachrichten
                    .slice()
                    .sort((a, b) => {
                      const at = a.fields.nachricht_zeitstempel ?? a.createdat;
                      const bt = b.fields.nachricht_zeitstempel ?? b.createdat;
                      return at < bt ? -1 : 1;
                    })
                    .map((n) => (
                      <div key={n.record_id} className="p-4 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={`text-xs font-medium px-2 py-0.5 rounded-full ${getSenderBadgeColor(n)}`}
                          >
                            {getSenderLabel(n)}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {formatDateTime(n.fields.nachricht_zeitstempel ?? n.createdat)}
                          </span>
                          {n.fields.nachricht_status && (
                            <StatusBadge
                              statusKey={n.fields.nachricht_status.key}
                              label={n.fields.nachricht_status.label}
                            />
                          )}
                        </div>
                        <p className="text-sm text-foreground">{n.fields.nachricht_inhalt ?? '—'}</p>
                      </div>
                    ))
                )}
              </div>
            </CardContent>
          </Card>

          {/* Nachricht senden */}
          <div className="flex flex-col gap-2">
            <Button
              variant="outline"
              className="w-full gap-2"
              onClick={() => setNachrichtDialogOpen(true)}
            >
              <IconPlus size={16} />
              Nachricht senden
            </Button>
            <NachrichtDialog
              open={nachrichtDialogOpen}
              onClose={() => setNachrichtDialogOpen(false)}
              onSubmit={async (fields) => {
                await LivingAppsService.createNachrichtEntry(fields);
                await fetchAll();
              }}
              defaultValues={{
                nachricht_konversation_ref: createRecordUrl(
                  APP_IDS.KONVERSATION,
                  selectedKonversationId!
                ),
              }}
              konversationList={konversation}
            />
          </div>

          {/* Navigation */}
          <div className="flex justify-between gap-3 pt-2">
            <Button variant="outline" onClick={() => setCurrentStep(1)}>
              Zurück
            </Button>
            <Button onClick={() => setCurrentStep(3)} className="gap-1">
              Weiter
              <IconChevronRight size={16} />
            </Button>
          </div>
        </div>
      )}

      {/* ───────────────── SCHRITT 3: Link-Status prüfen ───────────────── */}
      {currentStep === 3 && selectedKonversation && (
        <div className="space-y-4">
          {/* Live-Stats */}
          <div className="grid grid-cols-2 gap-3">
            <Card className="overflow-hidden">
              <CardContent className="pt-4 pb-4">
                <p className="text-xs text-muted-foreground mb-1">Aktive Links</p>
                <p className="text-2xl font-bold text-green-600">{activeLinks.length}</p>
              </CardContent>
            </Card>
            <Card className="overflow-hidden">
              <CardContent className="pt-4 pb-4">
                <p className="text-xs text-muted-foreground mb-1">Abgelaufen / Eingelöst</p>
                <p className="text-2xl font-bold text-muted-foreground">
                  {konversationLinks.length - activeLinks.length}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Link-Karten */}
          {konversationLinks.length === 0 ? (
            <Card className="overflow-hidden">
              <CardContent className="pt-8 pb-8 text-center text-muted-foreground">
                <IconLink size={32} className="mx-auto mb-2 opacity-30" />
                <p className="text-sm">Keine Links für diese Konversation vorhanden.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {konversationLinks.map((l) => (
                <Card key={l.record_id} className="overflow-hidden w-full">
                  <CardContent className="pt-4 pb-4">
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center shrink-0 mt-0.5">
                        <IconLink size={16} className="text-muted-foreground" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          {l.fields.link_status && (
                            <StatusBadge
                              statusKey={l.fields.link_status.key}
                              label={l.fields.link_status.label}
                            />
                          )}
                          {l.fields.link_geraet_typ && (
                            <span className="text-xs text-muted-foreground">
                              {l.fields.link_geraet_typ.label}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground font-mono truncate">
                          {l.fields.link_token ? `Token: ${l.fields.link_token}` : 'Kein Token'}
                        </p>
                        <div className="flex gap-4 mt-1 flex-wrap">
                          <span className="text-xs text-muted-foreground">
                            Gültig von:{' '}
                            <span className="text-foreground font-medium">
                              {formatDate(l.fields.link_gueltig_von)}
                            </span>
                          </span>
                          <span className="text-xs text-muted-foreground">
                            bis:{' '}
                            <span className="text-foreground font-medium">
                              {formatDate(l.fields.link_gueltig_bis)}
                            </span>
                          </span>
                        </div>
                        {l.fields.link_geoeffnet_am && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Geöffnet:{' '}
                            <span className="text-foreground font-medium">
                              {formatDateTime(l.fields.link_geoeffnet_am)}
                            </span>
                          </p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Neuen Link erstellen */}
          <div className="flex flex-col gap-2">
            <Button
              variant="outline"
              className="w-full gap-2"
              onClick={() => setLinkDialogOpen(true)}
            >
              <IconPlus size={16} />
              Neuen Link erstellen
            </Button>
            <LinkDialog
              open={linkDialogOpen}
              onClose={() => setLinkDialogOpen(false)}
              onSubmit={async (fields) => {
                await LivingAppsService.createLinkEntry(fields);
                await fetchAll();
              }}
              defaultValues={{
                link_konversation_ref: createRecordUrl(
                  APP_IDS.KONVERSATION,
                  selectedKonversationId!
                ),
              }}
              konversationList={konversation}
            />
          </div>

          {/* Navigation */}
          <div className="flex justify-between gap-3 pt-2">
            <Button variant="outline" onClick={() => setCurrentStep(2)}>
              Zurück
            </Button>
            <Button onClick={() => setCurrentStep(4)} className="gap-1">
              Weiter
              <IconChevronRight size={16} />
            </Button>
          </div>
        </div>
      )}

      {/* ───────────────── SCHRITT 4: Konversation abschließen ───────────────── */}
      {currentStep === 4 && selectedKonversation && (
        <div className="space-y-4">
          {/* Bereits abgeschlossen – Erfolgszustand */}
          {closed ? (
            <Card className="overflow-hidden w-full border-green-200 bg-green-50 dark:bg-green-950/20">
              <CardContent className="pt-8 pb-8 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/40 flex items-center justify-center mx-auto">
                  <IconCheck size={28} className="text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-green-800 dark:text-green-300">
                    Konversation erfolgreich abgeschlossen
                  </h3>
                  <p className="text-sm text-green-700 dark:text-green-400 mt-1">
                    Die Konversation wurde als „Abgeschlossen" markiert.
                  </p>
                </div>
                <Button
                  variant="outline"
                  onClick={() => navigate('/konversation')}
                  className="gap-2"
                >
                  Zur Konversationsliste
                </Button>
              </CardContent>
            </Card>
          ) : (
            <>
              {/* Zusammenfassung */}
              <Card className="overflow-hidden w-full">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold flex items-center gap-2">
                    <IconShieldCheck size={16} className="text-muted-foreground" />
                    Zusammenfassung
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 pt-0">
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/40">
                    <IconUsers size={18} className="text-muted-foreground shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground">Parteien</p>
                      <p className="text-sm font-medium truncate">{getPartyLabel(selectedKonversation)}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/40">
                      <IconMessage size={16} className="text-muted-foreground shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground">Nachrichten</p>
                        <p className="text-sm font-bold">{konversationNachrichten.length}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/40">
                      <IconLink size={16} className="text-muted-foreground shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground">Aktive Links</p>
                        <p className="text-sm font-bold">{activeLinks.length}</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/40">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-muted-foreground">Aktueller Status</p>
                      <div className="mt-1">
                        <StatusBadge
                          statusKey={selectedKonversation.fields.konversation_status?.key}
                          label={selectedKonversation.fields.konversation_status?.label}
                        />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Warnung bei aktiven Links */}
              {activeLinks.length > 0 && (
                <Card className="overflow-hidden w-full border-amber-200 bg-amber-50 dark:bg-amber-950/20">
                  <CardContent className="pt-4 pb-4">
                    <div className="flex gap-3">
                      <IconAlertTriangle size={20} className="text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">
                          {activeLinks.length} aktiver Link{activeLinks.length > 1 ? 's' : ''} vorhanden
                        </p>
                        <p className="text-xs text-amber-700 dark:text-amber-400 mt-1">
                          Es gibt noch aktive Links für diese Konversation. Wir empfehlen, diese vor
                          dem Abschluss zu widerrufen (im Schritt „Link-Status prüfen").
                        </p>
                        <Button
                          variant="outline"
                          size="sm"
                          className="mt-3 gap-1.5 border-amber-300 text-amber-700 hover:bg-amber-100"
                          onClick={() => setCurrentStep(3)}
                        >
                          <IconLink size={14} />
                          Links verwalten
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Benachrichtigungs-Einstellungen */}
              <Card className="overflow-hidden w-full">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold flex items-center gap-2">
                    <IconBell size={16} className="text-muted-foreground" />
                    Benachrichtigungs-Einstellungen
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  {konversationBenachrichtigungen.length === 0 ? (
                    <div className="text-center py-6 text-muted-foreground">
                      <IconBell size={24} className="mx-auto mb-2 opacity-30" />
                      <p className="text-sm">Keine Benachrichtigungseinstellungen konfiguriert.</p>
                      <Button
                        variant="outline"
                        size="sm"
                        className="mt-3 gap-1.5"
                        onClick={() => setBenachrichtigungDialogOpen(true)}
                      >
                        <IconPlus size={14} />
                        Benachrichtigung anlegen
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {konversationBenachrichtigungen.map((b) => (
                        <div key={b.record_id} className="rounded-lg border p-3 space-y-2">
                          {/* P1-Kanäle */}
                          {b.fields.benachrichtigung_kanal_p1 &&
                            b.fields.benachrichtigung_kanal_p1.length > 0 && (
                              <div>
                                <p className="text-xs text-muted-foreground mb-1">P1 – Kanäle</p>
                                <div className="flex gap-1.5 flex-wrap">
                                  {b.fields.benachrichtigung_kanal_p1.map((k, i) => (
                                    <span
                                      key={i}
                                      className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700"
                                    >
                                      {k.label}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}
                          {/* P1-Frequenz */}
                          {b.fields.erinnerung_frequenz_p1 && (
                            <p className="text-xs text-muted-foreground">
                              P1 – Frequenz:{' '}
                              <span className="text-foreground font-medium">
                                {b.fields.erinnerung_frequenz_p1.label}
                              </span>
                            </p>
                          )}
                          {/* P2-Kanäle */}
                          {b.fields.benachrichtigung_kanal_p2 &&
                            b.fields.benachrichtigung_kanal_p2.length > 0 && (
                              <div>
                                <p className="text-xs text-muted-foreground mb-1">P2 – Kanäle</p>
                                <div className="flex gap-1.5 flex-wrap">
                                  {b.fields.benachrichtigung_kanal_p2.map((k, i) => (
                                    <span
                                      key={i}
                                      className="text-xs px-2 py-0.5 rounded-full bg-purple-100 text-purple-700"
                                    >
                                      {k.label}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}
                          {/* P2-Frequenz */}
                          {b.fields.erinnerung_frequenz_p2 && (
                            <p className="text-xs text-muted-foreground">
                              P2 – Frequenz:{' '}
                              <span className="text-foreground font-medium">
                                {b.fields.erinnerung_frequenz_p2.label}
                              </span>
                            </p>
                          )}
                          {/* Auto-Link-Erneuerung */}
                          {b.fields.auto_link_erneuerung !== undefined && (
                            <p className="text-xs text-muted-foreground">
                              Auto-Link-Erneuerung:{' '}
                              <span className="text-foreground font-medium">
                                {b.fields.auto_link_erneuerung ? 'Aktiviert' : 'Deaktiviert'}
                              </span>
                            </p>
                          )}
                        </div>
                      ))}
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-1.5"
                        onClick={() => setBenachrichtigungDialogOpen(true)}
                      >
                        <IconPlus size={14} />
                        Weitere Benachrichtigung
                      </Button>
                    </div>
                  )}
                  <BenachrichtigungDialog
                    open={benachrichtigungDialogOpen}
                    onClose={() => setBenachrichtigungDialogOpen(false)}
                    onSubmit={async (fields) => {
                      await LivingAppsService.createBenachrichtigungEntry(fields);
                      await fetchAll();
                    }}
                    defaultValues={{
                      benachrichtigung_konversation_ref: createRecordUrl(
                        APP_IDS.KONVERSATION,
                        selectedKonversationId!
                      ),
                    }}
                    konversationList={konversation}
                  />
                </CardContent>
              </Card>

              {/* Abschluss-Aktion */}
              <Card className="overflow-hidden w-full border-destructive/20 bg-destructive/5">
                <CardContent className="pt-4 pb-4">
                  <div className="flex gap-3">
                    <IconLock size={20} className="text-destructive shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-destructive">Konversation abschließen</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Diese Aktion markiert die Konversation als „Abgeschlossen". Der Status wird
                        dauerhaft geändert.
                      </p>
                      <Button
                        className="mt-3 gap-2 bg-destructive hover:bg-destructive/90 text-destructive-foreground"
                        disabled={closing}
                        onClick={handleCloseKonversation}
                      >
                        {closing ? (
                          'Wird abgeschlossen...'
                        ) : (
                          <>
                            <IconLock size={16} />
                            Konversation abschließen
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Navigation */}
              <div className="flex justify-between gap-3 pt-2">
                <Button variant="outline" onClick={() => setCurrentStep(3)}>
                  Zurück
                </Button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Fallback: Kein Konversation ausgewählt aber auf Schritt > 1 */}
      {currentStep > 1 && !selectedKonversation && (
        <div className="text-center py-16 text-muted-foreground">
          <IconUsers size={32} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm">Keine Konversation ausgewählt.</p>
          <Button variant="outline" size="sm" className="mt-3" onClick={() => setCurrentStep(1)}>
            Zurück zur Auswahl
          </Button>
        </div>
      )}
    </IntentWizardShell>
  );
}
