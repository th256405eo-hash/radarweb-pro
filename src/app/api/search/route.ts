import { NextRequest, NextResponse } from "next/server";
import {
  buildAddress,
  buildOverpassQuery,
  classifyLead,
  getCategoryLabel,
  normalizePhoneForWhatsApp,
} from "@/lib/osm-mapping";
import type { Lead, SearchResponse } from "@/types/lead";

const USER_AGENT =
  "RadarWebPro/1.0 (+https://radarweb-pro.vercel.app; prospeccao-local-osm)";

const OVERPASS_ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
  "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
];

interface NominatimResult {
  lat: string;
  lon: string;
  display_name: string;
}

interface OverpassElement {
  type: "node" | "way" | "relation";
  id: number;
  lat?: number;
  lon?: number;
  center?: {
    lat: number;
    lon: number;
  };
  tags?: Record<string, string>;
}

interface OverpassResponse {
  elements?: OverpassElement[];
}

async function geocodeCity(city: string): Promise<{ lat: number; lon: number; displayName: string } | null> {
  const fetchNominatim = async (useBrazilBias: boolean) => {
    const params = new URLSearchParams({
      format: "json",
      limit: "1",
      q: city,
    });
    if (useBrazilBias) {
      params.set("countrycodes", "br");
    }

    const res = await fetch(`https://nominatim.openstreetmap.org/search?${params.toString()}`, {
      headers: {
        "User-Agent": USER_AGENT,
        "Accept-Language": "pt-BR,pt;q=0.9,en;q=0.5",
      },
      next: { revalidate: 3600 },
    });

    if (!res.ok) {
      throw new Error(`Nominatim HTTP ${res.status}`);
    }

    const data = (await res.json()) as NominatimResult[];
    return data[0] ?? null;
  };

  let match = await fetchNominatim(true);
  if (!match) {
    match = await fetchNominatim(false);
  }
  if (!match) return null;

  return {
    lat: Number.parseFloat(match.lat),
    lon: Number.parseFloat(match.lon),
    displayName: match.display_name,
  };
}

async function reverseGeocode(lat: number, lon: number): Promise<string> {
  try {
    const params = new URLSearchParams({
      format: "json",
      lat: lat.toString(),
      lon: lon.toString(),
      zoom: "13",
    });

    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?${params.toString()}`, {
      headers: {
        "User-Agent": USER_AGENT,
        "Accept-Language": "pt-BR,pt;q=0.9",
      },
      next: { revalidate: 3600 },
    });

    if (!res.ok) return `${lat.toFixed(4)}, ${lon.toFixed(4)}`;

    const data = (await res.json()) as {
      display_name?: string;
      address?: {
        city?: string;
        town?: string;
        village?: string;
        municipality?: string;
        state?: string;
      };
    };

    const city =
      data.address?.city ||
      data.address?.town ||
      data.address?.village ||
      data.address?.municipality;

    if (city && data.address?.state) {
      return `${city}, ${data.address.state}`;
    }

    return data.display_name || `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
  } catch {
    return `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
  }
}

async function queryOverpass(overpassQL: string): Promise<OverpassResponse> {
  let lastError: Error | null = null;

  for (const endpoint of OVERPASS_ENDPOINTS) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 22000);

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
          "User-Agent": USER_AGENT,
          Accept: "application/json",
        },
        body: `data=${encodeURIComponent(overpassQL)}`,
        signal: controller.signal,
        cache: "no-store",
      });

      clearTimeout(timeout);

      if (!response.ok) {
        lastError = new Error(`Overpass (${endpoint}) retornou status ${response.status}`);
        continue;
      }

      const contentType = response.headers.get("content-type") || "";
      if (!contentType.includes("json")) {
        lastError = new Error(`Overpass (${endpoint}) retornou resposta não-JSON`);
        continue;
      }

      return (await response.json()) as OverpassResponse;
    } catch (error) {
      clearTimeout(timeout);
      lastError = error instanceof Error ? error : new Error("Falha ao consultar Overpass API");
    }
  }

  throw lastError ?? new Error("Não foi possível consultar a Overpass API no momento.");
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = (searchParams.get("query") ?? "").trim();
    const city = (searchParams.get("city") ?? "Formiga, MG").trim() || "Formiga, MG";
    const radiusParam = Number.parseInt(searchParams.get("radius") ?? "5000", 10);
    const radius = Number.isFinite(radiusParam)
      ? Math.max(500, Math.min(50000, radiusParam))
      : 5000;

    const latParam = searchParams.get("lat");
    const lonParam = searchParams.get("lon");

    let lat: number;
    let lon: number;
    let displayName: string;

    if (latParam && lonParam && !Number.isNaN(Number(latParam)) && !Number.isNaN(Number(lonParam))) {
      lat = Number.parseFloat(latParam);
      lon = Number.parseFloat(lonParam);
      displayName = await reverseGeocode(lat, lon);
    } else {
      const geocoded = await geocodeCity(city);
      if (!geocoded) {
        return NextResponse.json(
          {
            error: `Não encontramos a localização "${city}". Tente informar cidade e estado, por exemplo: "Formiga, MG".`,
          },
          { status: 404 }
        );
      }
      lat = geocoded.lat;
      lon = geocoded.lon;
      displayName = geocoded.displayName;
    }

    const overpassQL = buildOverpassQuery(query, lat, lon, radius);
    const overpassData = await queryOverpass(overpassQL);

    const elements = overpassData.elements ?? [];
    const seen = new Set<string>();
    const leads: Lead[] = [];

    for (const el of elements) {
      if ((el.type !== "node" && el.type !== "way") || !el.tags?.name) {
        continue;
      }

      const elLat = el.lat ?? el.center?.lat;
      const elLon = el.lon ?? el.center?.lon;
      if (typeof elLat !== "number" || typeof elLon !== "number") {
        continue;
      }

      const name = el.tags.name.trim();
      if (!name) continue;

      // Deduplicate establishments with the same name very close to each other
      const dedupeKey = `${name.toLowerCase()}-${elLat.toFixed(3)}-${elLon.toFixed(3)}`;
      if (seen.has(dedupeKey)) continue;
      seen.add(dedupeKey);

      const { label: category, raw: rawCategory } = getCategoryLabel(el.tags);
      const address = buildAddress(el.tags, city);
      const rawPhone =
        el.tags["contact:whatsapp"] ||
        el.tags.whatsapp ||
        el.tags.phone ||
        el.tags["contact:phone"] ||
        null;

      const { formatted: phoneFormatted, whatsappDigits } = normalizePhoneForWhatsApp(rawPhone);
      const classificationInfo = classifyLead(el.tags);

      leads.push({
        id: `${el.type}-${el.id}`,
        osmType: el.type,
        osmId: el.id,
        name,
        category,
        rawCategory,
        address,
        phone: rawPhone,
        phoneFormatted,
        whatsappDigits,
        website: classificationInfo.website,
        instagram: classificationInfo.instagram,
        facebook: classificationInfo.facebook,
        socialLink: classificationInfo.socialLink,
        openingHours: el.tags.opening_hours?.trim() || null,
        lat: elLat,
        lon: elLon,
        googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${elLat},${elLon}`,
        classification: classificationInfo.classification,
        classificationLabel: classificationInfo.classificationLabel,
        priority: classificationInfo.priority,
        priorityLabel: classificationInfo.priorityLabel,
      });
    }

    // Sort: 1) Priority (Sem Site -> Só Rede Social -> Com Site), 2) Has phone first, 3) Alphabetical
    leads.sort((a, b) => {
      if (a.priority !== b.priority) return a.priority - b.priority;
      const aHasPhone = a.whatsappDigits ? 0 : 1;
      const bHasPhone = b.whatsappDigits ? 0 : 1;
      if (aHasPhone !== bHasPhone) return aHasPhone - bHasPhone;
      return a.name.localeCompare(b.name, "pt-BR");
    });

    const stats = {
      total: leads.length,
      semSite: leads.filter((l) => l.classification === "sem_site").length,
      soRedeSocial: leads.filter((l) => l.classification === "so_rede_social").length,
      comSite: leads.filter((l) => l.classification === "com_site").length,
      withPhone: leads.filter((l) => Boolean(l.whatsappDigits)).length,
    };

    const payload: SearchResponse = {
      location: {
        displayName,
        lat,
        lon,
      },
      query,
      radius,
      stats,
      leads,
    };

    return NextResponse.json(payload, { status: 200 });
  } catch (error) {
    console.error("[RadarWeb Pro API Error]:", error);
    const message =
      error instanceof Error
        ? error.message
        : "Erro inesperado ao buscar empresas no OpenStreetMap.";

    return NextResponse.json(
      {
        error: `Falha na consulta aos dados públicos: ${message}. Aguarde alguns segundos e tente novamente.`,
      },
      { status: 502 }
    );
  }
}
