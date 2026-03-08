import { DICTIONARY_ENTRIES } from '../data/irish-dictionary';
import {
  search,
  categoryCounts,
  wordOfTheDay,
  findById,
  findByEnglish,
  findByIrish,
  normalizeIrish,
} from '../search';

describe('normalizeIrish', () => {
  it('strips all five Irish vowel fadas', () => {
    expect(normalizeIrish('áéíóú')).toBe('aeiou');
  });

  it('lowercases input', () => {
    expect(normalizeIrish('Máthair')).toBe('mathair');
  });
});

describe('search', () => {
  it('returns empty results for empty query up to limit', () => {
    const result = search(DICTIONARY_ENTRIES, '', { limit: 10 });
    expect(result.entries).toHaveLength(10);
    expect(result.query).toBe('');
  });

  it('finds "mother" in English', () => {
    const result = search(DICTIONARY_ENTRIES, 'mother');
    expect(result.entries.length).toBeGreaterThan(0);
    expect(result.entries.some((e) => e.irish === 'máthair')).toBe(true);
  });

  it('finds máthair without fada', () => {
    const result = search(DICTIONARY_ENTRIES, 'mathair');
    expect(result.entries.some((e) => e.irish === 'máthair')).toBe(true);
  });

  it('finds máthair with fada', () => {
    const result = search(DICTIONARY_ENTRIES, 'máthair');
    expect(result.entries.some((e) => e.irish === 'máthair')).toBe(true);
  });

  it('filters by category', () => {
    const result = search(DICTIONARY_ENTRIES, '', { category: 'greetings', limit: 200 });
    expect(result.entries.every((e) => e.category === 'greetings')).toBe(true);
  });

  it('respects limit', () => {
    const result = search(DICTIONARY_ENTRIES, 'a', { limit: 5 });
    expect(result.entries.length).toBeLessThanOrEqual(5);
  });

  it('returns total count independent of limit', () => {
    const limited = search(DICTIONARY_ENTRIES, 'an', { limit: 3 });
    const unlimited = search(DICTIONARY_ENTRIES, 'an', { limit: 9999 });
    expect(limited.total).toBe(unlimited.total);
    expect(limited.entries.length).toBeLessThanOrEqual(3);
  });
});

describe('DICTIONARY_ENTRIES', () => {
  it('contains at least 2000 entries', () => {
    expect(DICTIONARY_ENTRIES.length).toBeGreaterThanOrEqual(2000);
  });

  it('all entries have required fields', () => {
    for (const entry of DICTIONARY_ENTRIES) {
      expect(entry.id).toBeTruthy();
      expect(entry.irish).toBeTruthy();
      expect(entry.english).toBeTruthy();
      expect(entry.partOfSpeech).toBeTruthy();
      expect(entry.category).toBeTruthy();
      expect(Array.isArray(entry.searchTerms)).toBe(true);
      expect(entry.searchTerms.length).toBeGreaterThan(0);
    }
  });

  it('all entry ids are unique', () => {
    const ids = DICTIONARY_ENTRIES.map((e) => e.id);
    const unique = new Set(ids);
    expect(unique.size).toBe(ids.length);
  });

  it('all searchTerms are lowercase with no fadas', () => {
    for (const entry of DICTIONARY_ENTRIES) {
      for (const term of entry.searchTerms) {
        expect(term).toBe(term.toLowerCase());
        expect(term).not.toMatch(/[áéíóú]/);
      }
    }
  });
});

describe('categoryCounts', () => {
  it('returns counts for all categories present', () => {
    const counts = categoryCounts(DICTIONARY_ENTRIES);
    expect(Object.keys(counts).length).toBeGreaterThanOrEqual(14);
    expect(counts['family']).toBeGreaterThan(0);
    expect(counts['greetings']).toBeGreaterThan(0);
  });

  it('counts sum to total entries', () => {
    const counts = categoryCounts(DICTIONARY_ENTRIES);
    const sum = Object.values(counts).reduce((a, b) => a + b, 0);
    expect(sum).toBe(DICTIONARY_ENTRIES.length);
  });
});

describe('wordOfTheDay', () => {
  it('returns a valid entry', () => {
    const entry = wordOfTheDay(DICTIONARY_ENTRIES);
    expect(entry).toBeDefined();
    expect(entry.irish).toBeTruthy();
  });

  it('returns the same entry on consecutive calls (same day)', () => {
    const a = wordOfTheDay(DICTIONARY_ENTRIES);
    const b = wordOfTheDay(DICTIONARY_ENTRIES);
    expect(a.id).toBe(b.id);
  });
});

describe('findById', () => {
  it('finds a known entry', () => {
    const entry = findById(DICTIONARY_ENTRIES, 'mathair');
    expect(entry).toBeDefined();
    expect(entry!.irish).toBe('máthair');
  });

  it('returns undefined for unknown id', () => {
    expect(findById(DICTIONARY_ENTRIES, 'xyz-does-not-exist')).toBeUndefined();
  });
});

describe('findByEnglish', () => {
  it('finds entries by English word', () => {
    const results = findByEnglish(DICTIONARY_ENTRIES, 'father');
    expect(results.length).toBeGreaterThan(0);
  });

  it('is case-insensitive', () => {
    const lower = findByEnglish(DICTIONARY_ENTRIES, 'mother');
    const upper = findByEnglish(DICTIONARY_ENTRIES, 'Mother');
    expect(lower.length).toBe(upper.length);
  });
});

describe('findByIrish', () => {
  it('finds entries by Irish word with fada', () => {
    const results = findByIrish(DICTIONARY_ENTRIES, 'máthair');
    expect(results.length).toBeGreaterThan(0);
  });

  it('finds entries by Irish word without fada', () => {
    const results = findByIrish(DICTIONARY_ENTRIES, 'mathair');
    expect(results.length).toBeGreaterThan(0);
  });
});
