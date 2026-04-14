import { useState, useEffect, useMemo, useCallback } from 'react';
import type { Kontext, Konversation, Benachrichtigung, Link, Nachricht, KommunikationStarten } from '@/types/app';
import { LivingAppsService } from '@/services/livingAppsService';

export function useDashboardData() {
  const [kontext, setKontext] = useState<Kontext[]>([]);
  const [konversation, setKonversation] = useState<Konversation[]>([]);
  const [benachrichtigung, setBenachrichtigung] = useState<Benachrichtigung[]>([]);
  const [link, setLink] = useState<Link[]>([]);
  const [nachricht, setNachricht] = useState<Nachricht[]>([]);
  const [kommunikationStarten, setKommunikationStarten] = useState<KommunikationStarten[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchAll = useCallback(async () => {
    setError(null);
    try {
      const [kontextData, konversationData, benachrichtigungData, linkData, nachrichtData, kommunikationStartenData] = await Promise.all([
        LivingAppsService.getKontext(),
        LivingAppsService.getKonversation(),
        LivingAppsService.getBenachrichtigung(),
        LivingAppsService.getLink(),
        LivingAppsService.getNachricht(),
        LivingAppsService.getKommunikationStarten(),
      ]);
      setKontext(kontextData);
      setKonversation(konversationData);
      setBenachrichtigung(benachrichtigungData);
      setLink(linkData);
      setNachricht(nachrichtData);
      setKommunikationStarten(kommunikationStartenData);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Fehler beim Laden der Daten'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // Silent background refresh (no loading state change → no flicker)
  useEffect(() => {
    async function silentRefresh() {
      try {
        const [kontextData, konversationData, benachrichtigungData, linkData, nachrichtData, kommunikationStartenData] = await Promise.all([
          LivingAppsService.getKontext(),
          LivingAppsService.getKonversation(),
          LivingAppsService.getBenachrichtigung(),
          LivingAppsService.getLink(),
          LivingAppsService.getNachricht(),
          LivingAppsService.getKommunikationStarten(),
        ]);
        setKontext(kontextData);
        setKonversation(konversationData);
        setBenachrichtigung(benachrichtigungData);
        setLink(linkData);
        setNachricht(nachrichtData);
        setKommunikationStarten(kommunikationStartenData);
      } catch {
        // silently ignore — stale data is better than no data
      }
    }
    function handleRefresh() { void silentRefresh(); }
    window.addEventListener('dashboard-refresh', handleRefresh);
    return () => window.removeEventListener('dashboard-refresh', handleRefresh);
  }, []);

  const kontextMap = useMemo(() => {
    const m = new Map<string, Kontext>();
    kontext.forEach(r => m.set(r.record_id, r));
    return m;
  }, [kontext]);

  const konversationMap = useMemo(() => {
    const m = new Map<string, Konversation>();
    konversation.forEach(r => m.set(r.record_id, r));
    return m;
  }, [konversation]);

  return { kontext, setKontext, konversation, setKonversation, benachrichtigung, setBenachrichtigung, link, setLink, nachricht, setNachricht, kommunikationStarten, setKommunikationStarten, loading, error, fetchAll, kontextMap, konversationMap };
}