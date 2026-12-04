# Skill: captura de artigo do LinkedIn → projeto (linkedin-article-capture)

Data: 2026-12-04
Status: implementado (`.opencode/skills/linkedin-article-capture/SKILL.md`; teste e2e pendente)

## Intent / por quê

Automatizar o fluxo que foi feito manualmente hoje: dado uma URL de artigo do
LinkedIn, o agente captura metadados, corpo e imagens, escreve o Markdown no
projeto, cria/atualiza as entradas de JSON e **já gera a versão traduzida do
outro idioma** — deixando tudo pronto com `lint` + `build` verdes.

## Goals

- Um comando de agente: "captura esse artigo <url>" → arquivos escritos no repo.
- Fidelidade ao original (texto, citações, listas, imagens inline).
- Ambos os locales (`pt-br` e `en`) preenchidos em toda invocação: `.md` +
  entrada no `posts.<locale>.json`, com título/resumo traduzidos.
- Idempotente: mesma URL de novo = atualiza os arquivos existentes, não duplica.
- Validação final: `npm run lint` + `npm run build`, conferindo que as rotas
  `/{locale}/posts/<slug>` foram geradas.

## Non-goals

- Artigos atrás de login wall (skill reporta e para; nunca inventa conteúdo).
- Scraping de comentários/likes, agendamento, publicação automática no LinkedIn.
- Genérico pra qualquer blog — é específico desta estrutura de projeto.

## Constraints

- LinkedIn é servido via SSR público para guest (verificado hoje); o `og:description`
  é inútil (primeiro bloco do texto), então **resumo é escrito pelo agente**.
- Metadados confiáveis vêm do JSON-LD do `<head>` (`headline`, `datePublished`)
  e do `og:image`.
- URLs de imagem do LinkedIn expiram, exceto as com `e=2147483647` — sempre
  baixar para `public/images/posts/` e referenciar caminho local.
- Convenção OpenCode: skill em `.opencode/skills/<id>/SKILL.md` (id kebab-case,
  `description` clara pra descoberta).

## Approaches consideradas

- **A (escolhida): skill só-instrucional** — `SKILL.md` com o workflow passo a
  passo usando as ferramentas que o agente já tem (fetch, shell p/ download de
  imagens, write p/ arquivos). Flexível a mudanças de markup, zero manutenção.
- B: skill + script auxiliar de extração — extração determinística, mas vira
  código a manter contra mudanças de markup do LinkedIn e exige runtime próprio;
  o ganho sobre o julgamento do agente não justifica.
- C: ferramenta de build/importação fora da skill — overkill para um fluxo
  sob demanda.

## Design (o como)

### Local

`.opencode/skills/linkedin-article-capture/SKILL.md` — um arquivo só, com
`name` e `description` (disparador: pedido de capturar/publicar artigo do
LinkedIn, ou URL de `linkedin.com/pulse/`).

### Workflow codificado

1. **Entrada:** URL do artigo. Detectar se o slug/id já existe no JSON
   (mesma URL canônica, sem `?trackingId`) → modo atualização senão criação.
2. **Fetch:** HTML da página (`webfetch`). Se truncado/bloqueado (wall de
   login), reportar e parar. Fallback: fetch em texto.
3. **Metadados:** JSON-LD do `<head>` (`headline`, `datePublished`) + `og:title`
   + `og:image` (usar variante `e=2147483647`). Idioma de origem: `pt.linkedin.com`
   ou conteúdo em PT → fonte `pt-br`, senão `en`.
4. **Corpo:** blocos `data-test-id="publishing-text-block"` (h3 → `##`/`###`,
   p, blockquote, ul) e `publishing-image-block`; remover ruído
   ("Recommended by LinkedIn"). Título de seção vira heading; citação vira
   blockquote; URLs viram links GFM.
5. **Imagens:** capa → `public/images/posts/<slug>.<ext>`; inline →
   `<slug>-1.<ext>`, `<slug>-2.<ext>`… (extensão por magic bytes, via curl).
   Markdown referencia só caminho local.
6. **Slug:** kebab-case derivado do título/URL, confirmado em caso de dúvida;
   no modo atualização, reutilizar o `id` existente.
7. **Escrita PT/EN (obrigatória nos dois):**
   - `src/data/content/posts/<slug>.<locale>.md` no idioma de origem (fiel) e
     no outro idioma (tradução fiel, mesmos blocos e mesmos caminhos de imagem);
   - entrada em `posts.<locale>.json` nos dois arquivos: `id`, `title`,
     `summary` (1-2 frases escritas pelo agente; traduzidas no outro locale),
     `url` (canônica), `publishedAt` (`YYYY-MM-DD`), `source: "linkedin"`,
     `image` (caminho local da capa).
8. **Validação:** `npm run lint` → `npm run build` → confirmar as duas rotas
   `/{locale}/posts/<slug>` no output do build. Falhar = reportar, não entregar
   como concluído.

### Decisões minhas (calls)

- Sem script auxiliar (abordagem A).
- Tradução automática em toda invocação (decisão do usuário).
- Resumo escrito pelo agente, não extraído do LinkedIn.
- Atualização por URL canônica; slug novo só quando não há match.
- Imagens sempre localizadas (nunca hotlink pra CDN do LinkedIn).

## Pendências (builder)

- Escrever o `SKILL.md` seguindo as convenções da skill `writing-skills`
  (requer permissão do usuário).
- Testar o fluxo de ponta a ponta numa URL real (o próprio artigo de exemplo
  serve como caso de atualização).
