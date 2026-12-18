# RadarWeb Pro

Aplicação web em **Next.js (App Router)**, **TypeScript** e **Tailwind CSS** para prospecção comercial local de empresas que ainda não possuem site próprio — utilizando exclusivamente **APIs públicas gratuitas do OpenStreetMap** (Nominatim + Overpass API), sem necessidade de cartão de crédito ou chave de API.

## Funcionalidades

- **Busca gratuita via OpenStreetMap:**
  - Geocodificação de cidade/bairro via **Nominatim API** (ou geolocalização do navegador).
  - Varredura de estabelecimentos (`node` e `way` com tags `shop`, `amenity`, `office`, `craft`, `healthcare`) via **Overpass API** com fallback automático de servidores públicos.
- **Classificação inteligente no servidor:**
  1. **Sem Site** (`Prioridade Máxima`)
  2. **Apenas Rede Social** (`Alta Prioridade` — Instagram, Facebook, Linktree, etc.)
  3. **Com Site Próprio**
- **Prospecção rápida:**
  - Sugestões rápidas de nicho (Clínica, Restaurante, Oficina, Salão de Beleza, Advocacia, Pet Shop).
  - Botão **Chamar no WhatsApp** com mensagem comercial persuasiva personalizada.
  - Link direto para abrir a localização no **Google Maps**.
- **Modal Gerador de Prompt para Criação de Site:**
  - Monta automaticamente um prompt estruturado com os dados reais do lead e direção visual adequada ao nicho, pronto para colar no **Antigravity**, **Lovable**, **Bolt** ou **v0**, com edição de diferenciais em tempo real.
- **Mini-CRM local e Exportação:**
  - Status por lead (`Novo`, `Contatado`, `Negociando`) salvo em `localStorage`.
  - Exportação dos leads filtrados em **CSV** (compatível com Excel em UTF-8).

## Como rodar localmente

```bash
npm install
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000).

## Deploy na Vercel

Basta importar este repositório no painel da [Vercel](https://vercel.com/new). Nenhuma variável de ambiente é necessária.
