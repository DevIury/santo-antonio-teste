import { describe, it, expect } from 'vitest';

const BRAND_COLORS = {
  primary: '#158292',
  primaryHover: '#065462',
  text: '#355575',
  heading: '#102136',
  bgLight: '#F7FAFD',
  border: '#E7EBEE',
  white: '#FFFFFF',
  accent: '#FFE8DA',
  cardHover: '#E6F1FC',
} as const;

describe('Brand Config', () => {
  it('primary color has valid hex format', () => {
    expect(BRAND_COLORS.primary).toMatch(/^#[0-9A-Fa-f]{6}$/);
  });

  it('all colors have valid 6-digit hex format', () => {
    const allColors = Object.values(BRAND_COLORS);
    allColors.forEach((color) => {
      expect(color).toMatch(/^#[0-9A-Fa-f]{6}$/);
    });
  });

  it('primary hover is darker than primary', () => {
    const primary = parseInt(BRAND_COLORS.primary.slice(1), 16);
    const hover = parseInt(BRAND_COLORS.primaryHover.slice(1), 16);
    expect(hover).toBeLessThan(primary);
  });
});
