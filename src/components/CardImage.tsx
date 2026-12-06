import { useEffect, useState } from 'react';
import { type Card, type Rank, type Suit, RANK_NAMES, SUIT_NAMES } from '../domain/cards';
import type { CardDeck } from './cardDeck';

/*
 * Skat names map to the French deck: Kreuz = Clubs, Pik = Spades, Herz = Hearts, Karo = Diamonds,
 * Bauer = Jack (Bube), Dame = Queen, König = King, Ass = Ace.
 */
const SUIT_CODE: Record<Suit, 'C' | 'S' | 'H' | 'D'> = { kreuz: 'C', pik: 'S', herz: 'H', karo: 'D' };
const RANK_CODE: Record<Rank, '7' | '8' | '9' | '10' | 'j' | 'q' | 'k' | 'a'> = {
  '7': '7',
  '8': '8',
  '9': '9',
  '10': '10',
  B: 'j',
  D: 'q',
  K: 'k',
  A: 'a',
};

/** Name of the card picture for a card, e.g. Herz Dame → "Hq". */
export const cardPictureName = (card: Card) => `${SUIT_CODE[card.suit]}${RANK_CODE[card.rank]}` as keyof CardDeck;

// The pictures are big (detailed figure cards), so they are loaded separately from the board.
let loadedDeck: CardDeck | null = null;
let loading: Promise<CardDeck> | null = null;

/** Starts loading the card pictures (called once after the app has started). */
export function preloadCardPictures(): Promise<CardDeck> {
  loading ??= import('./cardDeck').then((m) => (loadedDeck = m.deck));
  return loading;
}

function useCardDeck(): CardDeck | null {
  const [deck, setDeck] = useState(loadedDeck);
  useEffect(() => {
    if (deck) return;
    let active = true;
    preloadCardPictures().then((d) => active && setDeck(d));
    return () => {
      active = false;
    };
  }, [deck]);
  return deck;
}

/*
 * The card files show the English corner letters J (Jack) and Q (Queen). A German Skat deck with
 * French suits reads B (Bauer/Bube) and D (Dame), so these two letters are painted over and redrawn
 * in the same style (stroke in suit colour, same position as in the card files).
 */
const SKAT_INDEX: Partial<Record<Rank, string>> = {
  // B: stem with two bowls
  B: 'M-230 0H10A180 200 0 0 0 10-400H-230V400H30A200 200 0 0 0 30 0H-230',
  // D: stem with one big bowl
  D: 'M-225-400H-25A250 400 0 0 1-25 400H-225Z',
};

function SkatIndex({ path, color }: { path: string; color: string }) {
  return (
    <>
      {/* cover the English letter of the card file */}
      <rect x={-116} y={-158} width={33.4} height={36} fill="#fff" />
      <svg x={-114.4} y={-156} width={32} height={32} viewBox="-500 -500 1000 1000" preserveAspectRatio="xMinYMid">
        <path d={path} stroke={color} strokeWidth={80} strokeLinecap="square" strokeMiterlimit={1.5} fill="none" />
      </svg>
    </>
  );
}

interface Props {
  card: Card;
  width?: number;
  className?: string;
}

/** A playing card as a real card picture (width : height = 5 : 7). */
export function CardImage({ card, width = 56, className }: Props) {
  const deck = useCardDeck();
  const label = `${SUIT_NAMES[card.suit]} ${RANK_NAMES[card.rank]}`;
  const height = (width * 7) / 5;
  const classes = `card-picture${className ? ` ${className}` : ''}`;
  if (!deck) {
    // plain card outline until the pictures are loaded (usually only for a moment after start)
    return <span role="img" aria-label={label} className={`${classes} card-picture--loading`} style={{ width, height }} />;
  }
  const Picture = deck[cardPictureName(card)];
  const skatIndex = SKAT_INDEX[card.rank];
  if (!skatIndex) {
    return <Picture role="img" aria-label={label} className={classes} width={width} height={height} focusable="false" />;
  }
  const color = card.suit === 'herz' || card.suit === 'karo' ? 'red' : 'black';
  return (
    <svg role="img" aria-label={label} className={classes} width={width} height={height} viewBox="-120 -168 240 336" focusable="false">
      <Picture x={-120} y={-168} width={240} height={336} aria-hidden="true" />
      <SkatIndex path={skatIndex} color={color} />
      <g transform="rotate(180)">
        <SkatIndex path={skatIndex} color={color} />
      </g>
    </svg>
  );
}

/** Several cards fanned out, used as image for a meld type. */
export function CardFan({ cards, width = 34 }: { cards: Card[]; width?: number }) {
  const overlap = width * 0.45;
  return (
    <span className="card-fan" style={{ width: width + (cards.length - 1) * overlap, height: (width * 7) / 5 }}>
      {cards.map((c, i) => (
        <span key={`${c.suit}-${c.rank}`} className="card-fan__card" style={{ left: i * overlap }}>
          <CardImage card={c} width={width} />
        </span>
      ))}
    </span>
  );
}
