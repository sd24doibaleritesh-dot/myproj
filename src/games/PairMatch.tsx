import { useEffect, useMemo, useRef, useState } from 'react';
import { CircleHelp as HelpCircle, Lightbulb, Minus, Plus } from 'lucide-react';
import { chime, say, shuffle, type GamePlayProps } from './types';

type PairDef = [id: string, emojiA: string, nameA: string, emojiB: string, nameB: string];

const pairBank: PairDef[] = [
  ['cat', '🐱', 'cat', '🐈', 'kitten'], ['dog', '🐶', 'dog', '🐕', 'puppy'],
  ['horse', '🐴', 'horse', '🦄', 'foal'], ['cow', '🐮', 'cow', '🐄', 'calf'],
  ['sheep', '🐑', 'sheep', '🐐', 'lamb'], ['duck', '🐤', 'duck', '🦆', 'duckling'],
  ['chicken', '🐣', 'chicken', '🐔', 'chick'], ['pig', '🐷', 'pig', '🐖', 'piglet'],
  ['bear', '🧸', 'bear', '🐻', 'teddy'], ['rabbit', '🐰', 'rabbit', '🥕', 'carrot'],
  ['mouse', '🐭', 'mouse', '🧀', 'cheese'], ['squirrel', '🐿️', 'squirrel', '🌰', 'acorn'],
  ['bread', '🍞', 'bread', '🧈', 'butter'], ['cookie', '🍪', 'cookie', '🥛', 'milk'],
  ['key', '🔑', 'key', '🔒', 'lock'], ['pencil', '✏️', 'pencil', '📄', 'paper'],
  ['book', '📖', 'book', '👓', 'glasses'], ['umbrella', '☂️', 'umbrella', '🌧️', 'rain'],
  ['moon', '🌙', 'moon', '⭐', 'stars'], ['sun', '☀️', 'sun', '☁️', 'cloud'],
  ['flower', '🌸', 'flower', '🐝', 'bee'], ['fish', '🐠', 'fish', '🫧', 'bubbles'],
  ['cake', '🎂', 'cake', '🕯️', 'candle'], ['gift', '🎁', 'gift', '🎀', 'ribbon'],
  ['ball', '⚽', 'ball', '🧤', 'glove'], ['hat', '🎩', 'hat', '🧣', 'scarf'],
  ['sock', '🧦', 'sock', '👟', 'shoe'], ['tooth', '🦷', 'tooth', '🪥', 'toothbrush'],
  ['bowl', '🥣', 'bowl', '🥄', 'spoon'], ['boat', '⛵', 'boat', '🌊', 'waves'],
  ['map', '🗺️', 'map', '🧭', 'compass'], ['camera', '📷', 'camera', '🖼️', 'picture'],
  ['letter', '✉️', 'letter', '📮', 'mailbox'], ['egg', '🥚', 'egg', '🧺', 'basket'],
  ['apple', '🍎', 'apple', '🌳', 'tree'], ['drum', '🥁', 'drum', '🎵', 'music'],
  ['paint', '🎨', 'paints', '🖌️', 'brush'], ['soap', '🧼', 'soap', '🛁', 'bathtub'],
  ['snowman', '⛄', 'snowman', '❄️', 'snow'], ['shades', '🕶️', 'sunglasses', '🌞', 'sunshine'],
  ['crown', '👑', 'crown', '🏰', 'castle'], ['needle', '🪡', 'needle', '🧵', 'thread'],
  ['bike', '🚲', 'bicycle', '⛑️', 'helmet'], ['milk', '🥛', 'milk', '🍯', 'honey'],
];

const MAX_LEVEL = 30;
const LEVEL_KEY = 'pairmatch-level';

function levelToSize(level: number) { return 3 + Math.floor(((level - 1) * 6) / 29); }

type Card = { pair: string; label: string; match: string; key: string };

function buildDeck(level: number): Card[] {
  const size = levelToSize(level);
  const cells = size * size;
  const chosen = shuffle(pairBank).slice(0, Math.floor(cells / 2));
  const cards: Card[] = chosen.flatMap((pair) => [
    { pair: pair[0], label: pair[1], match: pair[4], key: pair[0] + '-a' },
    { pair: pair[0], label: pair[3], match: pair[2], key: pair[0] + '-b' },
  ]);
  if (cells % 2 === 1) cards.push({ pair: 'sunshine', label: '☀️', match: 'a free smile', key: 'sunshine' });
  return shuffle(cards);
}

function storedLevel(fallback: number) {
  try {
    const stored = Number(localStorage.getItem(LEVEL_KEY));
    if (stored >= 1 && stored <= MAX_LEVEL) return stored;
  } catch { /* storage unavailable */ }
  return fallback;
}

export default function PairMatch({ difficulty, onStats, onFinish }: GamePlayProps) {
  const [level, setLevel] = useState(() => storedLevel(difficulty === 2 ? 11 : difficulty === 3 ? 21 : 1));
  const [deckSeed, setDeckSeed] = useState(0);
  const size = levelToSize(level);
  const pairCount = Math.floor((size * size) / 2);
  const cards = useMemo(() => buildDeck(level), [level, deckSeed]);
  const [open, setOpen] = useState<string[]>([]);
  const [done, setDone] = useState<string[]>([]);
  const [wrong, setWrong] = useState<string[]>([]);
  const stats = useRef({ attempts: 0, correct: 0, hints: 0 });
  const [peeking, setPeeking] = useState(true);

  useEffect(() => {
    setPeeking(true);
    const timer = setTimeout(() => setPeeking(false), Math.min(4200, 1800 + pairCount * 130));
    return () => clearTimeout(timer);
  }, [pairCount, deckSeed]);

  function goToLevel(next: number) {
    const clamped = Math.max(1, Math.min(MAX_LEVEL, next));
    try { localStorage.setItem(LEVEL_KEY, String(clamped)); } catch { /* storage unavailable */ }
    setLevel(clamped);
    setDeckSeed((seed) => seed + 1);
    setOpen([]); setDone([]); setWrong([]);
    stats.current = { attempts: 0, correct: 0, hints: 0 };
    onStats(stats.current);
  }

  function pick(cardKey: string, pair: string) {
    if (peeking || open.includes(cardKey) || done.includes(pair) || open.length === 2) return;
    if (pair === 'sunshine') { setDone((current) => [...current, 'sunshine']); chime(true); say('Sunshine!'); return; }
    const next = [...open, cardKey];
    setOpen(next);
    if (next.length === 2) {
      stats.current.attempts++;
      const [first, second] = next;
      if (first.split('-')[0] === second.split('-')[0]) {
        stats.current.correct++;
        setDone((current) => {
          const updated = [...current, pair];
          const matched = updated.filter((item) => item !== 'sunshine').length;
          if (matched === pairCount) { onStats(stats.current); onFinish(pairCount * 20 + (updated.includes('sunshine') ? 10 : 0)); }
          return updated;
        });
        setOpen([]);
        chime(true);
      } else {
        chime(false);
        setWrong(next);
        setTimeout(() => { setOpen([]); setWrong([]); }, 900);
      }
      onStats(stats.current);
    }
  }

  function hint() {
    stats.current.hints++;
    const remaining = cards.filter((card) => !done.includes(card.pair));
    if (remaining.length < 2) return;
    const match = remaining.find((card) => card.pair !== 'sunshine' && remaining.some((other) => other !== card && other.pair === card.pair));
    if (match) { setPeeking(false); setOpen([match.key]); say('Look for ' + match.match); }
    onStats(stats.current);
  }

  return <div className="play-body">
    <div className="level-picker">
      <button onClick={() => goToLevel(level - 1)} disabled={level === 1} aria-label="Previous level"><Minus size={15} /></button>
      <strong>Level {level} of {MAX_LEVEL}<small>· {size}×{size} board</small></strong>
      <button onClick={() => goToLevel(level + 1)} disabled={level === MAX_LEVEL} aria-label="Next level"><Plus size={15} /></button>
    </div>
    <p className="play-hint">Tap two cards that belong together{peeking ? ' — remember where they are!' : ''}.</p>
    <div className={'pair-grid' + (size >= 7 ? ' dense' : size >= 5 ? ' mid' : '')} style={{ gridTemplateColumns: 'repeat(' + size + ',1fr)' }}>
      {cards.map((card) => {
        const shown = peeking || open.includes(card.key) || done.includes(card.pair);
        return <button key={card.key} className={'flip-card' + (card.pair === 'sunshine' ? ' sun-card' : '') + (shown ? ' shown' : '') + (wrong.includes(card.key) ? ' wrong' : '') + (done.includes(card.pair) ? ' matched' : '')} onClick={() => pick(card.key, card.pair)}>
          <span className="flip-inner">
            <span className="flip-front">?</span>
            <span className="flip-back"><big>{card.label}</big><small>{card.match === card.label ? card.pair : card.match}</small></span>
          </span>
        </button>;
      })}
    </div>
    <div className="play-actions">
      <button className="chip-button" onClick={hint}><Lightbulb size={15} /> Hint</button>
      <button className="chip-button ghost" onClick={() => say('Match each picture with the one that belongs together.')}><HelpCircle size={15} /> Read instructions</button>
    </div>
  </div>;
}
