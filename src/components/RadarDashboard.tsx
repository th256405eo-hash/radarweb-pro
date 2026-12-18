"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Radar,
  Search,
  MapPin,
  Crosshair,
  Download,
  Loader2,
  AlertCircle,
  Sparkles,
  Phone,
  Globe,
  Share2,
  Target,
  CheckCircle2,
  SlidersHorizontal,
} from "lucide-react";
import type { CrmStatus, Lead, SearchResponse } from "@/types/lead";
import { exportLeadsToCsv } from "@/lib/prospecting";
import { LeadCard } from "@/components/LeadCard";
import { PromptGeneratorModal } from "@/components/PromptGeneratorModal";

const CRM_STORAGE_KEY = "radarweb_pro_crm_status_v1";

const NICHE_SUGGESTIONS = [
  "Clínica",
  "Restaurante",
  "Oficina",
  "Salão de Beleza",
  "Advocacia",
  "Pet Shop",
];

const RADIUS_OPTIONS = [
  { label: "2 km", value: 2000 },
  { label: "5 km", value: 5000 },
  { label: "10 km", value: 10000 },
  { label: "25 km", value: 25000 },
];

type TabFilter = "all" | "sem_site" | "so_rede_social" | "com_site";
type CrmFilter = "Todos" | CrmStatus;

export function RadarDashboard() {
  const [query, setQuery] = useState("Restaurante");
  const [city, setCity] = useState("Formiga, MG");
  const [radius, setRadius] = useState<number>(5000);
  const [coords, setCoords] = useState<{ lat: number; lon: number } | null>(null);

  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SearchResponse | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const [activeTab, setActiveTab] = useState<TabFilter>("all");
  const [onlyWithPhone, setOnlyWithPhone] = useState(false);
  const [crmFilter, setCrmFilter] = useState<CrmFilter>("Todos");
  const [crmMap, setCrmMap] = useState<Record<string, CrmStatus>>({});
  const [selectedLeadForPrompt, setSelectedLeadForPrompt] = useState<Lead | null>(null);

  // Hydrate CRM statuses from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(CRM_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Record<string, CrmStatus>;
        setCrmMap(parsed);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleCrmStatusChange = useCallback((leadId: string, status: CrmStatus) => {
    setCrmMap((prev) => {
      const next = { ...prev, [leadId]: status };
      try {
        localStorage.setItem(CRM_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  }, []);

  const runSearch = useCallback(
    async (override?: {
      query?: string;
      city?: string;
      radius?: number;
      coords?: { lat: number; lon: number } | null;
    }) => {
      const q = override?.query !== undefined ? override.query : query;
      const c = override?.city !== undefined ? override.city : city;
      const r = override?.radius !== undefined ? override.radius : radius;
      const activeCoords = override?.coords !== undefined ? override.coords : coords;

      setLoading(true);
      setError(null);
      setHasSearched(true);

      try {
        const params = new URLSearchParams({
          query: q.trim(),
          city: c.trim() || "Formiga, MG",
          radius: String(r),
        });

        if (activeCoords) {
          params.set("lat", String(activeCoords.lat));
          params.set("lon", String(activeCoords.lon));
        }

        const response = await fetch(`/api/search?${params.toString()}`);
        const data = (await response.json()) as SearchResponse & { error?: string };

        if (!response.ok) {
          throw new Error(data.error || "Erro ao buscar empresas.");
        }

        setResult(data);
        if (activeCoords && data.location?.displayName) {
          setCity(data.location.displayName);
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Não foi possível completar a busca. Tente novamente."
        );
      } finally {
        setLoading(false);
      }
    },
    [query, city, radius, coords]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch();
  };

  const handleUseMyLocation = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setError("Seu navegador não suporta geolocalização.");
      return;
    }

    setLocating(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const nextCoords = {
          lat: position.coords.latitude,
          lon: position.coords.longitude,
        };
        setCoords(nextCoords);
        setLocating(false);
        runSearch({ coords: nextCoords });
      },
      (geoError) => {
        setLocating(false);
        if (geoError.code === geoError.PERMISSION_DENIED) {
          setError("Permissão de localização negada. Digite sua cidade manualmente.");
        } else {
          setError("Não foi possível obter sua localização atual. Tente digitar a cidade.");
        }
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
  };

  const filteredLeads = useMemo(() => {
    const list = result?.leads ?? [];
    return list.filter((lead) => {
      if (activeTab !== "all" && lead.classification !== activeTab) {
        return false;
      }
      if (onlyWithPhone && !lead.whatsappDigits) {
        return false;
      }
      if (crmFilter !== "Todos") {
        const status = crmMap[lead.id] ?? "Novo";
        if (status !== crmFilter) return false;
      }
      return true;
    });
  }, [result?.leads, activeTab, onlyWithPhone, crmFilter, crmMap]);

  const crmSummary = useMemo(() => {
    const list = result?.leads ?? [];
    let contatados = 0;
    let negociando = 0;
    for (const lead of list) {
      const s = crmMap[lead.id];
      if (s === "Contatado") contatados++;
      if (s === "Negociando") negociando++;
    }
    return { contatados, negociando };
  }, [result?.leads, crmMap]);

  const tabs: Array<{ id: TabFilter; label: string; count: number }> = [
    { id: "all", label: "Todos", count: result?.stats.total ?? 0 },
    { id: "sem_site", label: "Sem Site (Oportunidade)", count: result?.stats.semSite ?? 0 },
    { id: "so_rede_social", label: "Só Rede Social", count: result?.stats.soRedeSocial ?? 0 },
    { id: "com_site", label: "Já têm Site", count: result?.stats.comSite ?? 0 },
  ];

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-slate-950 text-slate-100">
      {/* Subtle Ambient Background Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 -z-0 h-[420px] bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.14),transparent_65%)]"
      />

      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/40 bg-emerald-500/15 text-emerald-400 shadow-inner shadow-emerald-500/20">
              <Radar className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-white">
                  RadarWeb <span className="text-emerald-400">Pro</span>
                </h1>
                <span className="hidden rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-300 sm:inline-block">
                  100% Gratuito • OpenStreetMap
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Prospecção local inteligente de empresas sem site próprio
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {filteredLeads.length > 0 && (
              <button
                type="button"
                onClick={() =>
                  exportLeadsToCsv(filteredLeads, crmMap, result?.location.displayName || city)
                }
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-emerald-500/50 hover:bg-slate-800 hover:text-emerald-300"
              >
                <Download className="h-4 w-4 text-emerald-400" />
                <span className="hidden sm:inline">Exportar CSV</span>
                <span className="rounded-md bg-slate-800 px-1.5 py-0.5 text-[10px] text-emerald-300">
                  {filteredLeads.length}
                </span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Search & Filter Panel */}
        <section className="rounded-2xl border border-slate-800/90 bg-slate-900/75 p-5 shadow-2xl shadow-black/40 sm:p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              {/* Niche Input */}
              <div className="lg:col-span-4">
                <label
                  htmlFor="niche-input"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400"
                >
                  Nicho ou Segmento
                </label>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    id="niche-input"
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Ex.: Clínica, Restaurante, Oficina..."
                    className="w-full rounded-xl border border-slate-700/90 bg-slate-950/90 py-2.5 pl-10 pr-3.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
              </div>

              {/* City Input + Geolocation */}
              <div className="lg:col-span-4">
                <label
                  htmlFor="city-input"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400"
                >
                  Cidade / Bairro
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                    <input
                      id="city-input"
                      type="text"
                      value={city}
                      onChange={(e) => {
                        setCity(e.target.value);
                        setCoords(null);
                      }}
                      placeholder="Ex.: Formiga, MG"
                      className="w-full rounded-xl border border-slate-700/90 bg-slate-950/90 py-2.5 pl-10 pr-3.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleUseMyLocation}
                    disabled={locating || loading}
                    title="Usar minha localização atual"
                    className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950/90 px-3 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-emerald-500/50 hover:text-emerald-300 disabled:opacity-50"
                  >
                    {locating ? (
                      <Loader2 className="h-4 w-4 animate-spin text-emerald-400" />
                    ) : (
                      <Crosshair className="h-4 w-4 text-emerald-400" />
                    )}
                    <span className="hidden xl:inline">Minha localização</span>
                  </button>
                </div>
              </div>

              {/* Radius Selector */}
              <div className="lg:col-span-2">
                <label
                  htmlFor="radius-select"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400"
                >
                  Raio de Busca
                </label>
                <select
                  id="radius-select"
                  value={radius}
                  onChange={(e) => setRadius(Number(e.target.value))}
                  className="w-full cursor-pointer rounded-xl border border-slate-700/90 bg-slate-950/90 px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                >
                  {RADIUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value} className="bg-slate-900">
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Submit Button */}
              <div className="flex items-end lg:col-span-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-emerald-950/60 transition hover:bg-emerald-500 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Varrendo...
                    </>
                  ) : (
                    <>
                      <Radar className="h-4 w-4" />
                      Prospectar
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Quick Niche Suggestions */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs font-medium text-slate-500">Sugestões rápidas:</span>
              {NICHE_SUGGESTIONS.map((niche) => {
                const isSelected = query.toLowerCase() === niche.toLowerCase();
                return (
                  <button
                    key={niche}
                    type="button"
                    onClick={() => {
                      setQuery(niche);
                      runSearch({ query: niche });
                    }}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                      isSelected
                        ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-300"
                        : "border-slate-800 bg-slate-950/70 text-slate-300 hover:border-emerald-500/40 hover:text-emerald-300"
                    }`}
                  >
                    {niche}
                  </button>
                );
              })}
            </div>
          </form>
        </section>

        {/* Error Alert */}
        {error && (
          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
            <div>
              <p className="font-semibold text-rose-100">Ops! Algo não saiu como esperado</p>
              <p className="mt-0.5 text-xs text-rose-200/90">{error}</p>
            </div>
          </div>
        )}

        {/* Stats KPI Row */}
        {result && !loading && (
          <section className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4">
              <div className="flex items-center justify-between text-xs font-medium text-emerald-300">
                <span>Sem Site (Oportunidade)</span>
                <Target className="h-4 w-4 text-emerald-400" />
              </div>
              <p className="mt-2 text-2xl font-bold text-white">{result.stats.semSite}</p>
              <p className="mt-0.5 text-[11px] text-emerald-300/80">Prioridade Máxima</p>
            </div>

            <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4">
              <div className="flex items-center justify-between text-xs font-medium text-amber-300">
                <span>Só Rede Social</span>
                <Share2 className="h-4 w-4 text-amber-400" />
              </div>
              <p className="mt-2 text-2xl font-bold text-white">{result.stats.soRedeSocial}</p>
              <p className="mt-0.5 text-[11px] text-amber-300/80">Alta Prioridade</p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
              <div className="flex items-center justify-between text-xs font-medium text-slate-400">
                <span>Com Telefone / WhatsApp</span>
                <Phone className="h-4 w-4 text-sky-400" />
              </div>
              <p className="mt-2 text-2xl font-bold text-white">{result.stats.withPhone}</p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                de {result.stats.total} empresas encontradas
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
              <div className="flex items-center justify-between text-xs font-medium text-slate-400">
                <span>Seu Funil (Local)</span>
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              </div>
              <p className="mt-2 text-2xl font-bold text-white">
                {crmSummary.contatados + crmSummary.negociando}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                {crmSummary.contatados} contatados • {crmSummary.negociando} negociando
              </p>
            </div>
          </section>
        )}

        {/* Filter Tabs & Secondary Filters */}
        {result && !loading && (
          <section className="mt-6 flex flex-col gap-4 border-b border-slate-800/80 pb-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-2">
              {tabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                      isActive
                        ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-300"
                        : "border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[10px] ${
                        isActive
                          ? "bg-emerald-500/20 text-emerald-200"
                          : "bg-slate-800 text-slate-400"
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2 text-xs font-medium text-slate-300 hover:border-slate-700">
                <input
                  type="checkbox"
                  checked={onlyWithPhone}
                  onChange={(e) => setOnlyWithPhone(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-slate-600 bg-slate-950 text-emerald-500 focus:ring-emerald-500"
                />
                Só com telefone
              </label>

              <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-1.5 text-xs text-slate-400">
                <SlidersHorizontal className="h-3.5 w-3.5 text-slate-500" />
                <select
                  aria-label="Filtrar por status de prospecção"
                  value={crmFilter}
                  onChange={(e) => setCrmFilter(e.target.value as CrmFilter)}
                  className="cursor-pointer bg-transparent text-xs font-medium text-slate-200 outline-none"
                >
                  <option value="Todos" className="bg-slate-900">
                    Status: Todos
                  </option>
                  <option value="Novo" className="bg-slate-900">
                    Status: Novo
                  </option>
                  <option value="Contatado" className="bg-slate-900">
                    Status: Contatado
                  </option>
                  <option value="Negociando" className="bg-slate-900">
                    Status: Negociando
                  </option>
                </select>
              </div>
            </div>
          </section>
        )}

        {/* Active Location Banner */}
        {result && !loading && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Globe className="h-3.5 w-3.5 text-emerald-500" />
              Área varrida:{" "}
              <strong className="font-medium text-slate-200">{result.location.displayName}</strong>{" "}
              (raio de {result.radius / 1000} km)
            </span>
            <span>
              Exibindo <strong className="text-white">{filteredLeads.length}</strong>{" "}
              {filteredLeads.length === 1 ? "empresa" : "empresas"}
            </span>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="mt-12 flex flex-col items-center justify-center rounded-2xl border border-slate-800/80 bg-slate-900/40 px-6 py-16 text-center">
            <div className="relative flex h-16 w-16 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/10">
              <Radar className="h-8 w-8 animate-spin text-emerald-400" />
            </div>
            <h2 className="mt-5 text-lg font-semibold text-white">
              Consultando OpenStreetMap em tempo real...
            </h2>
            <p className="mt-1 max-w-md text-xs text-slate-400">
              Geocodificando via Nominatim e mapeando empresas locais via Overpass API para
              classificar leads sem site próprio.
            </p>
          </div>
        )}

        {/* Initial Empty State */}
        {!hasSearched && !loading && (
          <div className="mt-10 rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 px-6 py-14 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
              <Sparkles className="h-7 w-7" />
            </div>
            <h2 className="mt-4 text-xl font-bold text-white">
              Pronto para encontrar clientes sem site?
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-sm text-slate-400">
              Escolha um nicho (ou clique em uma sugestão rápida acima), informe a cidade e clique
              em <strong className="text-emerald-400">Prospectar</strong>. O RadarWeb Pro identifica
              automaticamente negócios sem site próprio para você abordar no WhatsApp.
            </p>
            <button
              type="button"
              onClick={() => runSearch()}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-950/60 transition hover:bg-emerald-500"
            >
              <Radar className="h-4 w-4" />
              Buscar &ldquo;{query}&rdquo; em {city}
            </button>
          </div>
        )}

        {/* No Results After Search */}
        {hasSearched && !loading && !error && filteredLeads.length === 0 && (
          <div className="mt-10 rounded-2xl border border-slate-800 bg-slate-900/50 px-6 py-12 text-center">
            <h3 className="text-base font-semibold text-white">
              Nenhuma empresa encontrada com esses filtros
            </h3>
            <p className="mx-auto mt-1.5 max-w-md text-xs text-slate-400">
              Tente aumentar o raio de busca (ex.: 10 km ou 25 km), limpar o campo de nicho para
              varrer todos os comércios da cidade ou ajustar os filtros acima.
            </p>
          </div>
        )}

        {/* Leads Grid */}
        {!loading && filteredLeads.length > 0 && (
          <section className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredLeads.map((lead) => (
              <LeadCard
                key={lead.id}
                lead={lead}
                crmStatus={crmMap[lead.id] ?? "Novo"}
                onCrmStatusChange={handleCrmStatusChange}
                onOpenPromptModal={setSelectedLeadForPrompt}
              />
            ))}
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-16 border-t border-slate-900 py-6 text-center text-xs text-slate-500">
        <div className="mx-auto max-w-7xl px-4">
          RadarWeb Pro • Dados públicos fornecidos por{" "}
          <a
            href="https://www.openstreetmap.org/copyright"
            target="_blank"
            rel="noopener noreferrer"
            className="text-slate-400 underline-offset-2 hover:text-emerald-400 hover:underline"
          >
            © OpenStreetMap contributors
          </a>{" "}
          (Nominatim &amp; Overpass API) — Sem chave de API, 100% gratuito.
        </div>
      </footer>

      {/* Prompt Generator Modal */}
      <PromptGeneratorModal
        lead={selectedLeadForPrompt}
        onClose={() => setSelectedLeadForPrompt(null)}
      />
    </div>
  );
}
