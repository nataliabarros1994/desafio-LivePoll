import { describe, expect, it } from 'vitest';

import { slugify } from './slugify';

describe('slugify', () => {
  it('lowercases and dashes spaces', () => {
    expect(slugify('Hello World')).toBe('hello-world');
  });

  it('strips diacritics', () => {
    expect(slugify('Olá, mundo!')).toBe('ola-mundo');
  });

  it('collapses repeated separators', () => {
    expect(slugify('  multiple   spaces  ')).toBe('multiple-spaces');
  });

  it('caps length at 80 chars', () => {
    expect(slugify('a'.repeat(200)).length).toBeLessThanOrEqual(80);
  });
});
