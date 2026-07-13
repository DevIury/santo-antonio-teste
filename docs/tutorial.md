# Tutorial: Site Institucional com Astro + Tailwind CSS

Guia completo para criar um site institucional estático do zero até deploy.

---

## 1. Setup do Projeto

```bash
npm create astro@latest nome-do-projeto
cd nome-do-projeto
npm install
```

**Arquivos essenciais:**
- `astro.config.mjs` — configuração do Astro
- `src/pages/` — páginas (cada arquivo = uma rota)
- `src/layouts/` — layouts reutilizáveis
- `src/components/` — componentes isolados
- `src/styles/global.css` — estilos globais + Tailwind
- `public/` — imagens, favicon, arquivos estáticos

**Tailwind CSS v4:**
```bash
npm install tailwindcss @tailwindcss/vite
```

Em `astro.config.mjs`:
```js
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

export default defineConfig({
  vite: { plugins: [tailwindcss()] },
  compressHTML: true
});
```

Em `src/styles/global.css`:
```css
@import "tailwindcss";

@theme {
  --color-primary: #158292;
  --color-primary-hover: #065462;
  --color-text: #355575;
  --color-title: #102136;
  --color-bg: #ffffff;
  --color-gray: #f5f5f5;
  --color-gray-dark: #e5e5e5;
  --font-family-heading: 'DM Sans', system-ui, sans-serif;
  --font-family-body: 'Inter', system-ui, sans-serif;
  --spacing-site: 1290px;
}
```

Em `src/pages/index.astro`:
```astro
---
import PageLayout from '../layouts/PageLayout.astro';
---
<PageLayout title="Home">
  <h1>Meu Site</h1>
</PageLayout>
```

---

## 2. Layout Base (HTML, Head, Header, Footer)

### Layout raiz (`src/layouts/BaseLayout.astro`)
Estrutura HTML completa com `<head>` e `<body>`.

**Head deve conter:**
```html
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>{title} | Nome do Hospital</title>
<meta name="description" content={description} />
<meta name="theme-color" content="#158292" />
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
```

**JSON-LD (SEO):**
```html
<script type="application/ld+json" set:html={JSON.stringify({
  "@context": "https://schema.org",
  "@type": "Hospital",
  "name": "Nome",
  "address": { "@type": "PostalAddress", "addressLocality": "Cidade" },
  "telephone": "+55 XX XXXXX-XXXX"
})} />
```

### Componentes reutilizáveis:
- `Header.astro` — navegação responsiva
- `Footer.astro` — rodapé com links e redes sociais
- `PageHeader.astro` — hero de página interna com título + badge

---

## 3. Páginas Essenciais

Crie um arquivo em `src/pages/` para cada rota:

| Arquivo | Rota |
|---------|------|
| `index.astro` | `/` |
| `sobre/index.astro` | `/sobre` |
| `contato/index.astro` | `/contato` |
| `noticias/index.astro` | `/noticias` |
| `404.astro` | Página não encontrada |

**Páginas que usam layout interno (PageLayout):**
```astro
---
import PageLayout from '../layouts/PageLayout.astro';
---
<PageLayout title="Sobre" description="...">
  <div class="max-w-site mx-auto px-6 py-20">
    <h1>Sobre</h1>
  </div>
</PageLayout>
```

**Páginas com hero diferente (BaseLayout):**
```astro
---
import BaseLayout from '../layouts/BaseLayout.astro';
---
<BaseLayout title="Home">
  <header><!-- hero customizado --></header>
  <main><!-- conteúdo --></main>
</BaseLayout>
```

---

## 4. Content Collections (Notícias)

Para páginas geradas a partir de Markdown:

### Criar schema (`src/content.config.ts`):
```ts
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const noticias = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/noticias" }),
  schema: z.object({
    title: z.string(),
    pubDate: z.coerce.date(),
    description: z.string(),
    image: z.string().optional(),
    category: z.string(),
  })
});

export const collections = { noticias };
```

### Criar Markdown (`src/content/noticias/minha-noticia.md`):
```markdown
---
title: "Título da Notícia"
description: "Descrição curta..."
pubDate: 2025-01-15
image: /images/foto.webp
category: "Categoria"
---

Conteúdo da notícia em Markdown...
```

### Listagem (`src/pages/noticias/index.astro`):
```astro
---
import { getCollection } from 'astro:content';
import PageLayout from '../../layouts/PageLayout.astro';

const noticias = (await getCollection('noticias'))
  .sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
---
```

### Página individual (`src/pages/noticias/[slug].astro`):
```astro
---
import { getCollection } from 'astro:content';
import PageLayout from '../../layouts/PageLayout.astro';

export async function getStaticPaths() {
  const posts = await getCollection('noticias');
  return posts.map(post => ({
    params: { slug: post.id },
    props: { post },
  }));
}

const { post } = Astro.props;
const { Content } = await post.render();
---
```

---

## 5. Design System

### Breakpoints (Mobile First):
```css
/* mobile: < 768px */
/* tablet: >= 768px (md:) */
/* desktop: >= 1024px (lg:) */
```

### Container:
```html
<div class="max-w-site mx-auto px-6">
```

### Seções:
```html
<section class="py-16 md:py-20 bg-white">
  <div class="max-w-site mx-auto px-6">
    <!-- conteúdo -->
  </div>
</section>
```

### Cards:
```html
<div class="rounded-card bg-white p-6 md:p-10 shadow-card">
  <h3 class="text-xl lg:text-2xl font-bold text-title">Título</h3>
  <p class="text-text">Descrição</p>
</div>
```

### Botões:
```html
<!-- Primário -->
<a href="/contato" class="bg-primary text-white px-6 py-3 rounded-pill hover:bg-primary-hover transition-colors">
  Fale Conosco
</a>

<!-- Fantasma -->
<a href="/sobre" class="border border-primary text-primary px-6 py-3 rounded-pill hover:bg-primary/10 transition-colors">
  Saiba Mais
</a>
```

### Badges:
```html
<span class="bg-primary/10 text-primary text-sm font-semibold px-4 py-2 rounded-full">
  Categoria
</span>
```

### Títulos com barra lateral:
```html
<div class="flex items-center gap-4 mb-4">
  <span class="w-1 h-8 rounded-full bg-primary"></span>
  <h2 class="text-2xl lg:text-3xl font-bold text-title">Título</h2>
</div>
```

---

## 6. SEO

### Para cada página, defina no frontmatter:
```astro
---
const pageTitle = "Página - Nome do Site";
const pageDescription = "Descrição para Google...";
---
```

### Passe ao layout:
```astro
<BaseLayout title={pageTitle} description={pageDescription}>
```

### Open Graph (já no BaseLayout):
```html
<meta property="og:title" content={title} />
<meta property="og:description" content={description} />
<meta property="og:type" content="website" />
<meta property="og:locale" content="pt_BR" />
<meta name="twitter:card" content="summary_large_image" />
```

### Gerar sitemap:
```bash
npm install @astrojs/sitemap
```

```js
// astro.config.mjs
import sitemap from '@astrojs/sitemap';
export default defineConfig({
  integrations: [sitemap()]
});
```

---

## 7. Imagens

### Coloque em `public/images/` e referencie assim:
```html
<img src="/images/foto.webp" alt="Descrição" loading="lazy" />
```

### Otimização automática:
Crie `scripts/optimize-images.mjs` para converter JPG/PNG → AVIF/WebP via Sharp.

```bash
npm install sharp
npm run optimize:images
```

### Formatos recomendados:
| Formato | Uso | Qualidade |
|---------|-----|-----------|
| **AVIF** | Produção (menor) | 80% |
| **WEBP** | Fallback | 80% |
| **PNG** | Ícones, logos | — |

---

## 8. Testes

### Testes Unitários (Vitest):
```bash
npm install -D vitest
```

Para testar consistência de espaçamento/cores:
```ts
// tests/unit/spacing-standards.test.ts
import { readFileSync } from 'fs';
import { globSync } from 'glob';

const files = globSync('src/**/*.astro');

test('no forbidden spacing tokens', () => {
  files.forEach(file => {
    const content = readFileSync(file, 'utf-8');
    const forbidden = ['py-14', 'py-18', 'px-12'];
    forbidden.forEach(token => {
      expect(content).not.toMatch(new RegExp(`(?<![:\\w])${token}(?![.\\w])`));
    });
  });
});
```

### Testes E2E (Playwright):
```bash
npm install -D @playwright/test
npx playwright install chromium
```

```ts
// tests/e2e/homepage.spec.ts
import { test, expect } from '@playwright/test';

test('page loads', async ({ page }) => {
  await page.goto('http://localhost:4321');
  await expect(page).toHaveTitle(/Nome/);
});
```

### Comandos úteis:
```bash
npm test                  # vitest
npx playwright test       # E2E
npm run build             # build
npm run preview           # preview local
```

---

## 9. Deploy (Hospedagem Compartilada)

### Build:
```bash
npm run build
```

Gera pasta `dist/` com HTML, CSS, JS e imagens estáticos.

### Subir no servidor:
1. Acesse o painel da hospedagem (cPanel, etc.)
2. Suba os contents da pasta `dist/` para `public_html/` ou `www/`
3. Não precisa de Node.js no servidor!

### Arquivos importantes:
```
dist/
├── index.html
├── sobre/index.html
├── contato/index.html
├── noticias/index.html
├── images/
├── favicon-32x32.png
└── robots.txt
```

---

## 10. Checklist Final

- [ ] Pages builtadas sem erro
- [ ] 404.html existe em `dist/`
- [ ] Favicon e og:image configurados
- [ ] JSON-LD Hospital/schema.org
- [ ] Open Graph + Twitter Cards
- [ ] Sitemap gerado
- [ ] Imagens otimizadas (AVIF/WebP)
- [ ] `loading="lazy"` em imagens
- [ ] `rel="noopener noreferrer"` em links externos
- [ ] Testes unitários passando
- [ ] Testes E2E passando
- [ ] Responsivo (mobile, tablet, desktop)
- [ ] Formulários com Formspree/handler
- [ ] Google Analytics / Plausible (opcional)

---

## Comandos Essenciais

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Servidor local (localhost:4321) |
| `npm run build` | Build estático para `dist/` |
| `npm run preview` | Preview do build |
| `npm test` | Testes unitários |
| `npx playwright test` | Testes E2E |
| `npm run optimize:images` | Otimizar imagens |

---

## Template de Página Completa

```astro
---
import BaseLayout from '../layouts/BaseLayout.astro';

const pageTitle = "Nome da Página";
const pageDescription = "Descrição para SEO...";
---
<BaseLayout title={pageTitle} description={pageDescription}>
  <section class="pt-32 pb-20 bg-gradient-to-br from-primary/10 to-gray">
    <div class="max-w-site mx-auto px-6">
      <span class="badge">Categoria</span>
      <h1 class="text-3xl lg:text-5xl font-bold text-title mt-4">Título</h1>
    </div>
  </section>

  <section class="py-20 bg-white">
    <div class="max-w-site mx-auto px-6">
      <div class="flex items-center gap-4 mb-10">
        <span class="w-1 h-8 rounded-full bg-primary"></span>
        <h2 class="text-2xl lg:text-3xl font-bold text-title">Subtítulo</h2>
      </div>

      <div class="grid md:grid-cols-3 gap-10">
        <div class="rounded-card bg-gray p-6 shadow-card">
          <h3 class="text-xl font-bold text-title mb-4">Card</h3>
          <p class="text-text">Conteúdo...</p>
        </div>
      </div>
    </div>
  </section>
</BaseLayout>
```
