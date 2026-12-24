import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import type { Flashcard } from '../../types';

interface FlashcardsTabProps {
  cards: Flashcard[];
}

export const FlashcardsTab: React.FC<FlashcardsTabProps> = ({ cards }) => {
  const [deck, setDeck] = useState<Flashcard[]>(cards);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [knownIds, setKnownIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    setDeck(cards);
    setIndex(0);
    setFlipped(false);
    setKnownIds(new Set());
  }, [cards]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.code === 'ArrowRight') {
        setFlipped(false);
        setIndex((i) => Math.min(deck.length - 1, i + 1));
      } else if (e.code === 'ArrowLeft') {
        setFlipped(false);
        setIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [deck.length]);

  if (deck.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-card">
        <p className="text-slate-600">No flashcards could be generated from this PDF text.</p>
      </div>
    );
  }

  const current = deck[index];
  const isKnown = knownIds.has(current.id);
  const masteryPct = Math.round((knownIds.size / deck.length) * 100);

  const toggleKnown = () => {
    setKnownIds((prev) => {
      const next = new Set(prev);
      if (next.has(current.id)) next.delete(current.id);
      else next.add(current.id);
      return next;
    });
  };

  const handleShuffle = () => {
    const copy = [...deck];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    setDeck(copy);
    setIndex(0);
    setFlipped(false);
  };

  const handleReset = () => {
    setDeck(cards);
    setIndex(0);
    setFlipped(false);
    setKnownIds(new Set());
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Progress Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-900">
            Card {index + 1} of {deck.length}
          </p>
          <p className="text-xs text-slate-500">
            {knownIds.size} mastered ({masteryPct}%) · Press Space to flip, ← / → to navigate
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleShuffle}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Shuffle className="h-3.5 w-3.5" />
            Shuffle
          </button>
          <button
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
        <div
          className="h-full rounded-full bg-emerald-500 transition-all duration-300"
          style={{ width: `${masteryPct}%` }}
        />
      </div>

      {/* 3D Flip Card */}
      <div className="perspective-1000">
        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          className="relative h-72 w-full cursor-pointer text-left transition-transform duration-500 transform-style-3d focus:outline-none"
          style={{ transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}
        >
          {/* Front */}
          <div className="absolute inset-0 flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-8 shadow-card-hover backface-hidden">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                <Sparkles className="h-3.5 w-3.5" />
                {current.keyword}
              </span>
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Question · Tap to flip
              </span>
            </div>
            <p className="text-center text-xl font-bold leading-snug text-slate-900">
              {current.front}
            </p>
            <div className="text-center text-xs font-medium text-slate-400">
              Click anywhere on the card to reveal the answer
            </div>
          </div>

          {/* Back */}
          <div className="absolute inset-0 flex flex-col justify-between rounded-3xl border border-brand-200 bg-gradient-to-br from-brand-600 to-violet-700 p-8 text-white shadow-card-hover backface-hidden rotate-y-180">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white">
                {current.keyword}
              </span>
              <span className="text-xs font-semibold uppercase tracking-wide text-white/75">
                Answer
              </span>
            </div>
            <p className="text-center text-base sm:text-lg leading-relaxed font-medium text-white">
              {current.back}
            </p>
            <div className="text-center text-xs font-medium text-white/70">
              Click to flip back
            </div>
          </div>
        </button>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => {
            setFlipped(false);
            setIndex((i) => Math.max(0, i - 1));
          }}
          disabled={index === 0}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" />
          Previous
        </button>

        <button
          onClick={toggleKnown}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
            isKnown
              ? 'bg-emerald-600 text-white hover:bg-emerald-700'
              : 'border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
          }`}
        >
          <CheckCircle2 className="h-4 w-4" />
          {isKnown ? 'Mastered' : 'Mark as mastered'}
        </button>

        <button
          onClick={() => {
            setFlipped(false);
            setIndex((i) => Math.min(deck.length - 1, i + 1));
          }}
          disabled={index === deck.length - 1}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
