import { describe, test, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

const srcDir = path.resolve(__dirname, '../../src');
const componentsDir = path.join(srcDir, 'components');
const pagesDir = path.join(srcDir, 'pages');
const layoutsDir = path.join(srcDir, 'layouts');

function readFile(filePath: string): string {
  return fs.readFileSync(filePath, 'utf-8');
}

function getAllAstroFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...getAllAstroFiles(fullPath));
    } else if (entry.name.endsWith('.astro')) {
      results.push(fullPath);
    }
  }
  return results;
}

const VALID_SPACING_TOKENS = [
  'py-30', 'py-20', 'py-16', 'py-12', 'py-10', 'py-6', 'py-4', 'py-2',
  'px-6', 'px-5', 'px-8',
  'pt-12', 'pt-6',
  'pb-30', 'pb-10', 'pb-6', 'pb-4', 'pb-full',
  'mb-2', 'mb-3', 'mb-4', 'mb-5', 'mb-6', 'mb-7', 'mb-8', 'mb-10',
  'mt-1', 'my-10', 'my-8',
  'gap-2', 'gap-3', 'gap-4', 'gap-6', 'gap-8', 'gap-10', 'gap-12', 'gap-25',
  'p-8', 'p-6', 'p-20', 'p-2',
  'ml-auto', 'mr-auto', 'mx-auto',
];

const FORBIDDEN_VALUES = [
  'py-14', 'py-18', 'py-22', 'py-24', 'py-28', 'py-32',
  'px-4', 'px-10', 'px-12', 'px-14',
  'mb-1', 'mb-9', 'mb-11', 'mb-12', 'mb-14', 'mb-16', 'mb-18', 'mb-20',
  'mt-2', 'mt-3', 'mt-4', 'mt-6', 'mt-8', 'mt-10',
  'gap-1', 'gap-5', 'gap-7', 'gap-9', 'gap-11', 'gap-14', 'gap-16',
  'p-1', 'p-3', 'p-4', 'p-5', 'p-10', 'p-12', 'p-14', 'p-16',
];

describe('Spacing Standards — Regression Tests', () => {
  describe('Section padding consistency', () => {
    const allFiles = [
      ...getAllAstroFiles(pagesDir),
      ...getAllAstroFiles(componentsDir),
    ];

    for (const filePath of allFiles) {
      const name = path.relative(srcDir, filePath).replace(/\\/g, '/');
      const content = readFile(filePath);
      const lines = content.split('\n');

      const sectionLines = lines.filter((line) =>
        /<section/.test(line)
      );

      test(`${name}: sections use valid padding tokens`, () => {
        for (const line of sectionLines) {
          const classMatch = line.match(/class="([^"]*)"/);
          if (!classMatch) continue;
          const classes = classMatch[1].split(/\s+/);
          const paddingClasses = classes.filter((c) =>
            /^(py|pt|pb|px)-/.test(c)
          );
          for (const p of paddingClasses) {
            expect(VALID_SPACING_TOKENS).toContain(p);
          }
        }
      });
    }
  });

  describe('No forbidden spacing values', () => {
    const allFiles = [
      ...getAllAstroFiles(pagesDir),
      ...getAllAstroFiles(componentsDir),
      ...getAllAstroFiles(layoutsDir),
    ];

    for (const filePath of allFiles) {
      const name = path.relative(srcDir, filePath).replace(/\\/g, '/');
      const content = readFile(filePath);

      test(`${name}: no forbidden spacing tokens`, () => {
        for (const forbidden of FORBIDDEN_VALUES) {
          const regex = new RegExp(`(?<![:\\w])${forbidden}(?![.\\w])`);
          expect(content).not.toMatch(regex);
        }
      });
    }
  });

  describe('Container pattern consistency', () => {
    const contentFiles = [
      ...getAllAstroFiles(pagesDir),
      ...getAllAstroFiles(componentsDir),
    ];

    for (const filePath of contentFiles) {
      const name = path.relative(srcDir, filePath).replace(/\\/g, '/');
      const content = readFile(filePath);
      const hasContainer = /max-w-site/.test(content);

      if (hasContainer) {
        test(`${name}: container uses mx-auto`, () => {
          expect(content).toMatch(/max-w-site mx-auto/);
        });
      }
    }
  });

  describe('Grid gap consistency', () => {
    const allFiles = [
      ...getAllAstroFiles(pagesDir),
      ...getAllAstroFiles(componentsDir),
    ];

    for (const filePath of allFiles) {
      const name = path.relative(srcDir, filePath).replace(/\\/g, '/');
      const content = readFile(filePath);
      const gridLines = content.split('\n').filter((line) =>
        /grid/.test(line) && /gap-/.test(line)
      );

      if (gridLines.length > 0) {
        test(`${name}: grid uses valid gap tokens`, () => {
          for (const line of gridLines) {
            const gapMatches = line.match(/gap-\d+/g) || [];
            for (const gap of gapMatches) {
              expect(VALID_SPACING_TOKENS).toContain(gap);
            }
          }
        });
      }
    }
  });

  describe('Responsive spacing fallbacks', () => {
    const allFiles = [
      ...getAllAstroFiles(pagesDir),
      ...getAllAstroFiles(componentsDir),
    ];

    for (const filePath of allFiles) {
      const name = path.relative(srcDir, filePath).replace(/\\/g, '/');
      const content = readFile(filePath);

      test(`${name}: no orphaned max-md/max-lg without base`, () => {
        const maxMdMatches = content.match(/max-md:(py|px|pt|pb|gap|mb|mt)-\d+/g) || [];
        for (const token of maxMdMatches) {
          const base = token.replace('max-md:', '');
          expect(content).toContain(base);
        }
        const maxLgMatches = content.match(/max-lg:(py|px|pt|pb|gap|p)\b/g) || [];
        for (const token of maxLgMatches) {
          const base = token.replace('max-lg:', '');
          expect(content).toContain(base);
        }
      });
    }
  });

  describe('Heading margin consistency', () => {
    const contentFiles = [
      ...getAllAstroFiles(pagesDir),
      ...getAllAstroFiles(componentsDir),
    ];

    for (const filePath of contentFiles) {
      const name = path.relative(srcDir, filePath).replace(/\\/g, '/');
      const content = readFile(filePath);
      const headingLines = content.split('\n').filter((line) =>
        /<h[1-6]/.test(line)
      );

      if (headingLines.length > 0) {
        test(`${name}: headings use mb-2 or mb-4`, () => {
          for (const line of headingLines) {
            const classMatch = line.match(/class="([^"]*)"/);
            if (!classMatch) continue;
            const classes = classMatch[1].split(/\s+/);
            const marginClasses = classes.filter((c) => /^m[btlr]-/.test(c));
            for (const m of marginClasses) {
              expect(['mb-2', 'mb-4']).toContain(m);
            }
          }
        });
      }
    }
  });

  describe('Card border-radius consistency', () => {
    const allFiles = getAllAstroFiles(componentsDir);

    for (const filePath of allFiles) {
      const name = path.relative(componentsDir, filePath).replace(/\\/g, '/');
      const content = readFile(filePath);
      const hasRounded = /rounded-/.test(content);

      if (hasRounded) {
        test(`${name}: uses valid border-radius tokens`, () => {
          const allRounded = content.match(/rounded-[^\s"']*/g) || [];
          for (const r of allRounded) {
            const token = r.replace(/\[.*\]/, '');
            expect([
              'rounded-card', 'rounded-pill', 'rounded-full', 'rounded-lg', 'rounded-none',
              'rounded-b-', 'rounded-',
            ]).toContain(token);
          }
        });
      }
    }
  });
});
