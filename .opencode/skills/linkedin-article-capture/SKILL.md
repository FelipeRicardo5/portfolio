---
name: LinkedIn Article Capture
description: Captura um artigo público do LinkedIn (metadados, corpo, imagens) e escreve no projeto — Markdown nos dois idiomas (pt-br e en), entradas novas ou atualizadas nos posts JSON, imagens em public/images/posts — terminando com lint e build. Use quando o usuário compartilhar uma URL linkedin.com/pulse/ ou pedir para importar/publicar um artigo do LinkedIn neste projeto. Capture a LinkedIn article and write it into this portfolio for both locales.
---

# LinkedIn Article Capture

Importa um artigo público do LinkedIn para este projeto, fiel ao original,
no idioma de origem **e já traduzido para o outro locale**.

## Arquivos envolvidos

- Corpo: `src/data/content/posts/<slug>.<locale>.md` (locales: `pt-br`, `en`)
- Metadados: `src/data/content/posts.pt-br.json` e `src/data/content/posts.en.json`
  — array de `Post`; manter a formatação do arquivo (indentação de 2 espaços) e a
  ordem dos campos: `id`, `title`, `summary`, `url`, `publishedAt`, `source`, `image`
- Imagens: `public/images/posts/` — capa `<slug>.<ext>`; inline `<slug>-1.<ext>`, `<slug>-2.<ext>`…
- O tipo `Post` em `src/types/portfolio.ts` não muda nesta skill

## Workflow

### 1. Entrada e modo

Entrada: URL do artigo (`linkedin.com/pulse/...`).

- Canonicalize a URL: remova a query string (ex.: `?trackingId=...`).
- Carregue os dois `posts.<locale>.json`. Se alguma entrada tiver `url` igual à
  canônica → **modo atualização**: reutilize o `id` dela como slug (nunca renomeie
  rotas existentes) e atualize os campos. Caso contrário → **modo criação**.

### 2. Fetch

- `webfetch` com `format: "html"` na URL canônica. O LinkedIn serve SSR para
  guest; o `<head>` vem primeiro (JSON-LD, og:*) e o corpo está em
  `<div data-test-id="article-content-blocks">`.
- **Wall de login:** se o corpo do artigo não estiver presente (apenas
  "Sign in to view more content"), pare e reporte. Nunca invente ou resuma
  conteúdo de uma página bloqueada.
- Se o HTML vier truncado antes do corpo, refaça com `format: "text"`.

### 3. Metadados

- `datePublished` e `headline` do `<script type="application/ld+json">` no head
  (`datePublished` ISO → `YYYY-MM-DD` = os 10 primeiros caracteres).
- `og:title` como alternativa de título.
- Capa: `og:image` — use **sempre a variante com `e=2147483647`** (não expira;
  URLs com `e=<timestamp>` antigo retornam 403). A capa também aparece em
  `<figure class="cover-img">`.
- **Idioma de origem:** julgue pelo conteúdo do artigo (PT → `pt-br`; EN → `en`).
  Se ambígued, pergunte antes de escrever. O outro locale é alvo de tradução
  obrigatória.

### 4. Corpo (fiel, sem resumir)

Extraia dos blocos, excluindo ruído (`Recommended by LinkedIn`, "DevNotes",
rodapé de curtir/comentar/compartilhar, "Others also viewed"):

- `publishing-text-block`:
  - `h3` → `##`; se o texto casar com `^\d+\.\d+` (ex.: "3.1 …") → `###`
  - `p` → parágrafo (preserve aspas curvas, setas → e a redação original)
  - `blockquote` → `> `
  - `ul`/`li` → `- `
  - itálicos (`span.italic`) → `*texto*`
  - links: use o href real; desembrulhe redirs
    (`linkedin.com/redir/redirect?url=<url-encoded>` → a URL interna decodificada)
- `publishing-image-block`: vira imagem no Markdown (ver passo 5)
- Listas de referências no final (URLs soltas) ficam como itens de lista — o
  GFM faz o auto-link

### 5. Imagens (sempre localizadas, nunca hotlink)

- Baixe com `curl.exe -sSL` para `public/images/posts/`; determine a extensão
  pelos magic bytes do arquivo (`89 50` → png, `FF D8` → jpg, `52 49` → webp).
- Capa → `<slug>.<ext>`; inline → `<slug>-1.<ext>`, `-2`… na ordem do artigo.
- No Markdown use só caminho local: `![alt descritivo](/images/posts/<slug>-1.png)`.
- No JSON, `image` = caminho local da capa (`/images/posts/<slug>.<ext>`).

### 6. Slug

- Kebab-case e conciso, derivado do título (ex.:
  "WebSockets vs Long Polling: O que são?" → `websockets-vs-long-polling`).
- Ao derivar do segmento da URL, remova o sufixo de autoria/código
  (ex.: `-felipe-ricardo-i02rf`).
- Modo atualização: sempre o `id` existente. Em caso de dúvida no modo criação,
  proponha e confirme com o usuário antes de escrever.

### 7. Escrita nos dois locales (obrigatório)

Para `pt-br` e `en`, nos modos criação e atualização:

- `<slug>.<locale>.md` — original fiel no idioma de origem; tradução fiel no
  outro (mesmos blocos, mesmos caminhos de imagem; URLs e código não traduzidos).
- Entrada no `posts.<locale>.json` correspondente:
  - `id`: slug
  - `title`: título no idioma do arquivo (traduzido quando necessário)
  - `summary`: **1–2 frases escritas por você** a partir do conteúdo — o
    `og:description` do LinkedIn é inútil (contém o primeiro heading do texto)
  - `url`: URL canônica do LinkedIn
  - `publishedAt`: `YYYY-MM-DD`
  - `source`: `"linkedin"`
  - `image`: caminho local da capa (omitir se não houver capa)

### 8. Validação (obrigatória)

1. `npm run lint`
2. `npm run build` — confirme no output as duas rotas
   `/en/posts/<slug>` e `/pt-br/posts/<slug>`

Só reporte concluído com lint e build verdes; se falhar, corrija ou reporte o
erro com os arquivos tocados.

### 9. Relato final

Liste: arquivos `.md` escritos, entradas de JSON criadas/atualizadas, imagens
baixadas e rotas geradas.
