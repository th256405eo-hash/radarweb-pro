"use client";

import { useEffect, useMemo, useState } from "react";
import { X, Copy, Check, Sparkles, Plus, Wand2 } from "lucide-react";
import type { Lead } from "@/types/lead";
import { buildWebsitePrompt, type TargetBuilder } from "@/lib/prospecting";

interface PromptGeneratorModalProps {
  lead: Lead | null;
  onClose: () => void;
}

const TARGET_BUILDERS: TargetBuilder[] = ["Antigravity", "Lovable", "Bolt", "v0"];

const QUICK_DIFFERENTIALS = [
  "Atendimento rápido pelo WhatsApp",
  "Orçamento sem compromisso",
  "Agendamento online simplificado",
  "Estacionamento próprio no local",
  "Mais de 10 anos de experiência",
  "Seção com avaliações 5 estrelas do Google",
];

export function PromptGeneratorModal({ lead, onClose }: PromptGeneratorModalProps) {
  const [extraDifferentials, setExtraDifferentials] = useState("");
  const [targetBuilder, setTargetBuilder] = useState<TargetBuilder>("Antigravity");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setExtraDifferentials("");
    setCopied(false);
  }, [lead?.id]);

  useEffect(() => {
    if (!lead) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lead, onClose]);

  const generatedPrompt = useMemo(() => {
    if (!lead) return "";
    return buildWebsitePrompt(lead, extraDifferentials, targetBuilder);
  }, [lead, extraDifferentials, targetBuilder]);

  if (!lead) return null;

  const handleAppendDifferential = (text: string) => {
    setExtraDifferentials((prev) => {
      const trimmed = prev.trim();
      if (trimmed.toLowerCase().includes(text.toLowerCase())) return prev;
      return trimmed ? `${trimmed}\n- ${text}` : `- ${text}`;
    });
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedPrompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback textarea selection if clipboard API fails
      const el = document.createElement("textarea");
      el.value = generatedPrompt;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="prompt-modal-title"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl shadow-black/70"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 bg-slate-900/95 px-6 py-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
              <Sparkles className="h-3 w-3" />
              Gerador de Prompt Profissional
            </div>
            <h2 id="prompt-modal-title" className="mt-1.5 text-lg font-bold text-white">
              Site sob medida para {lead.name}
            </h2>
            <p className="text-xs text-slate-400">
              {lead.category} • Personalize os diferenciais e cole direto na sua IA construtora
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar modal"
            className="rounded-lg border border-slate-800 bg-slate-950/70 p-2 text-slate-400 transition hover:border-slate-700 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {/* Target AI Selector */}
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400">
              Plataforma de destino
            </label>
            <div className="flex flex-wrap gap-2">
              {TARGET_BUILDERS.map((builder) => (
                <button
                  key={builder}
                  type="button"
                  onClick={() => setTargetBuilder(builder)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                    targetBuilder === builder
                      ? "border-emerald-500 bg-emerald-500/15 text-emerald-300"
                      : "border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                  }`}
                >
                  <Wand2 className="h-3.5 w-3.5" />
                  {builder}
                </button>
              ))}
            </div>
          </div>

          {/* Extra Differentials Input */}
          <div>
            <label
              htmlFor="extra-differentials"
              className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400"
            >
              Diferenciais extras (atualiza o prompt em tempo real)
            </label>
            <textarea
              id="extra-differentials"
              rows={3}
              value={extraDifferentials}
              onChange={(e) => setExtraDifferentials(e.target.value)}
              placeholder="Ex.: Atendimento 24h, parcelamento em até 12x, entrega grátis na cidade, equipe especializada..."
              className="w-full rounded-xl border border-slate-700/80 bg-slate-950/90 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {QUICK_DIFFERENTIALS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => handleAppendDifferential(item)}
                  className="inline-flex items-center gap-1 rounded-full border border-slate-800 bg-slate-950/70 px-2.5 py-1 text-[11px] text-slate-300 transition hover:border-emerald-500/40 hover:text-emerald-300"
                >
                  <Plus className="h-3 w-3 text-emerald-400" />
                  {item}
                </button>
              ))}
            </div>
          </div>

          {/* Real-time Prompt Preview */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Prompt Estruturado (Pronto para colar)
              </label>
              <span className="text-[11px] text-slate-500">
                {generatedPrompt.length} caracteres
              </span>
            </div>
            <pre className="max-h-72 overflow-y-auto whitespace-pre-wrap rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-200">
              {generatedPrompt}
            </pre>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 bg-slate-900/95 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-700 bg-slate-800/70 px-4 py-2.5 text-xs font-semibold text-slate-300 transition hover:bg-slate-800 hover:text-white"
          >
            Fechar
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-lg transition active:scale-[0.99] ${
              copied
                ? "bg-emerald-500 shadow-emerald-900/50"
                : "bg-emerald-600 hover:bg-emerald-500 shadow-emerald-950/60"
            }`}
          >
            {copied ? (
              <>
                <Check className="h-4 w-4" />
                Prompt Copiado!
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                Copiar Prompt
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
