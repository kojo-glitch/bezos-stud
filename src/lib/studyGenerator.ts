import type { Flashcard, QuizQuestion, StudySummary } from '../types';

const STOP_WORDS = new Set([
  'about', 'above', 'across', 'after', 'again', 'against', 'all', 'almost', 'alone', 'along',
  'already', 'also', 'although', 'always', 'among', 'and', 'another', 'any', 'anybody',
  'anyone', 'anything', 'are', 'around', 'because', 'been', 'before', 'being', 'below',
  'between', 'both', 'but', 'can', 'cannot', 'could', 'did', 'does', 'doing', 'done', 'down',
  'during', 'each', 'either', 'else', 'enough', 'even', 'ever', 'every', 'everyone', 'few',
  'first', 'for', 'found', 'from', 'further', 'get', 'gets', 'getting', 'give', 'given',
  'gives', 'going', 'good', 'great', 'had', 'has', 'have', 'having', 'her', 'here', 'hers',
  'herself', 'high', 'him', 'himself', 'his', 'how', 'however', 'important', 'including',
  'into', 'its', 'itself', 'just', 'keep', 'know', 'known', 'large', 'last', 'later', 'least',
  'less', 'let', 'like', 'likely', 'long', 'made', 'make', 'makes', 'many', 'may', 'might',
  'more', 'most', 'mostly', 'much', 'must', 'near', 'need', 'needs', 'never', 'new', 'next',
  'non', 'not', 'nothing', 'now', 'number', 'off', 'often', 'old', 'once', 'one', 'only',
  'other', 'others', 'our', 'ours', 'out', 'over', 'own', 'part', 'parts', 'per', 'perhaps',
  'place', 'point', 'possible', 'present', 'provide', 'provides', 'put', 'rather', 'really',
  'same', 'say', 'says', 'second', 'see', 'seen', 'several', 'shall', 'she', 'should', 'show',
  'shown', 'shows', 'since', 'small', 'some', 'something', 'sometimes', 'soon', 'still',
  'such', 'take', 'taken', 'takes', 'than', 'that', 'the', 'their', 'theirs', 'them',
  'themselves', 'then', 'there', 'therefore', 'these', 'they', 'thing', 'things', 'think',
  'this', 'those', 'though', 'three', 'through', 'thus', 'time', 'times', 'today', 'together',
  'too', 'toward', 'two', 'under', 'until', 'upon', 'use', 'used', 'uses', 'using', 'very',
  'want', 'was', 'way', 'ways', 'well', 'were', 'what', 'when', 'where', 'whereas', 'whether',
  'which', 'while', 'who', 'whole', 'whom', 'whose', 'why', 'will', 'with', 'within',
  'without', 'work', 'works', 'would', 'year', 'years', 'yet', 'you', 'your', 'yours',
  'also', 'called', 'example', 'examples', 'form', 'forms', 'general', 'help', 'helps',
  'instead', 'kind', 'less', 'main', 'means', 'move', 'much', 'note', 'page', 'section',
  'chapter', 'figure', 'table', 'study', 'based', 'allow', 'allows', 'common', 'different',
]);

function capitalize(word: string): string {
  if (!word) return word;
  return word.charAt(0).toUpperCase() + word.slice(1);
}

function cleanText(raw: string): string {
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function splitSentences(raw: string): string[] {
  const normalized = cleanText(raw).replace(/\n+/g, ' ');
  return normalized
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 35 && s.length <= 360 && /[a-zA-Z]{3,}/.test(s));
}

export function extractKeywords(
  raw: string,
  limit = 16,
): { term: string; count: number }[] {
  const tokens = raw
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .map((w) => w.replace(/^-+|-+$/g, ''))
    .filter((w) => w.length >= 4 && !STOP_WORDS.has(w) && !/^\d+$/.test(w));

  const counts = new Map<string, number>();
  for (const token of tokens) {
    counts.set(token, (counts.get(token) ?? 0) + 1);
  }

  return Array.from(counts.entries())
    .map(([term, count]) => ({ term, count }))
    .sort((a, b) => b.count - a.count || b.term.length - a.term.length)
    .slice(0, limit);
}

function scoreSentence(sentence: string, keywordWeights: Map<string, number>): number {
  const lower = sentence.toLowerCase();
  let score = 0;
  for (const [term, weight] of keywordWeights.entries()) {
    if (lower.includes(term)) {
      score += weight;
    }
  }
  // Prefer clear, definition-like sentences
  if (/\b(is|are|refers to|defined as|consists of|enables|produces|controls|transforms)\b/i.test(sentence)) {
    score += 3;
  }
  // Slight bonus for medium length
  if (sentence.length >= 70 && sentence.length <= 210) {
    score += 2;
  }
  return score;
}

function deterministicShuffle<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  let s = seed + 1;
  for (let i = arr.length - 1; i > 0; i -= 1) {
    s = (s * 1664525 + 1013904223) % 4294967296;
    const j = s % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function maskTermInSentence(sentence: string, term: string): string {
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`\\b${escaped}(?:s|es|ed|ing)?\\b`, 'i');
  if (regex.test(sentence)) {
    return sentence.replace(regex, '______');
  }
  return sentence;
}

/**
 * Generates a structured study summary from extracted PDF text.
 */
export function generateSummaryFromText(rawText: string): StudySummary {
  const text = cleanText(rawText);
  const words = text.split(/\s+/).filter(Boolean);
  const sentences = splitSentences(text);
  const keywords = extractKeywords(text, 12);
  const weights = new Map(keywords.map((k) => [k.term, k.count]));

  const ranked = [...sentences]
    .map((sentence, idx) => ({ sentence, idx, score: scoreSentence(sentence, weights) }))
    .sort((a, b) => b.score - a.score);

  const selected = ranked
    .slice(0, 6)
    .sort((a, b) => a.idx - b.idx)
    .map((item) => item.sentence);

  const overview =
    selected.slice(0, 2).join(' ') ||
    text.slice(0, 260) + (text.length > 260 ? '...' : '');

  const keyPoints =
    selected.length > 0
      ? selected
      : sentences.length > 0
        ? sentences.slice(0, 5)
        : [text.slice(0, 220)];

  return {
    overview,
    keyPoints,
    keywords,
    wordCount: words.length,
    sentenceCount: sentences.length,
    estimatedReadMinutes: Math.max(1, Math.ceil(words.length / 220)),
  };
}

/**
 * Generates interactive flashcards from extracted PDF text using keyword extraction.
 */
export function generateFlashcardsFromText(rawText: string, maxCards = 10): Flashcard[] {
  const sentences = splitSentences(rawText);
  const keywords = extractKeywords(rawText, Math.max(maxCards * 2, 16));
  const usedSentences = new Set<string>();
  const cards: Flashcard[] = [];

  for (const { term } of keywords) {
    if (cards.length >= maxCards) break;
    const regex = new RegExp(`\\b${term}\\b`, 'i');
    const match = sentences.find((s) => regex.test(s) && !usedSentences.has(s));
    if (!match) continue;

    usedSentences.add(match);
    cards.push({
      id: `fc-${cards.length + 1}`,
      front: `What does the text explain about "${capitalize(term)}"?`,
      back: match,
      keyword: capitalize(term),
    });
  }

  // Fallback if few unique keyword matches exist
  if (cards.length < Math.min(4, sentences.length)) {
    for (const sentence of sentences) {
      if (cards.length >= maxCards) break;
      if (usedSentences.has(sentence)) continue;
      usedSentences.add(sentence);
      const firstWords = sentence.split(/\s+/).slice(0, 5).join(' ');
      cards.push({
        id: `fc-${cards.length + 1}`,
        front: `Complete / explain this concept: "${firstWords}..."`,
        back: sentence,
        keyword: 'Key Idea',
      });
    }
  }

  return cards;
}

export interface GenerateQuizOptions {
  questionCount?: number;
  title?: string;
}

/**
 * Clean plug-in point for quiz generation!
 *
 * Currently uses simple keyword extraction + fill-in-the-blank distractors so the app
 * works completely offline and in Demo Mode without requiring any API key.
 *
 * ============================================================================
 * HOW TO PLUG IN GEMINI API LATER (Recommended: via a Supabase Edge Function):
 * ============================================================================
 *
 * ```ts
 * export async function generateQuizFromText(
 *   text: string,
 *   options: GenerateQuizOptions = {},
 * ): Promise<QuizQuestion[]> {
 *   const count = options.questionCount ?? 10;
 *   // Call your backend / Supabase Edge Function so your GEMINI_API_KEY stays secret:
 *   const res = await fetch('/api/generate-quiz', {
 *     method: 'POST',
 *     headers: { 'Content-Type': 'application/json' },
 *     body: JSON.stringify({ text: text.slice(0, 24000), questionCount: count }),
 *   });
 *   if (!res.ok) throw new Error('Gemini quiz generation failed');
 *   const data = (await res.json()) as { questions: QuizQuestion[] };
 *   return data.questions.map((q) => ({ ...q, source: 'gemini' }));
 * }
 * ```
 */
export async function generateQuizFromText(
  text: string,
  options: GenerateQuizOptions = {},
): Promise<QuizQuestion[]> {
  const targetCount = options.questionCount ?? 10;
  const sentences = splitSentences(text);
  const keywords = extractKeywords(text, 28);
  const keywordPool = keywords.map((k) => capitalize(k.term));
  const fallbackDistractors = [
    'Hypothesis',
    'Catalyst',
    'Equilibrium',
    'Variable',
    'Algorithm',
    'Structure',
    'Mechanism',
    'Protocol',
    'Framework',
    'Synthesis',
  ];

  const allTermPool = Array.from(new Set([...keywordPool, ...fallbackDistractors]));
  const questions: QuizQuestion[] = [];
  const usedSentences = new Set<string>();

  for (let i = 0; i < keywords.length && questions.length < targetCount; i += 1) {
    const rawTerm = keywords[i].term;
    const displayTerm = capitalize(rawTerm);
    const regex = new RegExp(`\\b${rawTerm}(?:s|es|ed|ing)?\\b`, 'i');
    const sentence = sentences.find((s) => regex.test(s) && !usedSentences.has(s));

    if (!sentence) continue;
    const blanked = maskTermInSentence(sentence, rawTerm);
    if (blanked === sentence) continue;

    usedSentences.add(sentence);

    const distractorCandidates = allTermPool.filter(
      (candidate) => candidate.toLowerCase() !== rawTerm.toLowerCase(),
    );
    const distractors = deterministicShuffle(distractorCandidates, i * 17 + 3).slice(0, 3);
    const rawOptions = [displayTerm, ...distractors];
    const shuffledOptions = deterministicShuffle(rawOptions, i * 31 + 11);
    const correctIndex = shuffledOptions.indexOf(displayTerm);

    questions.push({
      id: `q-${questions.length + 1}`,
      question: `Fill in the blank based on your PDF: "${blanked}"`,
      options: shuffledOptions,
      correctIndex,
      explanation: `The original passage states: "${sentence}"`,
      keyword: displayTerm,
      source: 'keyword',
    });
  }

  // If the PDF is short and we haven't reached 10 questions yet, generate term-recognition
  // questions from remaining keywords / sentences so the quiz always has `targetCount` items.
  let padIdx = 0;
  while (questions.length < targetCount && keywords.length > 0) {
    const keywordObj = keywords[padIdx % keywords.length];
    const displayTerm = capitalize(keywordObj.term);
    const count = keywordObj.count;
    const distractorCandidates = allTermPool.filter(
      (c) => c.toLowerCase() !== keywordObj.term.toLowerCase(),
    );

    if (padIdx % 2 === 0 && sentences.length > 0) {
      const sentence = sentences[padIdx % sentences.length];
      const blanked = maskTermInSentence(sentence, keywordObj.term);
      const distractors = deterministicShuffle(distractorCandidates, padIdx * 19 + 5).slice(0, 3);
      const shuffledOptions = deterministicShuffle([displayTerm, ...distractors], padIdx * 23 + 7);
      const hasBlank = blanked !== sentence;

      questions.push({
        id: `q-${questions.length + 1}`,
        question: hasBlank
          ? `Which key term best completes this excerpt? "${blanked}"`
          : `Which concept appears ${count} time${count === 1 ? '' : 's'} as a core topic in this document?`,
        options: shuffledOptions,
        correctIndex: shuffledOptions.indexOf(displayTerm),
        explanation: hasBlank
          ? `Source sentence: "${sentence}"`
          : `"${displayTerm}" is one of the highest-frequency key terms extracted from your PDF (${count} occurrences).`,
        keyword: displayTerm,
        source: 'keyword',
      });
    } else {
      const distractors = deterministicShuffle(distractorCandidates, padIdx * 13 + 9).slice(0, 3);
      const shuffledOptions = deterministicShuffle([displayTerm, ...distractors], padIdx * 29 + 1);

      questions.push({
        id: `q-${questions.length + 1}`,
        question: `Which of these terms is a recurring study focus (${count} mention${count === 1 ? '' : 's'}) in this PDF?`,
        options: shuffledOptions,
        correctIndex: shuffledOptions.indexOf(displayTerm),
        explanation: `Keyword extraction found "${displayTerm}" ${count} time${count === 1 ? '' : 's'} in the document text.`,
        keyword: displayTerm,
        source: 'keyword',
      });
    }

    padIdx += 1;
    if (padIdx > targetCount * 3) break;
  }

  return questions;
}

export const SAMPLE_STUDY_TITLE = 'Introduction to Cellular Respiration & Energy';
export const SAMPLE_STUDY_TEXT = `Cellular respiration is the metabolic process by which cells convert biochemical energy from nutrients into adenosine triphosphate, commonly known as ATP. During cellular respiration, glucose molecules are systematically broken down in the presence of oxygen to release usable cellular energy, carbon dioxide, and water.

Glycolysis is the first stage of cellular respiration and takes place inside the cytoplasm of both prokaryotic and eukaryotic cells. In glycolysis, a single six-carbon glucose molecule is split into two three-carbon molecules called pyruvate. This pathway produces a net gain of two ATP molecules and two high-energy electron carriers known as NADH without requiring oxygen.

Following glycolysis, pyruvate enters the mitochondria where it undergoes pyruvate oxidation and fuels the citric acid cycle. The citric acid cycle, also called the Krebs cycle, completes the breakdown of glucose derivatives into carbon dioxide. Throughout the citric acid cycle, mitochondria generate additional NADH, FADH2, and a small amount of ATP directly through substrate-level phosphorylation.

The final stage of aerobic cellular respiration is oxidative phosphorylation, which occurs along the inner membrane of the mitochondria. Electrons carried by NADH and FADH2 pass through the electron transport chain, releasing energy that pumps protons across the membrane. This proton gradient drives the enzyme ATP synthase to produce the majority of cellular ATP, typically between twenty-eight and thirty-two ATP molecules per glucose molecule.

Oxygen plays a vital role as the final electron acceptor at the end of the electron transport chain. Without adequate oxygen, cells switch to fermentation pathways to regenerate NAD+ so glycolysis can continue producing minimal ATP. Lactic acid fermentation occurs in human muscle cells during intense exercise, whereas alcoholic fermentation occurs in yeast during baking and brewing.

Temperature, enzyme availability, and substrate concentration directly regulate the rate of cellular respiration inside living organisms. Homeostasis depends on carefully balancing ATP production with cellular energy demand so tissues can maintain active transport, biosynthesis, and mechanical movement. Understanding mitochondrial metabolism helps researchers study metabolic disorders, athletic endurance, and aging across biology and medicine.`;
