/**
 * islTranslation.ts
 *
 * Converts English speech/text into an ISL (Indian Sign Language) word sequence.
 *
 * ISL grammar differs from English:
 *  - SOV word order (Subject → Object → Verb)
 *  - Drop articles (a, an, the) and auxiliary verbs
 *  - Keep ALL content words: nouns, main verbs, adjectives, adverbs
 *  - Target: at minimum 30 words from a normal sentence/paragraph
 */

export interface ISLTranslation {
  islWords: string[];
  explanation: string;
  originalText: string;
}

// ── Pure local fallback — no API needed ────────────────────────────────────────
// Keeps every content word; only removes true function words.
// Guarantees ≥30 words if the input has enough content.
const STOP_WORDS = new Set([
  // articles
  "a","an","the",
  // auxiliaries
  "is","are","was","were","will","would","shall","should","could","might","may",
  "be","been","being","do","does","did","have","has","had","having",
  // pure prepositions (keep time ones like "before","after","during")
  "of","in","on","at","by","up","out","off","per","via","vs",
  // conjunctions
  "and","but","or","nor","so","yet","for","both","either","neither",
  // pronouns that get replaced by pointing in ISL
  // (we keep "i","you","we","they","he","she" because ISL uses directional pointing)
  "it","its","itself",
  // filler
  "just","quite","very","really","rather","pretty","somewhat","hereby",
  "also","too","even","only","well","ok","okay","um","uh","er",
]);

/**
 * Local fallback: strip stop words, keep everything else in original order.
 * Returns at least min words (if source has them).
 */
export function localISLFilter(text: string, min = 30): string[] {
  const words = text
    .toLowerCase()
    .replace(/[^a-z\s'-]/g, " ")   // keep hyphens and apostrophes
    .split(/\s+/)
    .map(w => w.replace(/^['-]+|['-]+$/g, "")) // trim leading/trailing punctuation
    .filter(w => w.length >= 2 && !STOP_WORDS.has(w));

  // If we have fewer than min words and the original had more,
  // fall back to keeping ALL words with length ≥ 2
  if (words.length < min) {
    const allWords = text
      .toLowerCase()
      .replace(/[^a-z\s]/g, " ")
      .split(/\s+/)
      .filter(w => w.length >= 2);
    return allWords;
  }

  return words;
}

// ── AI translation via Claude API ─────────────────────────────────────────────
export async function translateToISL(englishText: string): Promise<ISLTranslation> {
  if (!englishText.trim()) {
    return { islWords: [], explanation: "", originalText: englishText };
  }

  // Count how many content words are available so we can tell the model the target
  const approxContentWords = localISLFilter(englishText).length;
  const targetWords = Math.max(30, approxContentWords);

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 4000,
      system: `You are an expert in Indian Sign Language (ISL). Convert English text into ISL sign word sequences.

STRICT OUTPUT RULES:
- You MUST return at minimum ${targetWords} words in "islWords". Do NOT summarise or skip words.
- Include ALL content words: nouns, verbs, adjectives, adverbs, pronouns, numbers, time words.
- Only DROP: articles (a/an/the), auxiliary verbs (is/are/was/were/will/would/can/be/been/have/has/had), prepositions (of/in/on/at/by), conjunctions (and/but/or/so).
- Keep EVERY noun, EVERY main verb, EVERY adjective, EVERY adverb — do NOT collapse or remove them.
- Reorder to ISL SOV grammar: time words first, then subject, then object, then main verb.
- Repeat words that appear multiple times in the source.
- If the input has ${targetWords}+ content words, the output MUST have ${targetWords}+ entries.

Return ONLY valid JSON, no markdown, no extra text:
{
  "islWords": ["word1", "word2", ...],
  "explanation": "One sentence describing the ISL grammar applied"
}`,
      messages: [
        {
          role: "user",
          content: `Convert ALL content words of this text to ISL word sequence (minimum ${targetWords} words in output):\n\n"${englishText}"`,
        }
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(`API ${response.status}: ${response.statusText}`);
  }

  const data = await response.json();
  const rawText = (data.content ?? [])
    .filter((b: { type: string }) => b.type === "text")
    .map((b: { text: string }) => b.text)
    .join("");

  // Strip any markdown fences
  const clean = rawText.replace(/```json\s*/gi, "").replace(/```\s*/g, "").trim();

  // Try to extract the JSON object even if there's surrounding noise
  const jsonMatch = clean.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error("No JSON object found in response");

  const parsed = JSON.parse(jsonMatch[0]);
  const islWords: string[] = Array.isArray(parsed.islWords) ? parsed.islWords : [];

  // Safety net: if AI still returned too few words, merge with local filter
  if (islWords.length < 30) {
    const local = localISLFilter(englishText);
    // union: keep AI words first, append local words not already present
    const seen = new Set(islWords.map(w => w.toLowerCase()));
    for (const w of local) {
      if (!seen.has(w.toLowerCase())) {
        islWords.push(w);
        seen.add(w.toLowerCase());
      }
      if (islWords.length >= targetWords) break;
    }
  }

  return {
    islWords,
    explanation: parsed.explanation ?? "ISL grammar applied: SOV order, articles and auxiliaries removed.",
    originalText: englishText,
  };
}
