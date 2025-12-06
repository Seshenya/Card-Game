import { Card } from "./card";
import { shuffle } from "../utils/shuffle";
import { symbolAllowed } from "../config";

export type CardRange = {
  start: number;
  end: number;
};

export class Deck {
  private cards: Card[] = [];
  private range: CardRange;

  constructor(range?: CardRange) {
    this.range = this.validateRange(range);
    this.generateStandardDeck();
  }

  private validateRange(range?: CardRange): CardRange {
    const DEFAULT: CardRange = { start: Card.MIN_VALUE, end: Card.MAX_VALUE };  // Default range 1–10

    if (!range) return DEFAULT;

    const { start, end } = range;

    if (
      !Number.isInteger(start) ||
      !Number.isInteger(end) ||
      start < Card.MIN_VALUE ||
      end > Card.MAX_VALUE ||
      start > end
    ) {
      throw new Error(`Invalid card range: ${start}-${end}`);
    }

    return range;
  }

  getCards(): Card[] {
    return this.cards;
  }

  shuffleDeck(): void {
    shuffle(this.cards);
  }

  generateStandardDeck() {
    this.cards = [];

    for (
      let cardNumber = this.range.start;
      cardNumber <= this.range.end;
      cardNumber++
    ) {
      if (symbolAllowed) {
        for (let symbolId = 0; symbolId < Card.SUITS.length; symbolId++) {
          this.cards.push(new Card(cardNumber, symbolId));
        }
      } else {
        // generate 4 identical cards without symbols
        for (let i = 0; i < Card.SUITS.length; i++) {
          this.cards.push(new Card(cardNumber));
        }
      }
    }
  }
}
