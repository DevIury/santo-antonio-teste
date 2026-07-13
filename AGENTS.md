# Hospital Santo Antônio — Comandos de Gerenciamento

## Desenvolvimento

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Inicia servidor de desenvolvimento (http://localhost:4321) |
| `npm run build` | Gera build estático em `dist/` (inclui sitemap) |
| `npm run preview` | Serve `dist/` localmente (http://localhost:4321) |
| `npm run astro` | CLI do Astro (ex: `npm run astro -- --help`) |
| `npm run optimize:images` | Otimiza imagens para AVIF/WEBP (Sharp) |

## Testes

| Comando | Descrição |
|---------|-----------|
| `npm test` | Testes unitários (vitest) — 86 testes |
| `npm run test:watch` | Testes unitários em modo watch |
| `npm run test:e2e` | Testes E2E (Playwright) — 8 testes |
| `npm run test:performance` | Testes de performance (Playwright) — 4 testes |
| `npm run test:seo` | Testes de SEO (Playwright) — 9 testes |
| `npm run test:all` | Build + todos os testes Playwright (20 testes) |
| `npm run test:ui` | Build + Playwright UI mode |

## Estrutura do Projeto

```
src/
  assets/images/        # Imagens otimizadas (AVIF/WEBP)
  content/              # Content Collections
    noticias/           #   Notícias em Markdown (com frontmatter)
    instituicao/        #   Missão, Visão, Valores (JSON)
  content.config.ts     # Schema e loaders das collections
  components/           # Componentes atômicos reutilizáveis
  layouts/              # Layouts aninhados
    BaseLayout.astro    #   Layout raiz (html, head, header, footer)
    PageLayout.astro    #   Layout interno (BaseLayout + PageHeader)
  pages/                # Rotas baseadas em arquivos
    index.astro         #   Home
    sobre/index.astro   #   Sobre
    noticias/           #   Listagem + [slug] individual
    contato/index.astro #   Contato
    404.astro           #   Página 404
  styles/               # Tailwind CSS (global.css)
public/
  images/               # Imagens otimizadas servidas estaticamente
  logo.png              # Logo original (referência)
  robots.txt
tmp/                    # Originais renomeados + cópias otimizadas
tests/
  unit/                 # Testes unitários (vitest)
    brand-config.test.ts      # Validação cores da marca
    spacing-standards.test.ts # Padrões de espaçamento (83 testes)
  e2e/                  # Testes E2E (Playwright)
  performance/          # Testes de performance (Playwright)
  seo/                  # Testes de SEO (Playwright)
scripts/
  optimize-images.mjs   # Script de otimização de imagens (Sharp)
```

## Otimização de Imagens

### Formatos

| Formato | Uso | Qualidade |
|---------|-----|-----------|
| **AVIF** | Formato principal (produção) | 80% |
| **WEBP** | Fallback no repositório | 80% |
| **PNG/JPG** | Originais em `tmp/` | — |

### Workflow

1. Coloque a imagem original em `public/`
2. Adicione o nome ao array `IMAGES` em `scripts/optimize-images.mjs`
3. Execute `npm run optimize:images`
4. Otimizados ficam em `public/images/` (AVIF + WEBP)
5. Originais renomeados ficam em `tmp/`
6. Copia da otimização fica em `tmp/`

### Estrutura de pastas

```
public/images/          # Imagens otimizadas (AVIF/WEBP) — servidas no site
src/assets/images/      # Imagens otimizadas (cópia para referência Astro)
tmp/                    # backup
  logo-original.png     #   Original renomeado
  logo.avif             #   Cópia da otimização
```

## Stack

- **Framework**: Astro v7 (output: static)
- **CSS**: Tailwind CSS v4 (via @tailwindcss/vite)
- **Testes**: Vitest (unit) + Playwright (E2E, performance, SEO)
- **SEO**: @astrojs/sitemap (gera sitemap-index.xml no build)
- **Imagens**: Sharp (otimização AVIF/WEBP)
- **Deploy**: Pasta `dist/` para hospedagem compartilhada

## Notas de Design

- **Mobile First**: Breakpoints em `768px` (tablet) e `1024px` (desktop)
- **Cor primária**: `#158292` — usada em ícones, botões e destaques
- **Container**: `max-w-site mx-auto px-6` (max-width: 1290px)
- **Seções**: Padding `py-20` (desktop) / `py-16` (mobile)
- **Grids**: Gap `gap-10` (40px)
- **Ícones SVG**: Todos os ícones de contato usam SVG inline com cor `#158292`
- **Ícones sociais**: Instagram e Facebook com SVG inline na cor `#158292`
- **Border-radius**: `rounded-card` (cards), `rounded-pill` (botões), `rounded-full` (círculos)
- **Espaçamento**: Valores padronizados — ver `tests/unit/spacing-standards.test.ts`
