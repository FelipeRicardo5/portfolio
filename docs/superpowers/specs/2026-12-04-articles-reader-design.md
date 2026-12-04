# Artigos no site — leitor com Markdown no repositório (Opção A)

Data: 2026-12-04
Status: aguardando aprovação

## Intent / por quê

Permitir ler os artigos completos direto no site, mantendo o LinkedIn como opção
secundária. Hoje o site só tem título + resumo e um link externo pro LinkedIn
(`PostCard` → `post.url`).

## Goals

- Ler o artigo completo em `/{locale}/posts/{slug}` sem sair do site.
- LinkedIn permanece como link secundário, no card e na página do artigo.
- URL compartilhável, botão voltar do navegador funcionando, SEO por artigo.
- Deixar as costuras certas pra migrar depois pro Modelo C (MDX) sem refazer nada.

## Non-goals

- Sync/automação com LinkedIn (scraping) — descartado (frágil, ToS).
- Componentes ricos no corpo do artigo (callouts, highlighting custom) — fica pro C.
- Comentários, posts relacionados, tags, sistema de newsletter.

## Constraints

- Next 16.2.4: ler `node_modules/next/dist/docs/` antes de codar (regra do AGENTS.md).
  `node_modules` não está instalado → `npm install` é o primeiro passo de execução.
- Site é SPA por painéis (`PanelProvider`); o artigo vira rota própria fora dos painéis.
- i18n: `en` + `pt-br`, conteúdo por locale.
- Tailwind v4 com CSS vars (tema claro/escuro via next-themes).

## Approaches consideradas

- **A (escolhida): rota dedicada + Markdown no repo.** SEO, URL, back button,
  leitura sem JS. Custo: sai do esquema de painéis na página do artigo (aceitável —
  o header já navega por rotas).
- B: leitor em modal dentro do painel — sem URL/SEO, ruim pra texto longo. Descartada.
- C: MDX com componentes — mais poder, tooling bem mais pesado; vira evolução futura
  desta implementação, não ponto de partida.

## Design

### Contrato de conteúdo

- Corpo do artigo: `src/data/content/posts/<slug>.<locale>.md`
  (ex.: `websockets-vs-long-polling.pt-br.md`).
- **Sem frontmatter**: metadados continuam no JSON existente
  (`src/data/content/posts.<locale>.json`) — fonte única de `title`, `summary`,
  `publishedAt`, `image`, `url`. O markdown é só o corpo.
- **Slug = `id` do JSON** (contrato entre lista e rota).
- Se o JSON tem o item mas o `.md` falta no locale → `notFound()` (call: erro
  honesto de conteúdo, sem fallback silencioso pro outro idioma).

### Loader — ponto de troca #1 (fronteira pro C)

`src/lib/posts.ts`, único lugar que lê arquivos de conteúdo:

- `getPostSlugs(locale)` → slugs a partir do JSON (alimenta `generateStaticParams`).
- `getPostBody(locale, slug)` → `string | null` (lê o `.md`).
- `getReadingTime(markdown)` → estimativa em minutos (palavras ÷ 200).

### Renderização — ponto de troca #2 (fronteira pro C)

- `src/components/site/article-body.tsx`: server component que recebe markdown e
  devolve o corpo renderizado (`react-markdown` + `remark-gfm`).
- Estilo: `prose` do `@tailwindcss/typography` ajustado pras CSS vars do tema
  (claro/escuro) em `globals.css`.
- **Migração pro C** = trocar a implementação interna de `getPostBody` (compilar
  MDX) e de `ArticleBody` (componentes JSX). Rota, cards, JSON e labels não mudam.

### Rota

`src/app/[locale]/posts/[slug]/page.tsx`:

- `generateStaticParams` dos slugs do JSON; `notFound()` se não houver body.
- `generateMetadata`: `title`/`description` do JSON, `openGraph.type: "article"`,
  canonical `/{locale}/posts/{slug}`, hreflang pros dois locales.
- JSON-LD `BlogPosting`.
- Layout: `SiteHeader` + coluna de leitura (`max-w-3xl`) + `SiteFooter`, sem
  sidebar de painéis.
- Ordem do conteúdo: link `← Artigos`, label mono `GET /posts/{slug}` (padrão
  visual dos cards), título, data + reading time, imagem de capa, corpo,
  rodapé do artigo: `Ver no LinkedIn ↗` + volta pros artigos.

### Navegação e labels

- `PostCard`: link primário interno `/{locale}/posts/{id}`; secundário externo
  pro LinkedIn.
- Labels novos em `portfolio-content.ts` (os dois locales):
  - `readMoreLabel` → repurposado: "Ler artigo" / "Read article" (link interno).
  - `viewOnLinkedInLabel` (novo): "Ver no LinkedIn" / "View on LinkedIn".
  - `backToArticlesLabel` (novo): "← Artigos" / "← Articles".
- **Voltar aos artigos**: link `/{locale}` + sync de hash no `PanelProvider`
  (lê `#posts` ao montar, grava hash ao trocar painel) pra cair no painel de
  artigos. Call: pequeno, melhora deep-link do site inteiro; cortável se achar
  muito.

### SEO / metadados

- Página de artigo gera metadata própria + JSON-LD `BlogPosting`
  (headline, datePublished, image, author, sameAs LinkedIn).

### Dependências

- `react-markdown` + `remark-gfm` (render server-side, sem hidratação client).
- `@tailwindcss/typography` (dev).
- Descartado: `marked` (gera HTML string → `dangerouslySetInnerHTML`, menos seguro
  e menos React-idiomático).

## Decisões minhas (calls)

1. Markdown puro sem frontmatter; JSON continua dono dos metadados.
2. `notFound()` quando falta body no locale (sem fallback).
3. Reading time estimado no loader (palavras ÷ 200).
4. Sync de hash do `PanelProvider` pra deep-link de painel.
5. Capa do artigo movida pra `public/images/posts/<slug>.<ext>` em vez da URL
   do LinkedIn — **a URL atual do `image` no JSON expirou em ~01/10/2026**
   (parâmetro `e=` da CDN), então a imagem do card já deve estar quebrada.

## Pendências (fora do escopo do builder)

- **Usuário**: colar o Markdown dos artigos (os dois locales) nos `.md`.
  O builder cria os arquivos com corpo vazio/placeholder.
- **Usuário**: salvar a imagem de capa em `public/images/posts/` (a do LinkedIn
  expirou) ou fornecer outra.
- **Builder**: `npm install`, ler os docs do Next 16 em
  `node_modules/next/dist/docs/` (rotas, metadata, generateStaticParams) antes
  de escrever código.
