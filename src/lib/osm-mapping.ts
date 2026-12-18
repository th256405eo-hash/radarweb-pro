import type { LeadClassification } from "@/types/lead";

interface NicheRule {
  keywords: string[];
  tagFilters: Array<{ key: string; regex: string }>;
  nameRegex: string;
}

const NICHE_RULES: NicheRule[] = [
  {
    keywords: ["clinica", "clínica", "medico", "médico", "saude", "saúde", "consultorio", "consultório", "odonto", "dentista", "fisioterapia", "psicolog"],
    tagFilters: [
      { key: "amenity", regex: "clinic|doctors|dentist|hospital|pharmacy" },
      { key: "healthcare", regex: ".+" },
    ],
    nameRegex: "cl[ií]nica|consult[oó]rio|m[eé]dic|odonto|dent|sa[uú]de|fisio|psico|est[eé]tica|laborat[oó]rio",
  },
  {
    keywords: ["restaurante", "lanchonete", "pizzaria", "hamburgueria", "cafe", "café", "bar", "churrascaria", "padaria", "comida", "gastronomia", "sorveteria", "doceria"],
    tagFilters: [
      { key: "amenity", regex: "restaurant|fast_food|cafe|bar|pub|food_court|ice_cream" },
      { key: "shop", regex: "bakery|pastry|confectionery|butcher" },
    ],
    nameRegex: "restaurante|pizzaria|lanche|hamburg|caf[eé]|bar|churrasc|padaria|bistr[oô]|cantina|sushi|a[cç]a[ií]|sorvete|confeitaria",
  },
  {
    keywords: ["oficina", "mecanica", "mecânica", "auto", "carro", "funilaria", "borracharia", "moto", "pneu", "autopecas", "autopeças"],
    tagFilters: [
      { key: "shop", regex: "car_repair|motorcycle_repair|motorcycle|tyres|car_parts|car" },
      { key: "craft", regex: "car_repair|metal_construction|welder" },
    ],
    nameRegex: "oficina|mec[aâ]nica|auto|motor|funilaria|borracharia|pneu|ret[ií]fica|eletr[ií]ca|lanternagem|moto",
  },
  {
    keywords: ["salao", "salão", "beleza", "cabeleireiro", "barbearia", "estetica", "estética", "manicure", "unha", "cabelo", "spa"],
    tagFilters: [
      { key: "shop", regex: "hairdresser|beauty|cosmetics|perfumery|massage" },
      { key: "amenity", regex: "spa" },
    ],
    nameRegex: "sal[aã]o|beleza|barbearia|barber|cabel|est[eé]tica|studio|manicure|sobrancelha|unha|spa|hair",
  },
  {
    keywords: ["advocacia", "advogado", "juridico", "jurídico", "direito", "escritorio", "escritório", "cartorio", "cartório"],
    tagFilters: [
      { key: "office", regex: "lawyer|notary|legal|tax_advisor|accountant" },
    ],
    nameRegex: "advocacia|advogad|jur[ií]dic|direito|escrit[oó]rio|cart[oó]rio",
  },
  {
    keywords: ["pet", "pet shop", "petshop", "veterinario", "veterinário", "animal", "racao", "ração", "banho e tosa"],
    tagFilters: [
      { key: "shop", regex: "pet|pet_grooming|agrarian" },
      { key: "amenity", regex: "veterinary" },
    ],
    nameRegex: "pet|vet|animal|ra[cç][aã]o|tosa|agro|c[aã]es|gatos",
  },
  {
    keywords: ["academia", "fitness", "pilates", "crossfit", "musculacao", "musculação"],
    tagFilters: [
      { key: "leisure", regex: "fitness_centre|sports_centre" },
      { key: "amenity", regex: "gym" },
    ],
    nameRegex: "academia|fitness|pilates|crossfit|gym|treino|muscula[cç][aã]o",
  },
  {
    keywords: ["imobiliaria", "imobiliária", "imoveis", "imóveis", "corretor"],
    tagFilters: [
      { key: "office", regex: "estate_agent|property_management" },
    ],
    nameRegex: "imobili[aá]ria|im[oó]veis|corretor|empreendimentos",
  },
  {
    keywords: ["contabilidade", "contador", "contabil", "contábil"],
    tagFilters: [
      { key: "office", regex: "accountant|tax_advisor|financial" },
    ],
    nameRegex: "contabil|contador|assessoria|auditoria",
  },
  {
    keywords: ["farmacia", "farmácia", "drogaria"],
    tagFilters: [
      { key: "amenity", regex: "pharmacy" },
      { key: "shop", regex: "chemist|medical_supply" },
    ],
    nameRegex: "farm[aá]cia|drogaria|manipula[cç][aã]o",
  },
  {
    keywords: ["supermercado", "mercado", "mercearia", "hortifruti", "atacado"],
    tagFilters: [
      { key: "shop", regex: "supermarket|convenience|greengrocer|grocery|general" },
    ],
    nameRegex: "mercado|mercearia|hortifruti|emp[oó]rio|atacad|armaz[eé]m",
  },
  {
    keywords: ["loja", "roupa", "moda", "calcado", "calçado", "moveis", "móveis", "otica", "ótica", "informatica", "informática", "celular"],
    tagFilters: [
      { key: "shop", regex: ".+" },
    ],
    nameRegex: "loja|moda|boutique|magazine|com[eé]rcio|cal[cç]ados|[oó]tica|m[oó]veis|celular|info",
  },
];

const CATEGORY_LABELS: Record<string, string> = {
  // amenity
  restaurant: "Restaurante",
  fast_food: "Lanchonete / Fast Food",
  cafe: "Cafeteria",
  bar: "Bar",
  pub: "Pub / Bar",
  ice_cream: "Sorveteria",
  clinic: "Clínica",
  doctors: "Consultório Médico",
  dentist: "Consultório Odontológico",
  hospital: "Hospital / Clínica",
  pharmacy: "Farmácia",
  veterinary: "Clínica Veterinária",
  bank: "Banco / Financeira",
  school: "Escola",
  language_school: "Escola de Idiomas",
  driving_school: "Autoescola",
  gym: "Academia",
  spa: "Spa / Estética",
  // shop
  hairdresser: "Salão de Beleza",
  beauty: "Estética & Beleza",
  cosmetics: "Cosméticos",
  car_repair: "Oficina Mecânica",
  motorcycle_repair: "Oficina de Motos",
  motorcycle: "Loja de Motos",
  car_parts: "Autopeças",
  tyres: "Borracharia / Pneus",
  car: "Concessionária / Veículos",
  pet: "Pet Shop",
  pet_grooming: "Banho & Tosa / Pet",
  bakery: "Padaria",
  pastry: "Confeitaria",
  butcher: "Açougue",
  supermarket: "Supermercado",
  convenience: "Conveniência / Mercado",
  clothes: "Loja de Roupas",
  shoes: "Loja de Calçados",
  electronics: "Eletrônicos",
  mobile_phone: "Celulares & Assistência",
  computer: "Informática",
  furniture: "Loja de Móveis",
  hardware: "Materiais / Ferragens",
  doityourself: "Material de Construção",
  optician: "Ótica",
  jewelry: "Joalheria",
  florist: "Floricultura",
  books: "Livraria / Papelaria",
  stationery: "Papelaria",
  // office
  lawyer: "Escritório de Advocacia",
  notary: "Cartório",
  accountant: "Contabilidade",
  estate_agent: "Imobiliária",
  insurance: "Corretora de Seguros",
  architect: "Arquitetura",
  company: "Empresa / Escritório",
  it: "Tecnologia / TI",
  // craft
  electrician: "Elétrica / Serviços",
  plumber: "Hidráulica / Serviços",
  carpenter: "Marcenaria",
  metal_construction: "Serralheria",
  tailor: "Alfaiataria / Costura",
  photographer: "Estúdio Fotográfico",
  // healthcare
  physiotherapist: "Fisioterapia",
  psychotherapist: "Psicologia",
  laboratory: "Laboratório",
  optometrist: "Optometria",
  alternative: "Terapias / Saúde",
};

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function escapeOverpassRegex(input: string): string {
  return input.replace(/[\\^$.*+?()[\]{}|"]/g, "\\$&");
}

export function computeBoundingBox(lat: number, lon: number, radiusMeters: number) {
  const clampedRadius = Math.max(500, Math.min(50000, Math.round(radiusMeters)));
  const latDelta = clampedRadius / 111320;
  const cosLat = Math.max(0.1, Math.cos((lat * Math.PI) / 180));
  const lonDelta = clampedRadius / (111320 * cosLat);

  return {
    south: Number((lat - latDelta).toFixed(6)),
    west: Number((lon - lonDelta).toFixed(6)),
    north: Number((lat + latDelta).toFixed(6)),
    east: Number((lon + lonDelta).toFixed(6)),
  };
}

export function distanceMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function buildOverpassQuery(query: string, lat: number, lon: number, radius: number): string {
  const normalized = normalizeText(query);
  const { south, west, north, east } = computeBoundingBox(lat, lon, radius);
  const bboxHeader = `[out:json][timeout:15][bbox:${south},${west},${north},${east}];`;

  // If user leaves query empty, search broad commercial establishments using fast spatial bbox index
  if (!normalized) {
    return `${bboxHeader}
(
  nw["name"]["shop"];
  nw["name"]["amenity"~"restaurant|cafe|bar|fast_food|clinic|doctors|dentist|pharmacy|veterinary"];
  nw["name"]["office"];
  nw["name"]["craft"];
  nw["name"]["healthcare"];
);
out center tags 200;`;
  }

  const matchedRule = NICHE_RULES.find((rule) =>
    rule.keywords.some((kw) => normalized.includes(normalizeText(kw)) || normalizeText(kw).includes(normalized))
  );

  const lines: string[] = [];

  if (matchedRule) {
    for (const tf of matchedRule.tagFilters) {
      lines.push(`  nw["name"]["${tf.key}"~"${tf.regex}",i];`);
    }
    lines.push(`  nw["name"~"${matchedRule.nameRegex}",i];`);
  } else {
    const safeRaw = escapeOverpassRegex(query.trim());
    const safeNorm = escapeOverpassRegex(normalized);
    const namePattern = safeRaw.toLowerCase() === safeNorm ? safeRaw : `${safeRaw}|${safeNorm}`;

    lines.push(`  nw["name"~"${namePattern}",i];`);
    lines.push(`  nw["name"]["shop"~"${namePattern}",i];`);
    lines.push(`  nw["name"]["amenity"~"${namePattern}",i];`);
    lines.push(`  nw["name"]["office"~"${namePattern}",i];`);
    lines.push(`  nw["name"]["craft"~"${namePattern}",i];`);
    lines.push(`  nw["name"]["healthcare"~"${namePattern}",i];`);
  }

  return `${bboxHeader}
(
${lines.join("\n")}
);
out center tags 200;`;
}

export function getCategoryLabel(tags: Record<string, string>): { label: string; raw: string } {
  const raw =
    tags.healthcare ||
    tags.shop ||
    tags.amenity ||
    tags.office ||
    tags.craft ||
    tags.leisure ||
    "estabelecimento";

  const cleanKey = raw.toLowerCase().trim();
  if (CATEGORY_LABELS[cleanKey]) {
    return { label: CATEGORY_LABELS[cleanKey], raw: cleanKey };
  }

  const formatted = cleanKey
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

  return { label: formatted, raw: cleanKey };
}

export function buildAddress(tags: Record<string, string>, fallbackCity: string): string {
  const street = tags["addr:street"]?.trim();
  const number = tags["addr:housenumber"]?.trim();
  const suburb = tags["addr:suburb"]?.trim() || tags["addr:neighbourhood"]?.trim();
  const city = tags["addr:city"]?.trim();
  const state = tags["addr:state"]?.trim();

  const parts: string[] = [];

  if (street) {
    parts.push(number ? `${street}, ${number}` : street);
  }
  if (suburb) {
    parts.push(suburb);
  }
  if (city) {
    parts.push(state ? `${city} - ${state}` : city);
  }

  if (parts.length === 0) {
    return `${fallbackCity} (endereço detalhado não cadastrado no OSM)`;
  }

  return parts.join(" • ");
}

export function normalizePhoneForWhatsApp(rawPhone: string | null): {
  formatted: string | null;
  whatsappDigits: string | null;
} {
  if (!rawPhone) return { formatted: null, whatsappDigits: null };

  // Sometimes OSM stores multiple numbers separated by ";" or "/"
  const firstNumber = rawPhone.split(/[;/]/)[0].trim();
  const digits = firstNumber.replace(/\D/g, "");

  if (digits.length < 8) {
    return { formatted: firstNumber, whatsappDigits: null };
  }

  // Build Brazilian E.164 digits without "+"
  let waDigits = digits;
  if (waDigits.startsWith("0")) {
    waDigits = waDigits.slice(1);
  }
  if (!waDigits.startsWith("55") && (waDigits.length === 10 || waDigits.length === 11)) {
    waDigits = `55${waDigits}`;
  }

  // Format Brazilian phone nicely if 12 or 13 digits starting with 55
  let formatted = firstNumber;
  if (waDigits.startsWith("55") && waDigits.length === 13) {
    const ddd = waDigits.slice(2, 4);
    const p1 = waDigits.slice(4, 9);
    const p2 = waDigits.slice(9, 13);
    formatted = `(${ddd}) ${p1}-${p2}`;
  } else if (waDigits.startsWith("55") && waDigits.length === 12) {
    const ddd = waDigits.slice(2, 4);
    const p1 = waDigits.slice(4, 8);
    const p2 = waDigits.slice(8, 12);
    formatted = `(${ddd}) ${p1}-${p2}`;
  }

  return {
    formatted,
    whatsappDigits: waDigits.length >= 10 ? waDigits : null,
  };
}

const SOCIAL_DOMAINS = [
  "instagram.com",
  "instagr.am",
  "facebook.com",
  "fb.com",
  "fb.me",
  "linktr.ee",
  "linktree.com",
  "bio.link",
  "beacons.ai",
  "wa.me",
  "whatsapp.com",
  "api.whatsapp.com",
  "tiktok.com",
  "youtube.com",
  "youtu.be",
  "x.com",
  "twitter.com",
];

function isSocialOrAggregatorUrl(url: string): boolean {
  const lower = url.toLowerCase();
  return SOCIAL_DOMAINS.some((domain) => lower.includes(domain));
}

function normalizeUrl(raw: string | null, platform?: "instagram" | "facebook"): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  if (platform === "instagram") {
    const handle = trimmed.replace(/^@/, "").replace(/^instagram\.com\//i, "");
    return `https://instagram.com/${handle}`;
  }

  if (platform === "facebook") {
    const handle = trimmed.replace(/^@/, "").replace(/^facebook\.com\//i, "");
    return `https://facebook.com/${handle}`;
  }

  return `https://${trimmed}`;
}

export function classifyLead(tags: Record<string, string>): {
  website: string | null;
  instagram: string | null;
  facebook: string | null;
  socialLink: string | null;
  classification: LeadClassification;
  classificationLabel: string;
  priority: 1 | 2 | 3;
  priorityLabel: string;
} {
  const rawWebsite = tags.website || tags["contact:website"] || tags.url || null;
  const rawInstagram = tags["contact:instagram"] || tags.instagram || null;
  const rawFacebook = tags["contact:facebook"] || tags.facebook || null;

  const instagram = normalizeUrl(rawInstagram, "instagram");
  const facebook = normalizeUrl(rawFacebook, "facebook");
  const normalizedWebsite = normalizeUrl(rawWebsite);

  const websiteIsSocial = normalizedWebsite ? isSocialOrAggregatorUrl(normalizedWebsite) : false;

  // 3. Has own website
  if (normalizedWebsite && !websiteIsSocial) {
    return {
      website: normalizedWebsite,
      instagram,
      facebook,
      socialLink: instagram || facebook,
      classification: "com_site",
      classificationLabel: "Com Site Próprio",
      priority: 3,
      priorityLabel: "Prioridade Normal",
    };
  }

  // 2. Only social media / linktree
  const socialLink = (websiteIsSocial ? normalizedWebsite : null) || instagram || facebook;
  if (socialLink) {
    return {
      website: null,
      instagram,
      facebook,
      socialLink,
      classification: "so_rede_social",
      classificationLabel: "Apenas Rede Social",
      priority: 2,
      priorityLabel: "Alta Prioridade",
    };
  }

  // 1. No website at all
  return {
    website: null,
    instagram: null,
    facebook: null,
    socialLink: null,
    classification: "sem_site",
    classificationLabel: "Sem Site",
    priority: 1,
    priorityLabel: "Prioridade Máxima",
  };
}
