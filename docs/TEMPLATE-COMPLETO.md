# Template Completo — Site Institucional com Astro + Tailwind CSS

Guia para replicar um site institucional estático do zero.

---

## Estrutura do Projeto

```
meu-projeto/
├── astro.config.mjs
├── package.json
├── tsconfig.json
├── vitest.config.ts
├── playwright.config.ts
├── .gitignore
├── public/
│   ├── images/              # Imagens otimizadas (AVIF/WebP)
│   ├── favicon-32x32.png
│   ├── favicon-16x16.png
│   ├── apple-touch-icon.png
│   ├── site.webmanifest
│   └── robots.txt
├── src/
│   ├── styles/global.css
│   ├── content.config.ts
│   ├── content/
│   │   └── noticias/        # Markdown das notícias
│   ├── layouts/
│   │   ├── BaseLayout.astro
│   │   └── PageLayout.astro
│   ├── components/
│   │   ├── Header.astro
│   │   ├── Footer.astro
│   │   ├── PageHeader.astro
│   │   ├── ContactSection.astro
│   │   ├── HeroSection.astro
│   │   ├── ServiceCard.astro
│   │   └── CTASection.astro
│   └── pages/
│       ├── index.astro
│       ├── sobre/index.astro
│       ├── historico/index.astro
│       ├── contato/index.astro
│       ├── noticias/index.astro
│       ├── noticias/[slug].astro
│       ├── transparencia/index.astro
│       ├── transparencia/editais/index.astro
│       ├── santo-antonio-vantagens/index.astro
│       ├── pre-cadastro-individual/index.astro
│       ├── pre-cadastro-familiar/index.astro
│       ├── ouvidoria/index.astro
│       ├── resultados-exames/index.astro
│       ├── trabalhe-conosco/index.astro
│       └── 404.astro
├── tests/
│   ├── unit/
│   │   ├── spacing-standards.test.ts
│   │   └── brand-config.test.ts
│   ├── e2e/homepage.spec.ts
│   ├── seo/seo.spec.ts
│   └── performance/
│       ├── metrics.spec.ts
│       ├── speed-test.spec.ts
│       ├── report.spec.ts
│       └── pagespeed-screenshot.spec.ts
├── scripts/
│   ├── optimize-images.mjs
│   ├── recompress-heavy.mjs
│   ├── generate-report.mjs
│   └── create-news-images.mjs
└── docs/
    └── tutorial.md
```

---

## 1. Configurações

### `astro.config.mjs`
```js
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://seusite.com.br',
  output: 'static',
  compressHTML: true,
  build: { assets: 'assets' },
  integrations: [sitemap()],
  vite: { plugins: [tailwindcss()] },
});
```

### `package.json`
```json
{
  "name": "meu-projeto",
  "type": "module",
  "version": "0.0.1",
  "engines": { "node": ">=22.12.0" },
  "scripts": {
    "dev": "astro dev",
    "build": "astro build",
    "preview": "astro preview",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:e2e": "playwright test tests/e2e",
    "test:performance": "playwright test tests/performance",
    "test:seo": "playwright test tests/seo",
    "test:all": "npm run build && playwright test",
    "optimize:images": "node scripts/optimize-images.mjs"
  },
  "dependencies": {
    "@astrojs/sitemap": "^3.7.3",
    "astro": "^7.0.4",
    "sharp": "^0.35.3"
  },
  "devDependencies": {
    "@playwright/test": "^1.61.1",
    "@tailwindcss/vite": "^4.3.2",
    "tailwindcss": "^4.3.2",
    "vitest": "^4.1.9"
  }
}
```

### `tsconfig.json`
```json
{
  "extends": "astro/tsconfigs/strict",
  "include": [".astro/types.d.ts", "**/*"],
  "exclude": ["dist"]
}
```

### `vitest.config.ts`
```ts
import { defineConfig } from 'vitest/config';
export default defineConfig({
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
  },
});
```

### `playwright.config.ts`
```ts
import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './tests',
  testMatch: ['**/e2e/**/*.spec.ts', '**/performance/**/*.spec.ts', '**/seo/**/*.spec.ts'],
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [['list'], ['html', { outputFolder: 'playwright-report' }]],
  use: {
    baseURL: 'http://localhost:4321',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { browserName: 'chromium' } }],
  webServer: {
    command: 'npm run preview',
    url: 'http://localhost:4321',
    reuseExistingServer: !process.env.CI,
    timeout: 30000,
  },
});
```

### `.gitignore`
```gitignore
dist/
.astro/
node_modules/
npm-debug.log*
.env
.env.production
playwright-report/
test-results/
.DS_Store
.idea/
/tmp/
```

### `public/robots.txt`
```
User-agent: *
Allow: /

Sitemap: https://seusite.com.br/sitemap-index.xml
```

---

## 2. Estilos

### `src/styles/global.css`
```css
@import "tailwindcss";

@theme {
  --color-primary: #158292;
  --color-primary-hover: #065462;
  --color-heading: #102136;
  --color-text: #355575;
  --color-bg-light: #F7FAFD;
  --color-bg-card: #F3F5F7;
  --color-border: #E7EBEE;
  --color-accent: #FFE8DA;
  --color-card-hover: #E6F1FC;
  --color-white: #FFFFFF;
  --max-width-site: 1290px;
  --radius-card: 40px;
  --radius-pill: 150px;
}

body {
  font-family: system-ui, -apple-system, sans-serif;
  color: var(--color-text);
  background: var(--color-white);
  line-height: 1.65;
  -webkit-font-smoothing: antialiased;
}

a {
  color: var(--color-primary);
  text-decoration: none;
}

a:hover {
  color: var(--color-primary-hover);
}
```

---

## 3. Content Collections

### `src/content.config.ts`
```ts
import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';

const noticias = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/noticias" }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    excerpt: z.string(),
    image: z.string().optional(),
    tags: z.array(z.string()).optional(),
  }),
});

const instituicao = defineCollection({
  loader: file("src/content/instituicao/pilares.json"),
  schema: z.object({
    id: z.string(),
    title: z.string(),
    description: z.string(),
  }),
});

export const collections = { noticias, instituicao };
```

### Exemplo de notícia (`src/content/noticias/minha-noticia.md`)
```markdown
---
title: "Título da Notícia"
description: "Descrição curta para SEO"
date: 2025-01-15
image: /images/foto-noticia.avif
tags: ["saúde", "evento"]
---

Conteúdo da notícia em Markdown...
```

### JSON de pilar (`src/content/instituicao/pilares.json`)
```json
[
  { "id": "missao", "title": "Missão", "description": "Promover saúde com excelência..." },
  { "id": "visao", "title": "Visão", "description": "Ser referência regional..." },
  { "id": "valores", "title": "Valores", "description": "Ética, respeito, competência..." }
]
```

---

## 4. Layouts

### `src/layouts/BaseLayout.astro`
```astro
---
import '../styles/global.css';
import Header from '../components/Header.astro';
import Footer from '../components/Footer.astro';

export interface Props {
  title: string;
  description?: string;
  currentPath?: string;
  ogImage?: string;
}

const {
  title,
  description = 'Descrição padrão do site...',
  currentPath,
  ogImage = '/images/og-default.avif',
} = Astro.props;

const siteUrl = 'https://seusite.com.br';
const fullUrl = `${siteUrl}${currentPath || Astro.url.pathname}`;
const ogFullUrl = `${siteUrl}${ogImage}`;

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "Nome da Empresa",
  "url": siteUrl,
  "logo": `${siteUrl}/images/logo.avif`,
  "description": description,
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "Rua Exemplo, 123",
    "addressLocality": "Cidade",
    "addressRegion": "MG",
    "addressCountry": "BR"
  },
  "telephone": "+55-XX-XXXXX-XXXX"
};
---

<!DOCTYPE html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
    <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
    <link rel="manifest" href="/site.webmanifest" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#158292" />
    <meta name="robots" content="index, follow" />

    <title>{title} | Nome do Site</title>
    <meta name="description" content={description} />
    <link rel="canonical" href={fullUrl} />

    <meta property="og:type" content="website" />
    <meta property="og:title" content={`${title} | Nome do Site`} />
    <meta property="og:description" content={description} />
    <meta property="og:url" content={fullUrl} />
    <meta property="og:image" content={ogFullUrl} />
    <meta property="og:locale" content="pt_BR" />

    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content={`${title} | Nome do Site`} />
    <meta name="twitter:description" content={description} />

    <script type="application/ld+json" set:html={JSON.stringify(jsonLd)} />
  </head>
  <body>
    <a href="#main-content" class="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[200] focus:bg-primary focus:text-white focus:px-4 focus:py-2 focus:rounded-lg focus:font-bold">Pular para o conteúdo</a>
    <Header currentPath={currentPath} />
    <main id="main-content"><slot /></main>
    <Footer />

    <!-- Botão Voltar ao Topo -->
    <button id="back-to-top" class="fixed bottom-6 right-6 z-50 w-12 h-12 rounded-full bg-primary text-white shadow-lg flex items-center justify-center opacity-0 pointer-events-none transition-all duration-300 hover:bg-primary-hover" aria-label="Voltar ao topo">
      <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M5 15l7-7 7 7"/></svg>
    </button>

    <!-- WhatsApp Flutuante -->
    <a href="https://wa.me/55XXXXXXXXXXX?text=Olá!" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" class="fixed bottom-6 left-6 z-50 w-14 h-14 md:w-16 md:h-16 rounded-full bg-[#25D366] text-white shadow-lg flex items-center justify-center transition-all duration-300 hover:scale-110">
      <svg class="w-7 h-7 md:w-8 md:h-8 !text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
    </a>

    <script>
      const btn = document.getElementById('back-to-top');
      window.addEventListener('scroll', () => {
        if (window.scrollY > 400) {
          btn?.classList.remove('opacity-0', 'pointer-events-none');
          btn?.classList.add('opacity-100', 'pointer-events-auto');
        } else {
          btn?.classList.add('opacity-0', 'pointer-events-none');
          btn?.classList.remove('opacity-100', 'pointer-events-auto');
        }
      });
      btn?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    </script>
  </body>
</html>
```

### `src/layouts/PageLayout.astro`
```astro
---
import BaseLayout from './BaseLayout.astro';
import PageHeader from '../components/PageHeader.astro';

export interface Props {
  title: string;
  subtitle?: string;
  description?: string;
  currentPath?: string;
  badge?: string;
  badgeIcon?: string;
}

const { title, subtitle, description, currentPath, badge, badgeIcon } = Astro.props;
---

<BaseLayout title={title} description={description} currentPath={currentPath}>
  <PageHeader title={title} subtitle={subtitle} badge={badge} badgeIcon={badgeIcon} />
  <slot />
</BaseLayout>
```

---

## 5. Componentes

### `src/components/Header.astro`
```astro
---
export interface Props { currentPath?: string; }
const { currentPath } = Astro.props;
const links = [
  { href: '/', label: 'Home' },
  { href: '/sobre', label: 'Sobre' },
  { href: '/historico', label: 'Histórico' },
  { href: '/noticias', label: 'Notícias' },
  { href: '/contato', label: 'Contato' },
];
---

<header class="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-border">
  <nav class="max-w-site mx-auto px-6 h-20 md:h-[88px] flex items-center justify-between">
    <a href="/" class="flex items-center shrink-0">
      <img src="/images/logo.avif" alt="Logo" class="h-12 md:h-14 lg:h-16 w-auto" />
    </a>

    <!-- Desktop -->
    <div class="hidden md:flex items-center gap-6 lg:gap-8">
      {links.map(({ href, label }) => (
        <a href={href} class:list={[
          'font-semibold text-[0.9375rem] capitalize text-primary py-2 transition-colors hover:text-primary-hover',
          { 'text-primary-hover border-b-2 border-primary': currentPath === href }
        ]}>{label}</a>
      ))}
    </div>

    <!-- Mobile Toggle -->
    <button class="md:hidden w-10 h-10 flex items-center justify-center" aria-label="Menu" data-menu-toggle>
      <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16"/>
      </svg>
    </button>
  </nav>
</header>

<!-- Mobile Menu -->
<div class="fixed inset-0 bg-black/40 z-[99] opacity-0 pointer-events-none md:hidden" data-menu-overlay></div>
<div class="fixed top-0 right-0 w-[75%] max-w-[320px] h-full bg-white z-[100] flex flex-col p-8 pt-24 translate-x-full transition-transform duration-300 md:hidden" data-menu-panel>
  {links.map(({ href, label }) => (
    <a href={href} class:list={[
      'font-semibold text-lg text-primary py-4 border-b border-border transition-colors hover:text-primary-hover',
      { 'text-primary-hover': currentPath === href }
    ]}>{label}</a>
  ))}
</div>

<script>
  const toggle = document.querySelector('[data-menu-toggle]');
  const panel = document.querySelector('[data-menu-panel]');
  const overlay = document.querySelector('[data-menu-overlay]');

  function openMenu() {
    panel?.classList.remove('translate-x-full');
    panel?.classList.add('translate-x-0');
    overlay?.classList.remove('opacity-0', 'pointer-events-none');
    overlay?.classList.add('opacity-100', 'pointer-events-auto');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    panel?.classList.add('translate-x-full');
    panel?.classList.remove('translate-x-0');
    overlay?.classList.add('opacity-0', 'pointer-events-none');
    overlay?.classList.remove('opacity-100', 'pointer-events-auto');
    document.body.style.overflow = '';
  }

  toggle?.addEventListener('click', () => {
    panel?.classList.contains('translate-x-0') ? closeMenu() : openMenu();
  });
  overlay?.addEventListener('click', closeMenu);
</script>
```

### `src/components/Footer.astro`
```astro
---
---
<footer class="bg-primary text-white">
  <div class="max-w-site mx-auto px-6 py-10 md:py-16">
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
      <div class="sm:col-span-2 lg:col-span-2">
        <img src="/images/logo.avif" alt="Logo" class="h-10 md:h-14 w-auto mb-4 brightness-0 invert" />
        <p class="text-white/70 text-[0.9375rem] leading-relaxed max-w-[400px] mb-6">Descrição da empresa...</p>
        <a href="/contato" class="inline-block py-3 px-8 rounded-pill font-bold uppercase text-[0.875rem] bg-white text-primary hover:bg-accent transition-colors">Fale Conosco</a>
      </div>
      <div>
        <h4 class="font-bold text-sm mb-4 uppercase tracking-wide">Contato</h4>
        <p class="text-white/80 text-[0.9375rem] mb-3">Rua Exemplo, 123</p>
        <a href="tel:+55XXXXXXXXXXX" class="!text-white text-[0.9375rem] hover:text-white">(XX) XXXXX-XXXX</a>
      </div>
      <div>
        <h4 class="font-bold text-sm mb-4 uppercase tracking-wide">Links</h4>
        <a href="/" class="block !text-white text-[0.9375rem] hover:text-white mb-3">Home</a>
        <a href="/sobre" class="block !text-white text-[0.9375rem] hover:text-white mb-3">Sobre</a>
        <a href="/noticias" class="block !text-white text-[0.9375rem] hover:text-white mb-3">Notícias</a>
        <a href="/contato" class="block !text-white text-[0.9375rem] hover:text-white mb-3">Contato</a>
      </div>
    </div>
    <div class="border-t border-white/20 mt-8 pt-6 text-center">
      <p class="text-white/60 text-[0.8125rem]">&copy; {new Date().getFullYear()} Empresa. Todos os direitos reservados.</p>
    </div>
  </div>
</footer>
```

### `src/components/PageHeader.astro`
```astro
---
export interface Props {
  title: string;
  subtitle?: string;
  badge?: string;
  badgeIcon?: string;
}
const { title, subtitle, badge, badgeIcon } = Astro.props;
---

<section class="relative overflow-hidden bg-gradient-to-br from-primary to-primary-hover py-16 md:py-20 text-center">
  <div class="absolute inset-0 opacity-10">
    <div class="absolute top-0 right-0 w-[300px] md:w-[500px] h-[300px] md:h-[500px] rounded-full bg-white -translate-y-1/2 translate-x-1/4"></div>
  </div>
  <div class="max-w-site mx-auto px-6 relative z-10">
    {badge && (
      <div class="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm rounded-full px-5 py-2 mb-4 md:mb-6">
        {badgeIcon && <Fragment set:html={badgeIcon} />}
        <span class="text-[0.875rem] font-semibold text-white uppercase tracking-wider">{badge}</span>
      </div>
    )}
    <h1 class="text-[28px] sm:text-[36px] md:text-[42px] lg:text-[50px] font-extrabold text-white mb-2 md:mb-4 leading-tight">{title}</h1>
    {subtitle && <p class="text-white/80 text-base md:text-lg lg:text-xl max-w-[600px] mx-auto">{subtitle}</p>}
  </div>
</section>
```

### `src/components/HeroSection.astro`
```astro
---
---
<section class="relative min-h-[600px] md:min-h-[700px] flex items-center bg-gradient-to-br from-primary to-primary-hover overflow-hidden">
  <div class="absolute inset-0 opacity-10">
    <div class="absolute top-0 right-0 w-[400px] md:w-[700px] h-[400px] md:h-[700px] rounded-full bg-white -translate-y-1/3 translate-x-1/4"></div>
    <div class="absolute bottom-0 left-0 w-[300px] md:w-[500px] h-[300px] md:h-[500px] rounded-full bg-white translate-y-1/3 -translate-x-1/4"></div>
  </div>
  <div class="max-w-site mx-auto px-6 relative z-10 py-20">
    <div class="max-w-[650px]">
      <span class="inline-block bg-white/15 backdrop-blur-sm rounded-full px-5 py-2 text-[0.875rem] font-semibold text-white uppercase tracking-wider mb-6">Badge</span>
      <h1 class="text-[36px] sm:text-[48px] md:text-[56px] lg:text-[64px] font-extrabold text-white leading-[1.1] mb-6">Título Principal</h1>
      <p class="text-white/85 text-lg md:text-xl mb-8 leading-relaxed">Descrição chamativa...</p>
      <div class="flex flex-wrap gap-4">
        <a href="/contato" class="bg-white text-primary px-8 py-4 rounded-pill font-bold text-[0.9375rem] hover:bg-accent transition-colors">CTA Principal</a>
        <a href="/sobre" class="border-2 border-white text-white px-8 py-4 rounded-pill font-bold text-[0.9375rem] hover:bg-white/10 transition-colors">Saiba Mais</a>
      </div>
    </div>
  </div>
</section>
```

### `src/components/ServiceCard.astro`
```astro
---
export interface Props {
  title: string;
  description: string;
  icon?: string;
}
const { title, description, icon } = Astro.props;
---

<div class="bg-white rounded-[20px] md:rounded-[24px] p-6 md:p-8 text-center shadow-[0_4px_24px_rgba(0,0,0,0.06)] hover:shadow-[0_8px_32px_rgba(21,130,146,0.12)] transition-all duration-300 hover:-translate-y-1">
  {icon && (
    <div class="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 md:mb-6 text-primary" set:html={icon} />
  )}
  <h3 class="text-xl font-bold text-heading mb-3">{title}</h3>
  <p class="text-text text-[0.9375rem] leading-relaxed">{description}</p>
</div>
```

### `src/components/CTASection.astro`
```astro
---
---
<section class="py-12 md:py-20 bg-bg-light">
  <div class="max-w-site mx-auto px-6 text-center">
    <h2 class="text-[24px] md:text-[30px] lg:text-[35px] font-bold text-heading mb-4">Pronto para começar?</h2>
    <p class="text-text text-lg mb-8 max-w-[600px] mx-auto">Entre em contato conosco hoje mesmo.</p>
    <a href="/contato" class="bg-primary text-white px-8 py-4 rounded-pill font-bold text-[0.9375rem] hover:bg-primary-hover transition-colors">Fale Conosco</a>
  </div>
</section>
```

### `src/components/ContactSection.astro`
```astro
---
---
<section class="py-12 md:py-20 bg-bg-light">
  <div class="max-w-site mx-auto px-6">
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
      <div class="bg-white rounded-[20px] p-6 md:p-8 text-center shadow-card hover:shadow-card-hover transition-all duration-300">
        <div class="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg class="w-6 h-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>
        </div>
        <h3 class="text-lg font-bold text-heading mb-2">Telefone</h3>
        <a href="tel:+55XXXXXXXXXXX" class="text-primary font-semibold">(XX) XXXXX-XXXX</a>
      </div>
      <div class="bg-white rounded-[20px] p-6 md:p-8 text-center shadow-card hover:shadow-card-hover transition-all duration-300">
        <div class="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg class="w-6 h-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
        </div>
        <h3 class="text-lg font-bold text-heading mb-2">E-mail</h3>
        <a href="mailto:contato@empresa.com" class="text-primary font-semibold">contato@empresa.com</a>
      </div>
      <div class="bg-white rounded-[20px] p-6 md:p-8 text-center shadow-card hover:shadow-card-hover transition-all duration-300">
        <div class="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg class="w-6 h-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
        </div>
        <h3 class="text-lg font-bold text-heading mb-2">Endereço</h3>
        <p class="text-text text-[0.9375rem]">Rua Exemplo, 123<br/>Cidade - MG</p>
      </div>
    </div>
  </div>
</section>
```

---

## 6. Páginas

### `src/pages/index.astro` (Home)
```astro
---
import BaseLayout from '../layouts/BaseLayout.astro';
import HeroSection from '../components/HeroSection.astro';
import ServiceCard from '../components/ServiceCard.astro';
import CTASection from '../components/CTASection.astro';
import { getCollection } from 'astro:content';

const pilares = await getCollection('instituicao');
---

<BaseLayout title="Home" description="Descrição da home..." currentPath="/">
  <HeroSection />

  <section class="py-12 md:py-20">
    <div class="max-w-site mx-auto px-6">
      <div class="text-center mb-8 md:mb-[60px]">
        <h2 class="text-[24px] md:text-[30px] lg:text-[35px] mb-2 font-bold text-heading">Nossos Pilares</h2>
        <p class="text-base md:text-lg text-text">Missão, Visão e Valores</p>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 lg:gap-10">
        {pilares.map((pilar) => (
          <ServiceCard title={pilar.data.title} description={pilar.data.description} />
        ))}
      </div>
    </div>
  </section>

  <CTASection />
</BaseLayout>
```

### `src/pages/sobre/index.astro`
```astro
---
import PageLayout from '../../layouts/PageLayout.astro';
---

<PageLayout
  title="Sobre"
  subtitle="Conheça nossa história"
  description="Sobre a empresa..."
  currentPath="/sobre"
  badge="Sobre Nós"
>
  <section class="py-12 md:py-20">
    <div class="max-w-site mx-auto px-6">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-10 items-center">
        <div>
          <span class="inline-block text-xs font-semibold text-primary tracking-[2px] uppercase mb-4">Quem Somos</span>
          <h2 class="text-[2rem] md:text-[2.5rem] text-heading font-extrabold mb-4">Título</h2>
          <p class="text-[1.0625rem] leading-relaxed">Conteúdo sobre a empresa...</p>
        </div>
        <div class="bg-gradient-to-br from-primary/5 to-primary/10 rounded-[24px] p-8">
          <img src="/images/sobre.avif" alt="Sobre" class="rounded-2xl w-full" loading="lazy" />
        </div>
      </div>
    </div>
  </section>
</PageLayout>
```

### `src/pages/contato/index.astro`
```astro
---
import PageLayout from '../../layouts/PageLayout.astro';
import ContactSection from '../../components/ContactSection.astro';
---

<PageLayout
  title="Contato"
  subtitle="Fale conosco"
  description="Entre em contato..."
  currentPath="/contato"
  badge="Contato"
>
  <ContactSection />

  <!-- Google Maps -->
  <section class="py-12 md:py-20">
    <div class="max-w-site mx-auto px-6">
      <div class="rounded-[24px] overflow-hidden shadow-card h-[400px]">
        <iframe
          src="https://www.google.com/maps/embed?pb=..."
          width="100%"
          height="100%"
          style="border:0;"
          allowfullscreen
          loading="lazy"
        ></iframe>
      </div>
    </div>
  </section>

  <!-- Formulário (Formspree) -->
  <section class="py-12 md:py-20 bg-bg-light">
    <div class="max-w-site mx-auto px-6">
      <form action="https://formspree.io/f/YOUR_FORM_ID" method="POST" class="max-w-[600px] mx-auto space-y-4">
        <input type="text" name="name" placeholder="Nome" required class="w-full px-4 py-3 rounded-lg border border-border focus:border-primary outline-none" />
        <input type="email" name="email" placeholder="E-mail" required class="w-full px-4 py-3 rounded-lg border border-border focus:border-primary outline-none" />
        <textarea name="message" placeholder="Mensagem" rows="5" required class="w-full px-4 py-3 rounded-lg border border-border focus:border-primary outline-none resize-none"></textarea>
        <button type="submit" class="bg-primary text-white px-8 py-3 rounded-pill font-bold hover:bg-primary-hover transition-colors">Enviar</button>
      </form>
    </div>
  </section>
</PageLayout>
```

### `src/pages/noticias/index.astro`
```astro
---
import PageLayout from '../../layouts/PageLayout.astro';
import { getCollection } from 'astro:content';

const posts = (await getCollection('noticias'))
  .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
---

<PageLayout title="Notícias" subtitle="Fique por dentro" description="Últimas notícias..." currentPath="/noticias" badge="Notícias">
  <section class="py-12 md:py-20">
    <div class="max-w-site mx-auto px-6">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
        {posts.map((post) => (
          <a href={`/noticias/${post.id}`} class="bg-white rounded-[20px] overflow-hidden shadow-card hover:shadow-card-hover transition-all duration-300 hover:-translate-y-1">
            {post.data.image && (
              <img src={post.data.image} alt={post.data.title} class="w-full h-48 object-cover" loading="lazy" />
            )}
            <div class="p-6">
              <span class="text-xs font-semibold text-primary uppercase">{post.data.tags?.[0]}</span>
              <h3 class="text-lg font-bold text-heading mt-2 mb-3">{post.data.title}</h3>
              <p class="text-text text-[0.9375rem]">{post.data.excerpt}</p>
            </div>
          </a>
        ))}
      </div>
    </div>
  </section>
</PageLayout>
```

### `src/pages/noticias/[slug].astro`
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

<PageLayout title={post.data.title} description={post.data.excerpt} currentPath={`/noticias/${post.id}`} badge={post.data.tags?.[0]}>
  <article class="py-12 md:py-20">
    <div class="max-w-[800px] mx-auto px-6">
      {post.data.image && (
        <img src={post.data.image} alt={post.data.title} class="w-full h-64 md:h-96 object-cover rounded-[24px] mb-8" loading="lazy" />
      )}
      <time class="text-sm text-text/60">{post.data.date.toLocaleDateString('pt-BR')}</time>
      <div class="prose prose-lg max-w-none mt-8">
        <Content />
      </div>
    </div>
  </article>
</PageLayout>
```

### `src/pages/404.astro`
```astro
---
import BaseLayout from '../layouts/BaseLayout.astro';
---

<BaseLayout title="Página não encontrada" description="404">
  <section class="min-h-[60vh] flex items-center justify-center py-20">
    <div class="text-center px-6">
      <div class="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
        <svg class="w-10 h-10 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
      </div>
      <h1 class="text-6xl font-extrabold text-primary mb-4">404</h1>
      <h2 class="text-2xl font-bold text-heading mb-4">Página não encontrada</h2>
      <p class="text-text mb-8">O endereço que você procura não existe.</p>
      <div class="flex justify-center gap-4">
        <a href="/" class="bg-primary text-white px-8 py-3 rounded-pill font-bold hover:bg-primary-hover transition-colors">Voltar ao Início</a>
        <a href="/contato" class="border border-primary text-primary px-8 py-3 rounded-pill font-bold hover:bg-primary/10 transition-colors">Fale Conosco</a>
      </div>
    </div>
  </section>
</BaseLayout>
```

---

## 7. Testes

### `tests/unit/spacing-standards.test.ts`
```ts
import { readFileSync } from 'fs';
import { globSync } from 'glob';
import { test, expect } from 'vitest';

const astroFiles = globSync('src/**/*.astro');

const FORBIDDEN_TOKENS = [
  'py-14', 'py-18', 'py-22', 'py-24', 'py-28', 'py-32',
  'px-4', 'px-10', 'px-12', 'px-14',
  'mb-1', 'mb-9', 'mb-11', 'mb-12', 'mb-14', 'mb-16', 'mb-18', 'mb-20',
  'mt-2', 'mt-3', 'mt-4', 'mt-6', 'mt-8', 'mt-10',
  'gap-1', 'gap-5', 'gap-7', 'gap-9', 'gap-11', 'gap-14', 'gap-16',
  'p-1', 'p-3', 'p-4', 'p-5', 'p-10', 'p-12', 'p-14', 'p-16',
];

test.each(astroFiles)('no forbidden spacing in %s', (file) => {
  const content = readFileSync(file, 'utf-8');
  FORBIDDEN_TOKENS.forEach(token => {
    const regex = new RegExp(`(?<![:\\w])${token}(?![.\\w])`, 'g');
    const matches = content.match(regex);
    if (matches) {
      expect.fail(`Found forbidden token "${token}" in ${file}`);
    }
  });
});
```

### `tests/unit/brand-config.test.ts`
```ts
import { test, expect } from 'vitest';
import { readFileSync } from 'fs';

const css = readFileSync('src/styles/global.css', 'utf-8');

test('primary color is defined', () => {
  expect(css).toContain('--color-primary');
});

test('spacing site is defined', () => {
  expect(css).toContain('--max-width-site');
});

test('border radius card is defined', () => {
  expect(css).toContain('--radius-card');
});
```

### `tests/e2e/homepage.spec.ts`
```ts
import { test, expect } from '@playwright/test';

test.describe('Homepage UI', () => {
  test('page loads with correct title', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Home/);
  });

  test('header logo links to home', async ({ page }) => {
    await page.goto('/');
    const logo = page.locator('header a[href="/"]').first();
    await expect(logo).toBeVisible();
  });

  test('navigation has all expected links', async ({ page }) => {
    await page.goto('/');
    const nav = page.locator('nav').first();
    await expect(nav.getByText('Home')).toBeVisible();
    await expect(nav.getByText('Sobre')).toBeVisible();
  });

  test('hero section is visible', async ({ page }) => {
    await page.goto('/');
    const hero = page.locator('section').first();
    await expect(hero).toBeVisible();
  });
});
```

### `tests/seo/seo.spec.ts`
```ts
import { test, expect } from '@playwright/test';

const pages = [
  { url: '/', title: 'Home' },
  { url: '/sobre', title: 'Sobre' },
  { url: '/noticias', title: 'Notícias' },
  { url: '/contato', title: 'Contato' },
];

test.describe('SEO Audit', () => {
  for (const p of pages) {
    test(`${p.url} — has meta tags`, async ({ page }) => {
      await page.goto(p.url);
      const title = await page.title();
      expect(title).toBeTruthy();
      const description = await page.getAttribute('meta[name="description"]', 'content');
      expect(description).toBeTruthy();
      const ogTitle = await page.getAttribute('meta[property="og:title"]', 'content');
      expect(ogTitle).toBeTruthy();
    });
  }

  test('homepage: heading hierarchy', async ({ page }) => {
    await page.goto('/');
    const h1 = page.locator('h1');
    await expect(h1).toHaveCount(1);
  });

  test('homepage: has structured data', async ({ page }) => {
    await page.goto('/');
    const jsonLd = page.locator('script[type="application/ld+json"]');
    await expect(jsonLd).toHaveCount(1);
  });
});
```

### `tests/performance/metrics.spec.ts`
```ts
import { test, expect } from '@playwright/test';

const pages = ['/', '/sobre', '/noticias', '/contato'];

test.describe('Performance Metrics', () => {
  for (const url of pages) {
    test(`${url} — loads fast`, async ({ page }) => {
      const start = Date.now();
      await page.goto(url, { waitUntil: 'networkidle' });
      const loadTime = Date.now() - start;
      expect(loadTime).toBeLessThan(5000);
    });
  }
});
```

---

## 8. Scripts

### `scripts/optimize-images.mjs`
```js
import sharp from 'sharp';
import { readdirSync } from 'fs';
import { join } from 'path';

const INPUT_DIR = 'public/images/originals';
const OUTPUT_DIR = 'public/images';

const images = readdirSync(INPUT_DIR).filter(f => /\.(jpg|jpeg|png)$/i.test(f));

for (const file of images) {
  const input = join(INPUT_DIR, file);
  const name = file.replace(/\.[^.]+$/, '');

  await sharp(input)
    .resize(1200, null, { withoutEnlargement: true })
    .avif({ quality: 80 })
    .toFile(join(OUTPUT_DIR, `${name}.avif`));

  await sharp(input)
    .resize(1200, null, { withoutEnlargement: true })
    .webp({ quality: 80 })
    .toFile(join(OUTPUT_DIR, `${name}.webp`));

  console.log(`✓ ${file} → ${name}.avif + ${name}.webp`);
}
```

---

## 9. Comandos

```bash
# Setup
npm create astro@latest meu-projeto
cd meu-projeto
npm install tailwindcss @tailwindcss/vite sharp @astrojs/sitemap
npm install -D vitest @playwright/test
npx playwright install chromium

# Desenvolvimento
npm run dev          # Servidor local (localhost:4321)
npm run build        # Build estático para dist/
npm run preview      # Preview do build

# Testes
npm test             # Vitest (unitários)
npx playwright test  # Playwright (E2E)
npm run test:all     # Build + todos os testes

# Imagens
npm run optimize:images  # Otimizar JPG/PNG → AVIF/WebP

# Deploy
# Suba a pasta dist/ para o servidor (cPanel, etc.)
```

---

## 10. Design Tokens

| Token | Valor | Uso |
|-------|-------|-----|
| `primary` | `#158292` | Cor principal, botões, ícones |
| `primary-hover` | `#065462` | Hover de botões |
| `heading` | `#102136` | Títulos |
| `text` | `#355575` | Texto corpo |
| `bg-light` | `#F7FAFD` | Fundo de seções |
| `border` | `#E7EBEE` | Bordas |
| `max-w-site` | `1290px` | Container |
| `radius-card` | `40px` | Cards |
| `radius-pill` | `150px` | Botões |

### Breakpoints
| Prefixo | Largura |
|---------|---------|
| Base | < 768px (mobile) |
| `md:` | >= 768px (tablet) |
| `lg:` | >= 1024px (desktop) |

### Container
```html
<div class="max-w-site mx-auto px-6">
```

### Seções
```html
<section class="py-16 md:py-20 bg-white">
  <div class="max-w-site mx-auto px-6">...</div>
</section>
```
