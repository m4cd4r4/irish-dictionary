// Types and data
export type {
  DictionaryEntry,
  DictionaryCategory,
  PartOfSpeech,
} from './data/irish-dictionary';
export { DICTIONARY_ENTRIES } from './data/irish-dictionary';

// Search utilities
export {
  search,
  categoryCounts,
  wordOfTheDay,
  findById,
  findByEnglish,
  findByIrish,
  normalizeIrish,
} from './search';
export type { SearchOptions, SearchResult } from './search';
