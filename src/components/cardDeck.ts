/*
 * The 32 Skat cards as real pictures of the French (international) deck: public-domain (CC0)
 * designs by Adrian Kennard (https://www.me.uk/cards/) via @letele/playing-cards.
 * Loaded as a separate chunk (see CardImage), only these 32 cards are bundled.
 */
import {
  C7,
  C8,
  C9,
  C10,
  Cj,
  Cq,
  Ck,
  Ca,
  S7,
  S8,
  S9,
  S10,
  Sj,
  Sq,
  Sk,
  Sa,
  H7,
  H8,
  H9,
  H10,
  Hj,
  Hq,
  Hk,
  Ha,
  D7,
  D8,
  D9,
  D10,
  Dj,
  Dq,
  Dk,
  Da,
} from '@letele/playing-cards';

export const deck = { C7, C8, C9, C10, Cj, Cq, Ck, Ca, S7, S8, S9, S10, Sj, Sq, Sk, Sa, H7, H8, H9, H10, Hj, Hq, Hk, Ha, D7, D8, D9, D10, Dj, Dq, Dk, Da };
export type CardDeck = typeof deck;
