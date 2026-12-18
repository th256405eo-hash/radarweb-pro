import { NextRequest, NextResponse } from "next/server";
import {
  buildAddress,
  buildOverpassQuery,
  classifyLead,
  distanceMeters,
  getCategoryLabel,
  normalizePhoneForWhatsApp,
} from "@/lib/osm-mapping";
import type { Lead, SearchResponse } from "@/types/lead";

export const maxDuration = 60;

const USER_AGENT =
  "RadarWebPro/1.0 (+https://radarweb-pro-five.vercel.app; prospeccao-local-osm)";

const OVERPASS_ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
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

async function fetchFromOverpassEndpoint(
  endpoint: string,
  overpassQL: string,
  signal: AbortSignal
): Promise<OverpassResponse> {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
      "User-Agent": USER_AGENT,
      Accept: "application/json",
    },
    body: `data=${encodeURIComponent(overpassQL)}`,
    signal,
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Overpass (${endpoint}) retornou status ${response.status}`);
  }

  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("json")) {
    throw new Error(`Overpass (${endpoint}) retornou resposta não-JSON`);
  }

  return (await response.json()) as OverpassResponse;
}

async function queryOverpass(overpassQL: string): Promise<OverpassResponse> {
  const controllers = OVERPASS_ENDPOINTS.map(() => new AbortController());
  const timeout = setTimeout(() => {
    for (const c of controllers) c.abort();
  }, 18000);

  try {
    const winner = await Promise.any(
      OVERPASS_ENDPOINTS.map((endpoint, idx) =>
        fetchFromOverpassEndpoint(endpoint, overpassQL, controllers[idx].signal).then((data) => {
          // Abort slower mirrors once the fastest succeeds
          controllers.forEach((c, i) => {
            if (i !== idx) c.abort();
          });
          return data;
        })
      )
    );
    clearTimeout(timeout);
    return winner;
  } catch (error) {
    clearTimeout(timeout);
    if (error instanceof AggregateError) {
      const firstErr = error.errors[0];
      const msg = firstErr instanceof Error ? firstErr.message : "Tempo esgotado nos servidores Overpass";
      throw new Error(msg);
    }
    throw error instanceof Error
      ? error
      : new Error("Os servidores públicos do OpenStreetMap demoraram para responder.");
  }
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

      // Ensure establishment is within the requested circular radius
      if (distanceMeters(lat, lon, elLat, elLon) > radius) {
        continue;
      }

      // Keep only commercial/service establishments (ignore streets, bus stops, residential buildings, etc.)
      const hasCommercialTag = Boolean(
        el.tags.shop ||
          el.tags.amenity ||
          el.tags.office ||
          el.tags.craft ||
          el.tags.healthcare ||
          el.tags.leisure ||
          el.tags.tourism
      );
      if (!hasCommercialTag) {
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
