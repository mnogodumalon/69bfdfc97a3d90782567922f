// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export type LookupValue = { key: string; label: string };
export type GeoLocation = { lat: number; long: number; info?: string };

export interface Kontext {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    kontext_id?: string;
    kontext_typ?: LookupValue;
    kontext_bezeichnung?: string;
    kontext_beschreibung?: string;
    kontext_erstellt_am?: string; // Format: YYYY-MM-DD oder ISO String
    kontext_referenz_url?: string;
  };
}

export interface Konversation {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    konversation_kontext_ref?: string; // applookup -> URL zu 'Kontext' Record
    konversation_status?: LookupValue;
    konversation_ablaufdatum?: string; // Format: YYYY-MM-DD oder ISO String
    p1_vorname?: string;
    p1_nachname?: string;
    p1_email?: string;
    p1_telefon?: string;
    p1_rolle?: LookupValue;
    p1_anonymisierung?: LookupValue;
    p1_kanal?: LookupValue;
    p2_vorname?: string;
    p2_nachname?: string;
    p2_email?: string;
    p2_telefon?: string;
    p2_rolle?: LookupValue;
    p2_anonymisierung?: LookupValue;
    p2_kanal?: LookupValue;
  };
}

export interface Benachrichtigung {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    benachrichtigung_konversation_ref?: string; // applookup -> URL zu 'Konversation' Record
    benachrichtigung_kanal_p1?: LookupValue[];
    erinnerung_frequenz_p1?: LookupValue;
    erinnerung_bedingung_p1?: string;
    benachrichtigung_kanal_p2?: LookupValue[];
    erinnerung_frequenz_p2?: LookupValue;
    erinnerung_bedingung_p2?: string;
    auto_link_erneuerung?: boolean;
    link_erneuerung_tage?: number;
    link_erneuerung_bedingung?: string;
  };
}

export interface Link {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    link_konversation_ref?: string; // applookup -> URL zu 'Konversation' Record
    link_token?: string;
    link_gueltig_von?: string; // Format: YYYY-MM-DD oder ISO String
    link_gueltig_bis?: string; // Format: YYYY-MM-DD oder ISO String
    link_status?: LookupValue;
    link_geoeffnet_am?: string; // Format: YYYY-MM-DD oder ISO String
    link_geraet_typ?: LookupValue;
    link_nutzungshistorie?: string;
  };
}

export interface Nachricht {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    nachricht_konversation_ref?: string; // applookup -> URL zu 'Konversation' Record
    nachricht_sender_id?: string;
    nachricht_sender_typ?: LookupValue;
    nachricht_zeitstempel?: string; // Format: YYYY-MM-DD oder ISO String
    nachricht_inhalt?: string;
    nachricht_anhang?: string;
    nachricht_status?: LookupValue;
    nachricht_hash?: string;
  };
}

export interface KommunikationStarten {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    start_kontext_ref?: string; // applookup -> URL zu 'Kontext' Record
    start_ablaufdatum?: string; // Format: YYYY-MM-DD oder ISO String
    start_p1_vorname?: string;
    start_p1_nachname?: string;
    start_p1_email?: string;
    start_p1_telefon?: string;
    start_p1_rolle?: LookupValue;
    start_p1_anonymisierung?: LookupValue;
    start_p1_kanal?: LookupValue[];
    start_p2_vorname?: string;
    start_p2_nachname?: string;
    start_p2_email?: string;
    start_p2_telefon?: string;
    start_p2_rolle?: LookupValue;
    start_p2_anonymisierung?: LookupValue;
    start_p2_kanal?: LookupValue[];
    start_auto_erneuerung?: boolean;
    start_erneuerung_tage?: number;
  };
}

export const APP_IDS = {
  KONTEXT: '69bfdf94bc2b124a7d1f7cc0',
  KONVERSATION: '69bfdf9a95cc2649e0018089',
  BENACHRICHTIGUNG: '69bfdf9b06160e8ab0c8780a',
  LINK: '69bfdf9c94e05a355d495057',
  NACHRICHT: '69bfdf9d966ff044b68ef85b',
  KOMMUNIKATION_STARTEN: '69bfdf9d8750c6e83edf6dc5',
} as const;


export const LOOKUP_OPTIONS: Record<string, Record<string, {key: string, label: string}[]>> = {
  'kontext': {
    kontext_typ: [{ key: "wohnungsangebot", label: "Wohnungsangebot" }, { key: "reparaturfall", label: "Reparaturfall" }, { key: "beschaffungsvorgang", label: "Beschaffungsvorgang" }, { key: "vertragsangelegenheit", label: "Vertragsangelegenheit" }, { key: "beschwerdefall", label: "Beschwerdefall" }, { key: "anfrage", label: "Anfrage" }, { key: "sonstiges", label: "Sonstiges" }],
  },
  'konversation': {
    konversation_status: [{ key: "aktiv", label: "Aktiv" }, { key: "abgeschlossen", label: "Abgeschlossen" }, { key: "abgelaufen", label: "Abgelaufen" }],
    p1_rolle: [{ key: "vermieter", label: "Vermieter" }, { key: "mieter", label: "Mieter" }, { key: "kaeufer", label: "Käufer" }, { key: "verkaeufer", label: "Verkäufer" }, { key: "auftraggeber", label: "Auftraggeber" }, { key: "auftragnehmer", label: "Auftragnehmer" }, { key: "sachbearbeiter", label: "Sachbearbeiter" }, { key: "sonstiges", label: "Sonstiges" }],
    p1_anonymisierung: [{ key: "klar", label: "Klar (vollständige Identität)" }, { key: "pseudonymisiert", label: "Pseudonymisiert" }, { key: "anonym", label: "Anonym" }],
    p1_kanal: [{ key: "email", label: "E-Mail" }, { key: "sms", label: "SMS" }, { key: "push", label: "Push-Benachrichtigung" }, { key: "telefon", label: "Telefon" }, { key: "post", label: "Post" }],
    p2_rolle: [{ key: "vermieter", label: "Vermieter" }, { key: "mieter", label: "Mieter" }, { key: "kaeufer", label: "Käufer" }, { key: "verkaeufer", label: "Verkäufer" }, { key: "auftraggeber", label: "Auftraggeber" }, { key: "auftragnehmer", label: "Auftragnehmer" }, { key: "sachbearbeiter", label: "Sachbearbeiter" }, { key: "sonstiges", label: "Sonstiges" }],
    p2_anonymisierung: [{ key: "klar", label: "Klar (vollständige Identität)" }, { key: "pseudonymisiert", label: "Pseudonymisiert" }, { key: "anonym", label: "Anonym" }],
    p2_kanal: [{ key: "email", label: "E-Mail" }, { key: "sms", label: "SMS" }, { key: "push", label: "Push-Benachrichtigung" }, { key: "telefon", label: "Telefon" }, { key: "post", label: "Post" }],
  },
  'benachrichtigung': {
    benachrichtigung_kanal_p1: [{ key: "email", label: "E-Mail" }, { key: "sms", label: "SMS" }, { key: "push", label: "Push-Benachrichtigung" }, { key: "telefon", label: "Telefon" }],
    erinnerung_frequenz_p1: [{ key: "keine", label: "Keine Erinnerung" }, { key: "taeglich", label: "Täglich" }, { key: "alle_2_tage", label: "Alle 2 Tage" }, { key: "woechentlich", label: "Wöchentlich" }, { key: "bei_nachricht", label: "Nur bei neuer Nachricht" }],
    benachrichtigung_kanal_p2: [{ key: "email", label: "E-Mail" }, { key: "sms", label: "SMS" }, { key: "push", label: "Push-Benachrichtigung" }, { key: "telefon", label: "Telefon" }],
    erinnerung_frequenz_p2: [{ key: "keine", label: "Keine Erinnerung" }, { key: "taeglich", label: "Täglich" }, { key: "alle_2_tage", label: "Alle 2 Tage" }, { key: "woechentlich", label: "Wöchentlich" }, { key: "bei_nachricht", label: "Nur bei neuer Nachricht" }],
  },
  'link': {
    link_status: [{ key: "aktiv", label: "Aktiv" }, { key: "abgelaufen", label: "Abgelaufen" }, { key: "eingeloest", label: "Eingelöst" }],
    link_geraet_typ: [{ key: "desktop", label: "Desktop" }, { key: "smartphone", label: "Smartphone" }, { key: "tablet", label: "Tablet" }, { key: "unbekannt", label: "Unbekannt" }],
  },
  'nachricht': {
    nachricht_sender_typ: [{ key: "klar", label: "Klar (vollständige Identität)" }, { key: "pseudonymisiert", label: "Pseudonymisiert" }],
    nachricht_status: [{ key: "gesendet", label: "Gesendet" }, { key: "zugestellt", label: "Zugestellt" }, { key: "gelesen", label: "Gelesen" }],
  },
  'kommunikation_starten': {
    start_p1_rolle: [{ key: "vermieter", label: "Vermieter" }, { key: "mieter", label: "Mieter" }, { key: "kaeufer", label: "Käufer" }, { key: "verkaeufer", label: "Verkäufer" }, { key: "auftraggeber", label: "Auftraggeber" }, { key: "auftragnehmer", label: "Auftragnehmer" }, { key: "sachbearbeiter", label: "Sachbearbeiter" }, { key: "sonstiges", label: "Sonstiges" }],
    start_p1_anonymisierung: [{ key: "klar", label: "Klar" }, { key: "pseudonymisiert", label: "Pseudonymisiert" }, { key: "anonym", label: "Anonym" }],
    start_p1_kanal: [{ key: "email", label: "E-Mail" }, { key: "sms", label: "SMS" }, { key: "push", label: "Push-Benachrichtigung" }, { key: "telefon", label: "Telefon" }],
    start_p2_rolle: [{ key: "vermieter", label: "Vermieter" }, { key: "mieter", label: "Mieter" }, { key: "kaeufer", label: "Käufer" }, { key: "verkaeufer", label: "Verkäufer" }, { key: "auftraggeber", label: "Auftraggeber" }, { key: "auftragnehmer", label: "Auftragnehmer" }, { key: "sachbearbeiter", label: "Sachbearbeiter" }, { key: "sonstiges", label: "Sonstiges" }],
    start_p2_anonymisierung: [{ key: "klar", label: "Klar" }, { key: "pseudonymisiert", label: "Pseudonymisiert" }, { key: "anonym", label: "Anonym" }],
    start_p2_kanal: [{ key: "email", label: "E-Mail" }, { key: "sms", label: "SMS" }, { key: "push", label: "Push-Benachrichtigung" }, { key: "telefon", label: "Telefon" }],
  },
};

export const FIELD_TYPES: Record<string, Record<string, string>> = {
  'kontext': {
    'kontext_id': 'string/text',
    'kontext_typ': 'lookup/select',
    'kontext_bezeichnung': 'string/text',
    'kontext_beschreibung': 'string/textarea',
    'kontext_erstellt_am': 'date/datetimeminute',
    'kontext_referenz_url': 'string/url',
  },
  'konversation': {
    'konversation_kontext_ref': 'applookup/select',
    'konversation_status': 'lookup/radio',
    'konversation_ablaufdatum': 'date/datetimeminute',
    'p1_vorname': 'string/text',
    'p1_nachname': 'string/text',
    'p1_email': 'string/email',
    'p1_telefon': 'string/tel',
    'p1_rolle': 'lookup/select',
    'p1_anonymisierung': 'lookup/radio',
    'p1_kanal': 'lookup/select',
    'p2_vorname': 'string/text',
    'p2_nachname': 'string/text',
    'p2_email': 'string/email',
    'p2_telefon': 'string/tel',
    'p2_rolle': 'lookup/select',
    'p2_anonymisierung': 'lookup/radio',
    'p2_kanal': 'lookup/select',
  },
  'benachrichtigung': {
    'benachrichtigung_konversation_ref': 'applookup/select',
    'benachrichtigung_kanal_p1': 'multiplelookup/checkbox',
    'erinnerung_frequenz_p1': 'lookup/select',
    'erinnerung_bedingung_p1': 'string/textarea',
    'benachrichtigung_kanal_p2': 'multiplelookup/checkbox',
    'erinnerung_frequenz_p2': 'lookup/select',
    'erinnerung_bedingung_p2': 'string/textarea',
    'auto_link_erneuerung': 'bool',
    'link_erneuerung_tage': 'number',
    'link_erneuerung_bedingung': 'string/textarea',
  },
  'link': {
    'link_konversation_ref': 'applookup/select',
    'link_token': 'string/text',
    'link_gueltig_von': 'date/datetimeminute',
    'link_gueltig_bis': 'date/datetimeminute',
    'link_status': 'lookup/radio',
    'link_geoeffnet_am': 'date/datetimeminute',
    'link_geraet_typ': 'lookup/select',
    'link_nutzungshistorie': 'string/textarea',
  },
  'nachricht': {
    'nachricht_konversation_ref': 'applookup/select',
    'nachricht_sender_id': 'string/text',
    'nachricht_sender_typ': 'lookup/radio',
    'nachricht_zeitstempel': 'date/datetimeminute',
    'nachricht_inhalt': 'string/textarea',
    'nachricht_anhang': 'file',
    'nachricht_status': 'lookup/radio',
    'nachricht_hash': 'string/text',
  },
  'kommunikation_starten': {
    'start_kontext_ref': 'applookup/select',
    'start_ablaufdatum': 'date/datetimeminute',
    'start_p1_vorname': 'string/text',
    'start_p1_nachname': 'string/text',
    'start_p1_email': 'string/email',
    'start_p1_telefon': 'string/tel',
    'start_p1_rolle': 'lookup/select',
    'start_p1_anonymisierung': 'lookup/radio',
    'start_p1_kanal': 'multiplelookup/checkbox',
    'start_p2_vorname': 'string/text',
    'start_p2_nachname': 'string/text',
    'start_p2_email': 'string/email',
    'start_p2_telefon': 'string/tel',
    'start_p2_rolle': 'lookup/select',
    'start_p2_anonymisierung': 'lookup/radio',
    'start_p2_kanal': 'multiplelookup/checkbox',
    'start_auto_erneuerung': 'bool',
    'start_erneuerung_tage': 'number',
  },
};

type StripLookup<T> = {
  [K in keyof T]: T[K] extends LookupValue | undefined ? string | LookupValue | undefined
    : T[K] extends LookupValue[] | undefined ? string[] | LookupValue[] | undefined
    : T[K];
};

// Helper Types for creating new records (lookup fields as plain strings for API)
export type CreateKontext = StripLookup<Kontext['fields']>;
export type CreateKonversation = StripLookup<Konversation['fields']>;
export type CreateBenachrichtigung = StripLookup<Benachrichtigung['fields']>;
export type CreateLink = StripLookup<Link['fields']>;
export type CreateNachricht = StripLookup<Nachricht['fields']>;
export type CreateKommunikationStarten = StripLookup<KommunikationStarten['fields']>;