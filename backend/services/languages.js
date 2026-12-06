// server/config/languages.js
const LANGUAGE_IDS = Object.freeze({
  // Judge0 CE language IDs
  python: 71,
  java: 62,
  cpp: 54,
  javascript: 63,
  go: 95,
});

const LANGUAGE_ALIASES = Object.freeze({
  py: 'python',
  python3: 'python',
  js: 'javascript',
  node: 'javascript',
  nodejs: 'javascript',
  cplusplus: 'cpp',
  'c++': 'cpp',
  golang: 'go',
});

function normalizeLanguage(language) {
  const value = String(language || '')
    .trim()
    .toLowerCase();

  return LANGUAGE_ALIASES[value] || value;
}

function getLanguageId(language) {
  const normalizedLanguage = normalizeLanguage(language);
  return LANGUAGE_IDS[normalizedLanguage] || null;
}

function isSupportedLanguage(language) {
  return Boolean(getLanguageId(language));
}

module.exports = {
  LANGUAGE_IDS,
  LANGUAGE_ALIASES,
  normalizeLanguage,
  getLanguageId,
  isSupportedLanguage,
};
