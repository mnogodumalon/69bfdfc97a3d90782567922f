import type { Benachrichtigung, KommunikationStarten, Konversation, Link, Nachricht } from './app';

export type EnrichedKonversation = Konversation & {
  konversation_kontext_refName: string;
};

export type EnrichedBenachrichtigung = Benachrichtigung & {
  benachrichtigung_konversation_refName: string;
};

export type EnrichedLink = Link & {
  link_konversation_refName: string;
};

export type EnrichedNachricht = Nachricht & {
  nachricht_konversation_refName: string;
};

export type EnrichedKommunikationStarten = KommunikationStarten & {
  start_kontext_refName: string;
};
