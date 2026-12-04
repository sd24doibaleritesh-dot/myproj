import { useEffect, useRef, useState } from 'react';
import { CircleHelp as HelpCircle, Lightbulb } from 'lucide-react';
import { chime, say, shuffle, type GamePlayProps } from './types';

const pairs = [
  ['cat', '🐱', 'kitten', '🐈'], ['dog', '🐶', 'puppy', '🐕'], ['horse', '🐴', 'foal', '🦄'],
  ['sheep', '🐑', 'lamb', '🐐'], ['cow', '🐮', 'calf', '🐄'], ['duck', '🦆', 'duckling', '🐤'],
];

export default function PairMatch({ difficulty, onStats, onFinish }: GamePlayProps) {
  const pairCount = difficulty === 1 ? 2 : difficulty === 2 ? 4 : 6;
  const [cards] = useState(() => shuffle(shuffle(pairs).slice(0, pairCount).flatMap((pair) => [
    { pair: pair[0], label: pair[1], match: pair[2], key: pair[0] + '-a' },
    { pair: pair[0], label: pair[3], match: pair[1], key: pair[0] + '-b' },
  ])));
  const [open, setOpen] = useState<string[]>([]);
  const [done, setDone] = useState<string[]>([]);
  const [wrong, setWrong] = useState<string[]>([]);
  const stats = useRef({ attempts: 0, correct: 0, hints: 0 });
  const [peeking, setPeeking] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setPeeking(false), pairCount > 2 ? 3200 : 2200);
    return () => clearTimeout(timer);
  }, [pairCount]);

  function pick(cardKey: string, pair: string) {
    if (peeking || open.includes(cardKey) || done.includes(pair) || open.length === 2) return;
    const next = [...open, cardKey];
    setOpen(next);
    if (next.length === 2) {
      stats.current.attempts++;
      const [first, second] = next;
      if (first.split('-')[0] === second.split('-')[0]) {
        stats.current.correct++;
        setDone((current) => [...current, pair]);
        setOpen([]);
        chime(true);
        if (done.length + 1 === pairCount) {
          onStats(stats.current);
          onFinish(pairCount * 20);
        }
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
    const match = remaining.find((card) => remaining.some((other) => other !== card && other.pair === card.pair));
    if (match) { setPeeking(false); setOpen([match.key]); say('Look for ' + match.match); }
    onStats(stats.current);
  }

  return <div className="play-body">
    <p className="play-hint">Tap two cards that belong together{peeking ? ' — remember where they are!' : ''}.</p>
    <div className={'pair-grid pairs-' + pairCount}>
      {cards.map((card) => {
        const shown = peeking || open.includes(card.key) || done.includes(card.pair);
        return <button key={card.key} className={'flip-card' + (shown ? ' shown' : '') + (wrong.includes(card.key) ? ' wrong' : '') + (done.includes(card.pair) ? ' matched' : '')} onClick={() => pick(card.key, card.pair)}>
          <span className="flip-inner">
            <span className="flip-front">?</span>
            <span className="flip-back"><big>{card.label}</big><small>{card.match === card.label ? card.pair : card.match}</small></span>
          </span>
        </button>;
      })}
    </div>
    <div className="play-actions">
      <button className="chip-button" onClick={hint}><Lightbulb size={15} /> Hint</button>
      <button className="chip-button ghost" onClick={() => say('Match each animal with its baby.')}><HelpCircle size={15} /> Read instructions</button>
    </div>
  </div>;
}
