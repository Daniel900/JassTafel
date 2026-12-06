/**
 * Types for @letele/playing-cards (CC0 card designs by Adrian Kennard, https://www.me.uk/cards/).
 * Each export is a React SVG component named <suit><rank>: suit C/D/H/S, rank 2–10, a, j, q, k.
 */
declare module '@letele/playing-cards' {
  import type { ComponentType, SVGProps } from 'react';

  type CardComponent = ComponentType<SVGProps<SVGSVGElement> & { title?: string; titleId?: string }>;
  type Suit = 'C' | 'D' | 'H' | 'S';
  type Rank = '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'a' | 'j' | 'q' | 'k';

  type Name = `${Suit}${Rank}`;
  const cards: { [K in Name]: CardComponent };
  export const C7: CardComponent, C8: CardComponent, C9: CardComponent, C10: CardComponent,
    Cj: CardComponent, Cq: CardComponent, Ck: CardComponent, Ca: CardComponent;
  export const S7: CardComponent, S8: CardComponent, S9: CardComponent, S10: CardComponent,
    Sj: CardComponent, Sq: CardComponent, Sk: CardComponent, Sa: CardComponent;
  export const H7: CardComponent, H8: CardComponent, H9: CardComponent, H10: CardComponent,
    Hj: CardComponent, Hq: CardComponent, Hk: CardComponent, Ha: CardComponent;
  export const D7: CardComponent, D8: CardComponent, D9: CardComponent, D10: CardComponent,
    Dj: CardComponent, Dq: CardComponent, Dk: CardComponent, Da: CardComponent;
  export type { Name };
  export default cards;
}
