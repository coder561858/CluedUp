import crypto from 'crypto';
import { isAiConfigured, requestAiJson } from './aiClient.js';

const VALID_CATEGORIES = new Set([
  'Tech & Coding',
  'College Academics',
  'Career & Internships',
  'Mindset & Wellness',
  'General English'
]);

function buildTermId(term) {
  const hash = crypto.createHash('sha1').update(term.toLowerCase().trim()).digest('hex').slice(0, 10);
  return `term-dyn-${hash}`;
}

function normalizeTermEntry(parsed, rawQuery, source) {
  const term = String(parsed?.term || rawQuery).trim().slice(0, 100);
  const category = VALID_CATEGORIES.has(parsed?.category) ? parsed.category : 'General English';
  const jargonDefinition = String(
    parsed?.jargonDefinition || `Standard formal definition of "${term}".`
  ).trim().slice(0, 320);
  const plainEnglish = String(
    parsed?.plainEnglish || jargonDefinition
  ).trim().slice(0, 500);
  const whyItMatters = String(
    parsed?.whyItMatters || `Useful to recognize when reading college, tech, or everyday English materials.`
  ).trim().slice(0, 360);
  const beginnerAction = String(
    parsed?.beginnerAction || `Try using "${term}" in a simple sentence of your own today.`
  ).trim().slice(0, 300);

  return {
    id: buildTermId(term),
    term,
    category,
    jargonDefinition,
    plainEnglish,
    whyItMatters,
    beginnerAction,
    isDynamic: true,
    source
  };
}

async function lookupViaFreeEnglishDictionary(query) {
  const singleOrPhrase = String(query || '').trim();
  if (!singleOrPhrase || /\s{2,}/.test(singleOrPhrase)) return null;

  const res = await fetch(
    `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(singleOrPhrase.toLowerCase())}`,
    { signal: AbortSignal.timeout(8000) }
  );
  if (!res.ok) return null;

  const entries = await res.json();
  const first = Array.isArray(entries) ? entries[0] : null;
  const meaning = first?.meanings?.[0];
  const defObj = meaning?.definitions?.[0];
  if (!defObj?.definition) return null;

  const partOfSpeech = meaning?.partOfSpeech ? `(${meaning.partOfSpeech}) ` : '';
  const formalDef = `${partOfSpeech}${defObj.definition}`;
  const example = defObj.example ? `Example: "${defObj.example}"` : `Try reading "${first.word || singleOrPhrase}" in context to remember it.`;

  return normalizeTermEntry(
    {
      term: first.word || singleOrPhrase,
      category: 'General English',
      jargonDefinition: formalDef,
      plainEnglish: defObj.definition,
      whyItMatters: `Commonly used English word (${meaning?.partOfSpeech || 'vocabulary'}) you may see in readings, assignments, or conversations.`,
      beginnerAction: example
    },
    singleOrPhrase,
    'dictionary-api'
  );
}

/**
 * Translates any English word, college phrase, or tech term into plain English.
 * Tries configured AI first for warm zero-assumed-knowledge explanations,
 * and falls back to the free public English Dictionary API for single words.
 */
export async function explainWordInPlainEnglish(rawQuery) {
  const query = String(rawQuery || '').trim();
  if (!query) {
    throw new Error('Please enter a word or phrase to look up.');
  }

  let aiError = null;

  if (isAiConfigured()) {
    try {
      const { data, provider } = await requestAiJson({
        temperature: 0.3,
        systemPrompt: [
          'You explain any English word, academic term, college phrase, or tech jargon in warm, everyday plain English.',
          'Assume zero prior industry or academic background. Avoid circular definitions and write clearly for first-generation students and everyday English learners.',
          'Return ONLY valid JSON matching the exact schema requested.'
        ].join(' '),
        userPrompt: `Explain this word or phrase in plain English: "${query}"

OUTPUT JSON SCHEMA (strict):
{
  "term": "Cleanly capitalized word or phrase",
  "category": "One of: Tech & Coding | College Academics | Career & Internships | Mindset & Wellness | General English",
  "jargonDefinition": "How a formal dictionary, professor, or job posting defines it (1 concise sentence)",
  "plainEnglish": "Everyday plain-English explanation a complete beginner immediately understands (1-2 simple sentences)",
  "whyItMatters": "Practical note on where you encounter it or why it matters (1 sentence)",
  "beginnerAction": "One simple example sentence or quick real-world tip for using/understanding it (1 sentence)"
}

Output JSON only.`
      });

      if (data && data.plainEnglish) {
        return normalizeTermEntry(data, query, provider);
      }
    } catch (err) {
      aiError = err;
      console.error(`AI dictionary lookup failed for "${query}":`, err.message);
    }
  }

  // Fallback for single English words via free no-key dictionary API
  try {
    const dictEntry = await lookupViaFreeEnglishDictionary(query);
    if (dictEntry) return dictEntry;
  } catch (err) {
    console.error(`Fallback dictionary API failed for "${query}":`, err.message);
  }

  if (aiError) {
    throw new Error(aiError.message || `Could not find a plain-English explanation for "${query}".`);
  }

  throw new Error(`Could not find "${query}". Add a GEMINI_API_KEY in server/.env to explain phrases, acronyms, and tech terms.`);
}
