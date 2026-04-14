import type { EnrichedBenachrichtigung, EnrichedKommunikationStarten, EnrichedKonversation, EnrichedLink, EnrichedNachricht } from '@/types/enriched';
import type { Benachrichtigung, KommunikationStarten, Kontext, Konversation, Link, Nachricht } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function resolveDisplay(url: unknown, map: Map<string, any>, ...fields: string[]): string {
  if (!url) return '';
  const id = extractRecordId(url);
  if (!id) return '';
  const r = map.get(id);
  if (!r) return '';
  return fields.map(f => String(r.fields[f] ?? '')).join(' ').trim();
}

interface KonversationMaps {
  kontextMap: Map<string, Kontext>;
}

export function enrichKonversation(
  konversation: Konversation[],
  maps: KonversationMaps
): EnrichedKonversation[] {
  return konversation.map(r => ({
    ...r,
    konversation_kontext_refName: resolveDisplay(r.fields.konversation_kontext_ref, maps.kontextMap, 'kontext_id'),
  }));
}

interface BenachrichtigungMaps {
  konversationMap: Map<string, Konversation>;
}

export function enrichBenachrichtigung(
  benachrichtigung: Benachrichtigung[],
  maps: BenachrichtigungMaps
): EnrichedBenachrichtigung[] {
  return benachrichtigung.map(r => ({
    ...r,
    benachrichtigung_konversation_refName: resolveDisplay(r.fields.benachrichtigung_konversation_ref, maps.konversationMap, 'p1_vorname'),
  }));
}

interface LinkMaps {
  konversationMap: Map<string, Konversation>;
}

export function enrichLink(
  link: Link[],
  maps: LinkMaps
): EnrichedLink[] {
  return link.map(r => ({
    ...r,
    link_konversation_refName: resolveDisplay(r.fields.link_konversation_ref, maps.konversationMap, 'p1_vorname'),
  }));
}

interface NachrichtMaps {
  konversationMap: Map<string, Konversation>;
}

export function enrichNachricht(
  nachricht: Nachricht[],
  maps: NachrichtMaps
): EnrichedNachricht[] {
  return nachricht.map(r => ({
    ...r,
    nachricht_konversation_refName: resolveDisplay(r.fields.nachricht_konversation_ref, maps.konversationMap, 'p1_vorname'),
  }));
}

interface KommunikationStartenMaps {
  kontextMap: Map<string, Kontext>;
}

export function enrichKommunikationStarten(
  kommunikationStarten: KommunikationStarten[],
  maps: KommunikationStartenMaps
): EnrichedKommunikationStarten[] {
  return kommunikationStarten.map(r => ({
    ...r,
    start_kontext_refName: resolveDisplay(r.fields.start_kontext_ref, maps.kontextMap, 'kontext_id'),
  }));
}
