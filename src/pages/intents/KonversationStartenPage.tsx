import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { IntentWizardShell } from '@/components/IntentWizardShell';
import { EntitySelectStep } from '@/components/EntitySelectStep';
import { useDashboardData } from '@/hooks/useDashboardData';
import { LivingAppsService, createRecordUrl, extractRecordId } from '@/services/livingAppsService';
import { APP_IDS } from '@/types/app';
import type { Kontext, Konversation, Benachrichtigung, Link } from '@/types/app';
import { KontextDialog } from '@/components/dialogs/KontextDialog';
import { KonversationDialog } from '@/components/dialogs/KonversationDialog';
import { BenachrichtigungDialog } from '@/components/dialogs/BenachrichtigungDialog';
import { LinkDialog } from '@/components/dialogs/LinkDialog';
import { Button } from '@/components/ui/button';
import {
  IconFileText,
  IconCheck,
  IconLink,
  IconBell,
  IconUsers,
  IconPlus,
  IconRefresh,
} from '@tabler/icons-react';

const WIZARD_STEPS = [
  { label: 'Kontext' },
  { label: 'Konversation' },
  { label: 'Benachrichtigung' },
  { label: 'Links' },
  { label: 'Zusammenfassung' },
];

export default function KonversationStartenPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const { kontext, konversation, benachrichtigung, link, loading, error, fetchAll } = useDashboardData();

  // Wizard state
  const initialStep = (() => {
    const s = parseInt(searchParams.get('step') ?? '', 10);
    return s >= 1 && s <= 5 ? s : 1;
  })();
  const [currentStep, setCurrentStep] = useState(initialStep);

  // Step 1
  const [selectedKontextId, setSelectedKontextId] = useState<string | null>(
    searchParams.get('kontextId') ?? null
  );
  const [showKontextDialog, setShowKontextDialog] = useState(false);

  // Step 2
  const [showKonversationDialog, setShowKonversationDialog] = useState(false);
  const [createdKonversationId, setCreatedKonversationId] = useState<string | null>(null);

  // Step 3
  const [showBenachrichtigungDialog, setShowBenachrichtigungDialog] = useState(false);
  const [createdBenachrichtigungId, setCreatedBenachrichtigungId] = useState<string | null>(null);

  // Step 4
  const [showLinkDialog, setShowLinkDialog] = useState(false);
  const [createdLinkIds, setCreatedLinkIds] = useState<string[]>([]);

  // Auto-advance from step 1 if kontextId is in URL
  useEffect(() => {
    const urlKontextId = searchParams.get('kontextId');
    if (urlKontextId && currentStep === 1) {
      setSelectedKontextId(urlKontextId);
      setCurrentStep(2);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Derived data
  const createdKonversation: Konversation | undefined = createdKonversationId
    ? konversation.find(k => k.record_id === createdKonversationId)
    : undefined;

  const createdBenachrichtigung: Benachrichtigung | undefined = createdBenachrichtigungId
    ? benachrichtigung.find(b => b.record_id === createdBenachrichtigungId)
    : undefined;

  const createdLinks: Link[] = createdLinkIds
    .map(id => link.find(l => l.record_id === id))
    .filter((l): l is Link => l !== undefined);

  const selectedKontext: Kontext | undefined = selectedKontextId
    ? kontext.find(k => k.record_id === selectedKontextId)
    : undefined;

  function handleReset() {
    setCurrentStep(1);
    setSelectedKontextId(null);
    setCreatedKonversationId(null);
    setCreatedBenachrichtigungId(null);
    setCreatedLinkIds([]);
  }

  // Render step content
  function renderStep() {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-4">
            <div className="rounded-xl border bg-card p-5 overflow-hidden">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <IconFileText size={16} className="text-primary" />
                </div>
                <h2 className="font-semibold text-base">Kontext auswählen</h2>
              </div>
              <p className="text-sm text-muted-foreground mb-4 ml-10">
                Wähle den thematischen Rahmen für die neue Konversation.
              </p>
              <EntitySelectStep
                items={kontext.map(k => ({
                  id: k.record_id,
                  title: k.fields.kontext_bezeichnung ?? k.record_id,
                  subtitle: k.fields.kontext_typ?.label,
                  status: k.fields.kontext_typ
                    ? { key: k.fields.kontext_typ.key, label: k.fields.kontext_typ.label }
                    : undefined,
                }))}
                onSelect={(id) => {
                  setSelectedKontextId(id);
                  setCurrentStep(2);
                }}
                searchPlaceholder="Kontext suchen..."
                emptyIcon={<IconFileText size={32} />}
                emptyText="Noch kein Kontext vorhanden. Erstelle einen neuen."
                createLabel="Neuen Kontext anlegen"
                onCreateNew={() => setShowKontextDialog(true)}
                createDialog={
                  <KontextDialog
                    open={showKontextDialog}
                    onClose={() => setShowKontextDialog(false)}
                    onSubmit={async (fields) => {
                      const result = await LivingAppsService.createKontextEntry(fields);
                      await fetchAll();
                      // Auto-select newly created kontext
                      const newId = result?.id ?? extractRecordId(result?.url ?? '');
                      if (newId) {
                        setSelectedKontextId(newId);
                        setCurrentStep(2);
                      }
                    }}
                  />
                }
              />
            </div>
          </div>
        );

      case 2: {
        const konversationenFuerKontext = createdKonversationId
          ? konversation.filter(k => {
              const refId = extractRecordId(k.fields.konversation_kontext_ref);
              return refId === selectedKontextId;
            })
          : [];
        return (
          <div className="space-y-4">
            {/* Kontext summary */}
            {selectedKontext && (
              <div className="rounded-xl border bg-muted/30 p-4 flex items-start gap-3 overflow-hidden">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                  <IconFileText size={15} className="text-primary" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Gewählter Kontext</p>
                  <p className="font-medium text-sm truncate">
                    {selectedKontext.fields.kontext_bezeichnung ?? selectedKontext.record_id}
                  </p>
                  {selectedKontext.fields.kontext_typ && (
                    <p className="text-xs text-muted-foreground">{selectedKontext.fields.kontext_typ.label}</p>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="shrink-0 text-xs"
                  onClick={() => { setCreatedKonversationId(null); setCurrentStep(1); }}
                >
                  Andern
                </Button>
              </div>
            )}

            <div className="rounded-xl border bg-card p-5 overflow-hidden">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <IconUsers size={16} className="text-primary" />
                </div>
                <h2 className="font-semibold text-base">Konversation anlegen</h2>
              </div>
              <p className="text-sm text-muted-foreground mb-4 ml-10">
                Konfiguriere beide Parteien und starte die anonyme Konversation.
              </p>

              {createdKonversationId && createdKonversation ? (
                <div className="space-y-4">
                  <div className="rounded-lg border border-green-200 bg-green-50 dark:bg-green-950/20 dark:border-green-900 p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center shrink-0">
                        <IconCheck size={14} className="text-white" stroke={2.5} />
                      </div>
                      <span className="font-medium text-sm text-green-800 dark:text-green-400">
                        Konversation erfolgreich angelegt
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="rounded-lg bg-white dark:bg-background border p-3">
                        <p className="text-xs font-medium text-muted-foreground mb-1">Partei 1</p>
                        <p className="text-sm font-medium truncate">
                          {[createdKonversation.fields.p1_vorname, createdKonversation.fields.p1_nachname].filter(Boolean).join(' ') || '—'}
                        </p>
                        {createdKonversation.fields.p1_rolle && (
                          <p className="text-xs text-muted-foreground">{createdKonversation.fields.p1_rolle.label}</p>
                        )}
                        {createdKonversation.fields.p1_kanal && (
                          <p className="text-xs text-muted-foreground">Kanal: {createdKonversation.fields.p1_kanal.label}</p>
                        )}
                      </div>
                      <div className="rounded-lg bg-white dark:bg-background border p-3">
                        <p className="text-xs font-medium text-muted-foreground mb-1">Partei 2</p>
                        <p className="text-sm font-medium truncate">
                          {[createdKonversation.fields.p2_vorname, createdKonversation.fields.p2_nachname].filter(Boolean).join(' ') || '—'}
                        </p>
                        {createdKonversation.fields.p2_rolle && (
                          <p className="text-xs text-muted-foreground">{createdKonversation.fields.p2_rolle.label}</p>
                        )}
                        {createdKonversation.fields.p2_kanal && (
                          <p className="text-xs text-muted-foreground">Kanal: {createdKonversation.fields.p2_kanal.label}</p>
                        )}
                      </div>
                    </div>
                  </div>
                  <Button className="w-full" onClick={() => setCurrentStep(3)}>
                    Weiter zu Benachrichtigungen
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {/* Show any existing konversations for this kontext */}
                  {konversationenFuerKontext.length > 0 && (
                    <div className="rounded-lg border bg-muted/20 p-3 space-y-2">
                      <p className="text-xs font-medium text-muted-foreground">
                        Vorhandene Konversationen zu diesem Kontext:
                      </p>
                      {konversationenFuerKontext.slice(0, 3).map(k => (
                        <div key={k.record_id} className="text-sm text-muted-foreground pl-2 border-l-2 border-muted">
                          {[k.fields.p1_vorname, k.fields.p1_nachname].filter(Boolean).join(' ') || '—'}
                          {' '}&harr;{' '}
                          {[k.fields.p2_vorname, k.fields.p2_nachname].filter(Boolean).join(' ') || '—'}
                        </div>
                      ))}
                    </div>
                  )}
                  <Button
                    className="w-full gap-2"
                    onClick={() => setShowKonversationDialog(true)}
                  >
                    <IconPlus size={16} />
                    Neue Konversation anlegen
                  </Button>
                </div>
              )}
            </div>

            <KonversationDialog
              open={showKonversationDialog}
              onClose={() => setShowKonversationDialog(false)}
              onSubmit={async (fields) => {
                const result = await LivingAppsService.createKonversationEntry({
                  ...fields,
                  konversation_kontext_ref: selectedKontextId
                    ? createRecordUrl(APP_IDS.KONTEXT, selectedKontextId)
                    : fields.konversation_kontext_ref,
                });
                await fetchAll();
                const newId = result?.id ?? extractRecordId(result?.url ?? '');
                if (newId) {
                  setCreatedKonversationId(newId);
                }
              }}
              kontextList={kontext}
              defaultValues={
                selectedKontextId
                  ? { konversation_kontext_ref: createRecordUrl(APP_IDS.KONTEXT, selectedKontextId) }
                  : undefined
              }
            />
          </div>
        );
      }

      case 3:
        return (
          <div className="space-y-4">
            {/* Konversation summary */}
            {createdKonversation && (
              <div className="rounded-xl border bg-muted/30 p-4 overflow-hidden">
                <p className="text-xs text-muted-foreground mb-2">Konversation</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">P1</p>
                    <p className="text-sm font-medium truncate">
                      {[createdKonversation.fields.p1_vorname, createdKonversation.fields.p1_nachname].filter(Boolean).join(' ') || '—'}
                    </p>
                    {createdKonversation.fields.p1_kanal && (
                      <p className="text-xs text-muted-foreground">{createdKonversation.fields.p1_kanal.label}</p>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">P2</p>
                    <p className="text-sm font-medium truncate">
                      {[createdKonversation.fields.p2_vorname, createdKonversation.fields.p2_nachname].filter(Boolean).join(' ') || '—'}
                    </p>
                    {createdKonversation.fields.p2_kanal && (
                      <p className="text-xs text-muted-foreground">{createdKonversation.fields.p2_kanal.label}</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="rounded-xl border bg-card p-5 overflow-hidden">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <IconBell size={16} className="text-primary" />
                </div>
                <h2 className="font-semibold text-base">Benachrichtigungen einrichten</h2>
              </div>
              <p className="text-sm text-muted-foreground mb-4 ml-10">
                Lege fest, wie und wie oft beide Parteien benachrichtigt werden.
              </p>

              {createdBenachrichtigungId && createdBenachrichtigung ? (
                <div className="space-y-4">
                  <div className="rounded-lg border border-green-200 bg-green-50 dark:bg-green-950/20 dark:border-green-900 p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center shrink-0">
                        <IconCheck size={14} className="text-white" stroke={2.5} />
                      </div>
                      <span className="font-medium text-sm text-green-800 dark:text-green-400">
                        Benachrichtigung konfiguriert
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-xs font-medium text-muted-foreground mb-0.5">P1-Frequenz</p>
                        <p>{createdBenachrichtigung.fields.erinnerung_frequenz_p1?.label ?? '—'}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-muted-foreground mb-0.5">P2-Frequenz</p>
                        <p>{createdBenachrichtigung.fields.erinnerung_frequenz_p2?.label ?? '—'}</p>
                      </div>
                      {createdBenachrichtigung.fields.auto_link_erneuerung && (
                        <div className="sm:col-span-2">
                          <p className="text-xs font-medium text-muted-foreground mb-0.5">Auto-Link-Erneuerung</p>
                          <p>
                            Alle{' '}
                            {createdBenachrichtigung.fields.link_erneuerung_tage ?? '?'} Tage
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                  <Button className="w-full" onClick={() => setCurrentStep(4)}>
                    Weiter zu Links
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground">
                    Konfiguriere Benachrichtigungskanale und Erinnerungsfrequenzen fur beide Parteien.
                  </p>
                  <Button
                    className="w-full gap-2"
                    onClick={() => setShowBenachrichtigungDialog(true)}
                    disabled={!createdKonversationId}
                  >
                    <IconBell size={16} />
                    Benachrichtigung konfigurieren
                  </Button>
                  <Button
                    variant="ghost"
                    className="w-full text-muted-foreground"
                    onClick={() => setCurrentStep(4)}
                  >
                    Uberspringen
                  </Button>
                </div>
              )}
            </div>

            <BenachrichtigungDialog
              open={showBenachrichtigungDialog}
              onClose={() => setShowBenachrichtigungDialog(false)}
              onSubmit={async (fields) => {
                const result = await LivingAppsService.createBenachrichtigungEntry({
                  ...fields,
                  benachrichtigung_konversation_ref: createdKonversationId
                    ? createRecordUrl(APP_IDS.KONVERSATION, createdKonversationId)
                    : fields.benachrichtigung_konversation_ref,
                });
                await fetchAll();
                const newId = result?.id ?? extractRecordId(result?.url ?? '');
                if (newId) {
                  setCreatedBenachrichtigungId(newId);
                }
              }}
              konversationList={konversation}
              defaultValues={
                createdKonversationId
                  ? { benachrichtigung_konversation_ref: createRecordUrl(APP_IDS.KONVERSATION, createdKonversationId) }
                  : undefined
              }
            />
          </div>
        );

      case 4:
        return (
          <div className="space-y-4">
            {/* Links header card */}
            <div className="rounded-xl border bg-card p-5 overflow-hidden">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <IconLink size={16} className="text-primary" />
                </div>
                <h2 className="font-semibold text-base">Zugangslinks generieren</h2>
              </div>
              <p className="text-sm text-muted-foreground mb-4 ml-10">
                Erstelle sichere Zugangslinks fur eine oder beide Parteien.
              </p>

              {/* Live counter */}
              <div className="flex items-center gap-2 mb-4">
                <div className="rounded-lg bg-primary/10 px-3 py-1.5">
                  <span className="text-sm font-semibold text-primary">
                    {createdLinkIds.length} Link{createdLinkIds.length !== 1 ? 's' : ''} erstellt
                  </span>
                </div>
              </div>

              {/* Created links */}
              {createdLinks.length > 0 && (
                <div className="space-y-2 mb-4">
                  {createdLinks.map((l, idx) => (
                    <div
                      key={l.record_id}
                      className="rounded-lg border bg-muted/20 p-3 overflow-hidden"
                    >
                      <div className="flex items-start gap-2">
                        <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center shrink-0 mt-0.5">
                          <IconCheck size={12} className="text-white" stroke={2.5} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium">Link {idx + 1}</p>
                          {l.fields.link_token && (
                            <p className="text-xs text-muted-foreground font-mono truncate mt-0.5">
                              Token: {l.fields.link_token}
                            </p>
                          )}
                          <div className="flex gap-3 mt-1 text-xs text-muted-foreground flex-wrap">
                            {l.fields.link_gueltig_von && (
                              <span>Von: {l.fields.link_gueltig_von.replace('T', ' ').slice(0, 16)}</span>
                            )}
                            {l.fields.link_gueltig_bis && (
                              <span>Bis: {l.fields.link_gueltig_bis.replace('T', ' ').slice(0, 16)}</span>
                            )}
                            {l.fields.link_status && (
                              <span
                                className="px-1.5 py-0.5 rounded-full bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 font-medium"
                              >
                                {l.fields.link_status.label}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-2">
                <Button
                  variant={createdLinkIds.length > 0 ? 'outline' : 'default'}
                  className="w-full gap-2"
                  onClick={() => setShowLinkDialog(true)}
                  disabled={!createdKonversationId}
                >
                  <IconPlus size={16} />
                  Zugangslink erstellen
                </Button>

                {createdLinkIds.length > 0 && (
                  <Button className="w-full" onClick={() => setCurrentStep(5)}>
                    Abschliessen
                  </Button>
                )}

                {createdLinkIds.length === 0 && (
                  <Button
                    variant="ghost"
                    className="w-full text-muted-foreground"
                    onClick={() => setCurrentStep(5)}
                  >
                    Ohne Links fortfahren
                  </Button>
                )}
              </div>
            </div>

            <LinkDialog
              open={showLinkDialog}
              onClose={() => setShowLinkDialog(false)}
              onSubmit={async (fields) => {
                const result = await LivingAppsService.createLinkEntry({
                  ...fields,
                  link_konversation_ref: createdKonversationId
                    ? createRecordUrl(APP_IDS.KONVERSATION, createdKonversationId)
                    : fields.link_konversation_ref,
                });
                await fetchAll();
                const newId = result?.id ?? extractRecordId(result?.url ?? '');
                if (newId) {
                  setCreatedLinkIds(prev => [...prev, newId]);
                }
              }}
              konversationList={konversation}
              defaultValues={
                createdKonversationId
                  ? { link_konversation_ref: createRecordUrl(APP_IDS.KONVERSATION, createdKonversationId) }
                  : undefined
              }
            />
          </div>
        );

      case 5:
        return (
          <div className="space-y-4">
            {/* Success banner */}
            <div className="rounded-xl border border-green-200 bg-green-50 dark:bg-green-950/20 dark:border-green-900 p-6 text-center overflow-hidden">
              <div className="w-14 h-14 rounded-full bg-green-500 flex items-center justify-center mx-auto mb-3">
                <IconCheck size={28} className="text-white" stroke={2.5} />
              </div>
              <h2 className="text-lg font-bold text-green-800 dark:text-green-400 mb-1">
                Konversation erfolgreich gestartet!
              </h2>
              <p className="text-sm text-green-700 dark:text-green-500">
                Alle Schritte sind abgeschlossen. Die Konversation ist bereit.
              </p>
            </div>

            {/* Summary card */}
            <div className="rounded-xl border bg-card p-5 overflow-hidden space-y-4">
              <h3 className="font-semibold text-sm">Zusammenfassung</h3>

              {/* Kontext */}
              <div className="flex items-start gap-3 pb-4 border-b">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                  <IconFileText size={15} className="text-primary" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Kontext</p>
                  <p className="text-sm font-medium truncate">
                    {selectedKontext?.fields.kontext_bezeichnung ?? selectedKontextId ?? '—'}
                  </p>
                  {selectedKontext?.fields.kontext_typ && (
                    <p className="text-xs text-muted-foreground">{selectedKontext.fields.kontext_typ.label}</p>
                  )}
                </div>
              </div>

              {/* Konversation */}
              {createdKonversation && (
                <div className="flex items-start gap-3 pb-4 border-b">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                    <IconUsers size={15} className="text-primary" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-muted-foreground">Konversation</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-1">
                      <div>
                        <p className="text-xs text-muted-foreground">Partei 1</p>
                        <p className="text-sm font-medium truncate">
                          {[createdKonversation.fields.p1_vorname, createdKonversation.fields.p1_nachname].filter(Boolean).join(' ') || '—'}
                        </p>
                        {createdKonversation.fields.p1_rolle && (
                          <p className="text-xs text-muted-foreground">{createdKonversation.fields.p1_rolle.label}</p>
                        )}
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Partei 2</p>
                        <p className="text-sm font-medium truncate">
                          {[createdKonversation.fields.p2_vorname, createdKonversation.fields.p2_nachname].filter(Boolean).join(' ') || '—'}
                        </p>
                        {createdKonversation.fields.p2_rolle && (
                          <p className="text-xs text-muted-foreground">{createdKonversation.fields.p2_rolle.label}</p>
                        )}
                      </div>
                    </div>
                    {createdKonversation.fields.konversation_status && (
                      <span className="inline-block mt-1 text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 font-medium">
                        {createdKonversation.fields.konversation_status.label}
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Benachrichtigung */}
              <div className="flex items-start gap-3 pb-4 border-b">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                  <IconBell size={15} className="text-primary" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Benachrichtigung</p>
                  {createdBenachrichtigungId && createdBenachrichtigung ? (
                    <div>
                      <p className="text-sm font-medium text-green-700 dark:text-green-400">Konfiguriert</p>
                      <p className="text-xs text-muted-foreground">
                        P1: {createdBenachrichtigung.fields.erinnerung_frequenz_p1?.label ?? '—'} &bull;{' '}
                        P2: {createdBenachrichtigung.fields.erinnerung_frequenz_p2?.label ?? '—'}
                      </p>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">Nicht konfiguriert</p>
                  )}
                </div>
              </div>

              {/* Links */}
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                  <IconLink size={15} className="text-primary" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Zugangslinks</p>
                  <p className="text-sm font-medium">
                    {createdLinkIds.length} Link{createdLinkIds.length !== 1 ? 's' : ''} erstellt
                  </p>
                  {createdLinks.map((l, idx) => l.fields.link_token && (
                    <p key={l.record_id} className="text-xs text-muted-foreground font-mono truncate">
                      {idx + 1}. {l.fields.link_token}
                    </p>
                  ))}
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Button
                variant="outline"
                className="w-full gap-2"
                onClick={handleReset}
              >
                <IconRefresh size={16} />
                Neue Konversation starten
              </Button>
              <Button
                className="w-full gap-2"
                onClick={() => navigate('/konversation')}
              >
                <IconUsers size={16} />
                Zur Ubersicht
              </Button>
            </div>
          </div>
        );

      default:
        return null;
    }
  }

  return (
    <IntentWizardShell
      title="Neue Konversation starten"
      subtitle="Richte eine anonyme Konversation zwischen zwei Parteien ein."
      steps={WIZARD_STEPS}
      currentStep={currentStep}
      onStepChange={setCurrentStep}
      loading={loading}
      error={error}
      onRetry={fetchAll}
    >
      {renderStep()}
    </IntentWizardShell>
  );
}
