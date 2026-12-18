"use client";

import { useState } from "react";
import {
  MapPin,
  Phone,
  Clock,
  Globe,
  ExternalLink,
  MessageCircle,
  Sparkles,
  Share2,
  Check,
  Copy,
  Building2,
} from "lucide-react";
import type { CrmStatus, Lead } from "@/types/lead";
import { buildWhatsAppMessage, buildWhatsAppUrl } from "@/lib/prospecting";

interface LeadCardProps {
  lead: Lead;
  crmStatus: CrmStatus;
  onCrmStatusChange: (leadId: string, status: CrmStatus) => void;
  onOpenPromptModal: (lead: Lead) => void;
}

const CRM_OPTIONS: CrmStatus[] = ["Novo", "Contatado", "Negociando"];

export function LeadCard({
  lead,
  crmStatus,
  onCrmStatusChange,
  onOpenPromptModal,
}: LeadCardProps) {
  const [copiedPitch, setCopiedPitch] = useState(false);

  const whatsappUrl = buildWhatsAppUrl(lead);

  const badgeConfig =
    lead.classification === "sem_site"
      ? {
          text: "SEM SITE",
          subtext: "Prioridade Máxima",
          className:
            "bg-emerald-500/15 text-emerald-300 border-emerald-500/40 shadow-[0_0_12px_rgba(16,185,129,0.15)]",
          dotClass: "bg-emerald-400",
        }
      : lead.classification === "so_rede_social"
      ? {
          text: "SÓ REDE SOCIAL",
          subtext: "Alta Prioridade",
          className: "bg-amber-500/15 text-amber-300 border-amber-500/40",
          dotClass: "bg-amber-400",
        }
      : {
          text: "TEM SITE",
          subtext: "Site Próprio",
          className: "bg-slate-800/90 text-slate-300 border-slate-700",
          dotClass: "bg-sky-400",
        };

  const crmBadgeStyle =
    crmStatus === "Negociando"
      ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-300"
      : crmStatus === "Contatado"
      ? "border-sky-500/50 bg-sky-500/15 text-sky-300"
      : "border-slate-700 bg-slate-800/80 text-slate-300";

  const handleCopyPitch = async () => {
    try {
      await navigator.clipboard.writeText(buildWhatsAppMessage(lead));
      setCopiedPitch(true);
      setTimeout(() => setCopiedPitch(false), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <article className="group relative flex flex-col justify-between rounded-2xl border border-slate-800/90 bg-slate-900/75 p-5 transition-all duration-200 hover:border-emerald-500/40 hover:bg-slate-900 hover:shadow-xl hover:shadow-emerald-950/30">
      <div>
        {/* Top Row: Classification Badge + CRM Status */}
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold tracking-wide ${badgeConfig.className}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${badgeConfig.dotClass}`} />
              {badgeConfig.text}
            </span>
            {lead.classification === "sem_site" && (
              <span className="hidden text-[11px] font-medium text-emerald-400/90 sm:inline">
                • {badgeConfig.subtext}
              </span>
            )}
          </div>

          <select
            aria-label={`Status de prospecção para ${lead.name}`}
            value={crmStatus}
            onChange={(e) => onCrmStatusChange(lead.id, e.target.value as CrmStatus)}
            className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-medium outline-none transition focus:ring-2 focus:ring-emerald-500/50 ${crmBadgeStyle}`}
          >
            {CRM_OPTIONS.map((opt) => (
              <option key={opt} value={opt} className="bg-slate-900 text-slate-100">
                {opt}
              </option>
            ))}
          </select>
        </div>

        {/* Title & Category */}
        <div className="mb-4">
          <h3 className="text-lg font-semibold leading-snug text-white group-hover:text-emerald-300 transition-colors">
            {lead.name}
          </h3>
          <div className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-slate-400">
            <Building2 className="h-3.5 w-3.5 text-emerald-500/80" />
            <span>{lead.category}</span>
          </div>
        </div>

        {/* Details List */}
        <div className="space-y-2.5 text-sm text-slate-300">
          <div className="flex items-start gap-2.5">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
            <span className="leading-relaxed text-slate-300">{lead.address}</span>
          </div>

          <div className="flex items-center gap-2.5">
            <Phone className="h-4 w-4 shrink-0 text-slate-500" />
            {lead.phoneFormatted ? (
              <span className="font-medium text-slate-200">{lead.phoneFormatted}</span>
            ) : (
              <span className="text-xs italic text-slate-500">
                Telefone não cadastrado no OpenStreetMap
              </span>
            )}
          </div>

          {lead.openingHours && (
            <div className="flex items-start gap-2.5">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
              <span className="text-xs text-slate-400">{lead.openingHours}</span>
            </div>
          )}

          {lead.website && (
            <div className="flex items-center gap-2.5">
              <Globe className="h-4 w-4 shrink-0 text-sky-400" />
              <a
                href={lead.website}
                target="_blank"
                rel="noopener noreferrer"
                className="truncate text-xs text-sky-400 underline-offset-2 hover:underline"
              >
                {lead.website.replace(/^https?:\/\//i, "")}
              </a>
            </div>
          )}

          {!lead.website && lead.socialLink && (
            <div className="flex items-center gap-2.5">
              <Share2 className="h-4 w-4 shrink-0 text-amber-400" />
              <a
                href={lead.socialLink}
                target="_blank"
                rel="noopener noreferrer"
                className="truncate text-xs text-amber-300 underline-offset-2 hover:underline"
              >
                {lead.socialLink.replace(/^https?:\/\//i, "")}
              </a>
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-5 space-y-2 border-t border-slate-800/80 pt-4">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {whatsappUrl ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                if (crmStatus === "Novo") {
                  onCrmStatusChange(lead.id, "Contatado");
                }
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3.5 py-2.5 text-xs font-semibold text-white shadow-sm shadow-emerald-950 transition hover:bg-emerald-500 active:scale-[0.99]"
            >
              <MessageCircle className="h-4 w-4" />
              Chamar no WhatsApp
            </a>
          ) : (
            <button
              type="button"
              onClick={handleCopyPitch}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-3.5 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-emerald-500/40 hover:bg-slate-800"
              title="Sem telefone no OSM — copie a mensagem comercial para enviar após consultar o Google Maps"
            >
              {copiedPitch ? (
                <>
                  <Check className="h-4 w-4 text-emerald-400" />
                  Abordagem Copiada!
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 text-slate-400" />
                  Copiar Abordagem
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => onOpenPromptModal(lead)}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/20 hover:text-emerald-200 active:scale-[0.99]"
          >
            <Sparkles className="h-4 w-4" />
            Gerar Prompt do Site
          </button>
        </div>

        <a
          href={lead.googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-slate-700 hover:bg-slate-800/70 hover:text-white"
        >
          <MapPin className="h-3.5 w-3.5 text-emerald-400" />
          Ver no Google Maps
          <ExternalLink className="h-3 w-3 opacity-60" />
        </a>
      </div>
    </article>
  );
}
