export type LeadClassification = "sem_site" | "so_rede_social" | "com_site";

export type CrmStatus = "Novo" | "Contatado" | "Negociando";

export interface Lead {
  id: string;
  osmType: "node" | "way";
  osmId: number;
  name: string;
  category: string;
  rawCategory: string;
  address: string;
  phone: string | null;
  phoneFormatted: string | null;
  whatsappDigits: string | null;
  website: string | null;
  instagram: string | null;
  facebook: string | null;
  socialLink: string | null;
  openingHours: string | null;
  lat: number;
  lon: number;
  googleMapsUrl: string;
  classification: LeadClassification;
  classificationLabel: string;
  priority: 1 | 2 | 3;
  priorityLabel: string;
}

export interface SearchLocation {
  displayName: string;
  lat: number;
  lon: number;
}

export interface SearchStats {
  total: number;
  semSite: number;
  soRedeSocial: number;
  comSite: number;
  withPhone: number;
}

export interface SearchResponse {
  location: SearchLocation;
  query: string;
  radius: number;
  stats: SearchStats;
  leads: Lead[];
}
