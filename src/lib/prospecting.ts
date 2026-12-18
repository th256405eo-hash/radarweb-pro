import type { CrmStatus, Lead } from "@/types/lead";

export type TargetBuilder = "Antigravity" | "Lovable" | "Bolt" | "v0";

interface NicheDesignGuide {
  palette: string;
  typography: string;
  vibe: string;
  sections: string[];
}

function getNicheDesignGuide(category: string, name: string): NicheDesignGuide {
  const text = `${category} ${name}`.toLowerCase();

  if (/cl[ií]nica|m[eé]dic|odonto|dent|sa[uú]de|fisio|psico|farm[aá]cia|hospital/.test(text)) {
    return {
      palette: "Azul petróleo/celeste sereno (#0EA5E9), branco limpo (#FFFFFF), cinza suave (#F8FAFC) e detalhes em verde-esmeralda (#10B981) transmitindo confiança e saúde",
      typography: "Sans-serif moderna e legível (Plus Jakarta Sans ou Inter) com excelente hierarquia e conforto visual",
      vibe: "Clean, acolhedor, clínico, confiável e humanizado",
      sections: [
        "Hero com título de impacto focado em bem-estar, selo de confiança e botão flutuante/principal para agendar consulta pelo WhatsApp",
        "Grade de Especialidades e Tratamentos com ícones modernos",
        "Seção 'Sobre a Clínica / Equipe' com credenciais e atendimento humanizado",
        "Depoimentos de pacientes e avaliações",
        "Localização interativa com horários de atendimento e botão direto para o Google Maps",
      ],
    };
  }

  if (/restaurante|pizzaria|lanche|hamburg|caf[eé]|bar|padaria|sorvete|confeitaria|comida/.test(text)) {
    return {
      palette: "Fundo grafite quente (#18181B) ou creme artesanal (#FFFBEB), âmbar/laranja apetitoso (#D97706) e vermelho vinho (#991B1B)",
      typography: "Títulos editoriais elegantes (Playfair Display) combinados com corpo limpo (Inter)",
      vibe: "Gastronômico, convidativo, sensorial e com foco em pedidos/reservas rápidas",
      sections: [
        "Hero em tela cheia com destaque para o carro-chefe da casa e botões 'Ver Cardápio' e 'Pedir / Reservar no WhatsApp'",
        "Cardápio em destaque dividido por categorias com fotos sugestivas e badges de 'Mais Pedido'",
        "Nossa História & Ingredientes Selecionados",
        "Avaliações de clientes e galeria do ambiente",
        "Horário de funcionamento, delivery/retirada e mapa de localização",
      ],
    };
  }

  if (/oficina|mec[aâ]nica|auto|moto|pneu|funilaria|borracharia|ve[ií]culo/.test(text)) {
    return {
      palette: "Grafite escuro (#0F172A), laranja industrial vibrante (#F97316) ou amarelo segurança (#EAB308) e cinza metálico (#CBD5E1)",
      typography: "Forte e geométrica (Space Grotesk ou Montserrat) com leitura direta",
      vibe: "Robusto, técnico, ágil, transparente e de alta confiança",
      sections: [
        "Hero direto ao ponto: diagnóstico rápido, garantia de serviço e botão 'Solicitar Orçamento no WhatsApp'",
        "Serviços realizados (Revisão Preventiva, Freios, Suspensão, Injeção Eletrônica, Troca de Óleo, etc.)",
        "Por que escolher nossa oficina (transparência, peças de qualidade, agilidade)",
        "Depoimentos de motoristas atendidos",
        "Endereço, rotas no Google Maps e horário de atendimento",
      ],
    };
  }

  if (/sal[aã]o|beleza|est[eé]tica|barbearia|cabel|spa|manicure|cosm[eé]tico/.test(text)) {
    return {
      palette: "Preto sofisticado (#09090B) ou off-white luxuoso (#FAF7F5) com detalhes em dourado champanhe (#D4AF37) ou rose gold (#E11D48)",
      typography: "Elegante e contemporânea (Cormorant Garamond para títulos + Inter para textos)",
      vibe: "Sofisticado, editorial, autoestima e experiência premium",
      sections: [
        "Hero luxuoso com foco em transformação e botão 'Agendar Horário pelo WhatsApp'",
        "Menu de Serviços & Procedimentos com descrições claras",
        "Galeria de resultados / portfólio visual",
        "Sobre os profissionais e estrutura do espaço",
        "Depoimentos, localização e horários de funcionamento",
      ],
    };
  }

  if (/advocacia|advogad|jur[ií]dic|direito|cart[oó]rio|contabil|imobili[aá]ria/.test(text)) {
    return {
      palette: "Azul marinho profundo (#0F172A), dourado sóbrio (#C5A059), branco puro (#FFFFFF) e cinza ardósia (#475569)",
      typography: "Clássica e autoritária (Merriweather ou Lora para títulos + Inter para corpo)",
      vibe: "Institucional, sóbrio, ético e com forte percepção de autoridade",
      sections: [
        "Hero institucional com proposta de valor clara e botão 'Agendar Atendimento / Falar com Especialista'",
        "Áreas de Atuação organizadas em cards objetivos",
        "Sobre o Escritório, missão, valores e experiência",
        "Perguntas Frequentes (FAQ) para gerar segurança ao cliente",
        "Contato direto, WhatsApp, endereço completo e mapa",
      ],
    };
  }

  if (/pet|vet|animal|ra[cç][aã]o|tosa/.test(text)) {
    return {
      palette: "Verde-água vibrante (#14B8A6), laranja amigável (#FB923C), branco limpo (#FFFFFF) e azul escuro acolhedor (#1E293B)",
      typography: "Arredondada e amigável (Nunito ou Plus Jakarta Sans)",
      vibe: "Alegre, cuidadoso, afetuoso e prático para tutores",
      sections: [
        "Hero acolhedor com foco no cuidado com pets e botão 'Agendar Banho & Tosa / Atendimento no WhatsApp'",
        "Serviços & Produtos (Banho e Tosa, Rações, Acessórios, Consultas/Vacinas)",
        "Diferenciais no cuidado e segurança dos animais",
        "Galeria de pets felizes e avaliações dos tutores",
        "Horário de atendimento, entrega local e localização no Google Maps",
      ],
    };
  }

  return {
    palette: "Azul escuro moderno (#0F172A), esmeralda de destaque (#10B981) e superfícies limpas de alto contraste",
    typography: "Sans-serif moderna (Inter ou Plus Jakarta Sans)",
    vibe: "Profissional, moderno, confiável e focado em conversão local",
    sections: [
      "Hero com proposta de valor clara e botão de contato imediato no WhatsApp",
      "Principais Produtos / Serviços em destaque",
      "Diferenciais competitivos e credibilidade local",
      "Depoimentos de clientes da região",
      "Localização, horários de atendimento e link para o Google Maps",
    ],
  };
}

export function buildWhatsAppMessage(lead: Lead): string {
  const situation =
    lead.classification === "so_rede_social"
      ? `Notei que vocês já estão presentes nas redes sociais, mas ainda não contam com um site próprio profissional no Google.`
      : `Notei que a empresa aparece no mapa, mas ainda não possui um site próprio profissional para captar clientes que pesquisam no Google.`;

  return [
    `Olá, equipe da ${lead.name}! Tudo bem?`,
    ``,
    `Encontrei o trabalho de vocês no segmento de ${lead.category} aqui na região e gostei muito! ${situation}`,
    ``,
    `Eu desenvolvo sites modernos, rápidos e 100% focados em gerar contatos no WhatsApp para empresas locais — com visual profissional, botão direto de atendimento, localização no Google Maps e otimização para aparecer melhor nas buscas.`,
    ``,
    `Posso preparar uma prévia rápida sem compromisso mostrando como ficaria o site da ${lead.name}?`,
  ].join("\n");
}

export function buildWhatsAppUrl(lead: Lead): string | null {
  if (!lead.whatsappDigits) return null;
  const text = encodeURIComponent(buildWhatsAppMessage(lead));
  return `https://wa.me/${lead.whatsappDigits}?text=${text}`;
}

export function buildWebsitePrompt(
  lead: Lead,
  extraDifferentials: string,
  targetBuilder: TargetBuilder = "Antigravity"
): string {
  const guide = getNicheDesignGuide(lead.category, lead.name);
  const cleanExtras = extraDifferentials.trim();

  const contactLine = lead.phoneFormatted
    ? `${lead.phoneFormatted}${lead.whatsappDigits ? ` (Link direto WhatsApp: https://wa.me/${lead.whatsappDigits})` : ""}`
    : "Inserir botão de WhatsApp configurável com número de contato da empresa";

  const hoursLine = lead.openingHours
    ? lead.openingHours
    : "Segunda a Sexta das 08h às 18h, Sábado das 08h às 12h (ajustável)";

  const socialLine = [
    lead.instagram ? `Instagram: ${lead.instagram}` : null,
    lead.facebook ? `Facebook: ${lead.facebook}` : null,
  ]
    .filter(Boolean)
    .join(" | ");

  return `Crie um site institucional moderno, responsivo e de alta conversão (otimizado para SEO local e dispositivos móveis) usando Next.js/React e Tailwind CSS para a empresa abaixo (prompt otimizado para ${targetBuilder}):

=== DADOS REAIS DA EMPRESA ===
- Nome da Empresa: ${lead.name}
- Segmento / Nicho: ${lead.category}
- Endereço: ${lead.address}
- Telefone / WhatsApp: ${contactLine}
- Horário de Funcionamento: ${hoursLine}
- Google Maps: ${lead.googleMapsUrl}${socialLine ? `\n- Redes Sociais: ${socialLine}` : ""}

=== DIREÇÃO VISUAL E ESTILO ===
- Identidade & Tom: ${guide.vibe}
- Paleta de Cores: ${guide.palette}
- Tipografia: ${guide.typography}
- Requisitos de UX: Layout limpo, animações sutis, carregamento ultrarrápido, contraste impecável e foco total em conversão para WhatsApp.

=== ESTRUTURA DE SEÇÕES OBRIGATÓRIAS ===
1. Cabeçalho fixo com logotipo tipográfico de "${lead.name}", menu âncora suave e botão CTA "Falar no WhatsApp".
${guide.sections.map((section, idx) => `${idx + 2}. ${section}.`).join("\n")}
${guide.sections.length + 2}. Rodapé completo com endereço, horários, link do Google Maps, redes sociais e botão flutuante de WhatsApp no canto inferior direito.

=== DIFERENCIAIS E OBSERVAÇÕES EXTRAS ===
${cleanExtras || "- Atendimento personalizado na região, qualidade comprovada e resposta rápida via WhatsApp."}

=== DETALHES TÉCNICOS ===
- Copywriting persuasivo em Português do Brasil (pt-BR), sem textos "Lorem Ipsum".
- Metatags de SEO local (title, description e Open Graph) com o nome da empresa e cidade.
- 100% responsivo (mobile-first), pronto para publicação imediata.`;
}

function escapeCsvCell(value: string | null | undefined): string {
  const str = (value ?? "").replace(/\r?\n/g, " ").trim();
  if (/[",;]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportLeadsToCsv(
  leads: Lead[],
  crmMap: Record<string, CrmStatus>,
  cityLabel: string
): void {
  const headers = [
    "Nome",
    "Categoria",
    "Classificação",
    "Prioridade",
    "Status Prospecção",
    "Telefone",
    "WhatsApp",
    "Endereço",
    "Site",
    "Rede Social",
    "Horário",
    "Google Maps",
  ];

  const rows = leads.map((lead) => [
    lead.name,
    lead.category,
    lead.classificationLabel,
    lead.priorityLabel,
    crmMap[lead.id] ?? "Novo",
    lead.phoneFormatted ?? "",
    lead.whatsappDigits ? `https://wa.me/${lead.whatsappDigits}` : "",
    lead.address,
    lead.website ?? "",
    lead.socialLink ?? "",
    lead.openingHours ?? "",
    lead.googleMapsUrl,
  ]);

  const csvLines = [
    headers.map(escapeCsvCell).join(";"),
    ...rows.map((row) => row.map(escapeCsvCell).join(";")),
  ];

  // UTF-8 BOM so Microsoft Excel opens Portuguese accents properly
  const csvContent = "\uFEFF" + csvLines.join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const safeCity = cityLabel
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 32);

  const dateStamp = new Date().toISOString().slice(0, 10);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `radarweb-pro-${safeCity || "leads"}-${dateStamp}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
