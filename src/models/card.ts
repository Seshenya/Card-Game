import {
  symbolAllowed,
  detailedLog,
  MIN_CARD_VALUE,
  MAX_CARD_VALUE,
} from "../config";

export class Card {
  static readonly SUITS: string[] = ["Hearts", "Spades", "Clubs", "Diamonds"];
  static readonly MAX_VALUE = MAX_CARD_VALUE;
  static readonly MIN_VALUE = MIN_CARD_VALUE;

  private value: number;
  private symbolId?: number | undefined;
  private isFaceUp: boolean; 

  constructor(value: number, symbolId?: number) {
    if (value < Card.MIN_VALUE || value > Card.MAX_VALUE || !Number.isInteger(value)) {
      throw new Error(`Invalid card value: ${value}`);
    }

    this.value = value;
    this.isFaceUp = false; // Cards are face down by default

    if (symbolAllowed && symbolId !== undefined) {
      if (symbolId < 0 || symbolId >= Card.SUITS.length) {
        throw new Error(`Invalid symbol ID: ${symbolId}`);
      }
      this.symbolId = symbolId;
    } else {
      this.symbolId = undefined;
    }
  }

  getValue(): number {
    return this.value;
  }

  getSymbolId(): number | undefined {
    return this.symbolId;
  }

  isRevealed(): boolean {
    return this.isFaceUp;
  }

  flip(): void {
    this.isFaceUp = !this.isFaceUp;
  }

  reveal(): void {
    this.isFaceUp = true;
  }

  conceal(): void {
    this.isFaceUp = false;
  }

  toString(): string {
    if (!detailedLog) {
      return `${this.value}`;
    }

    if (symbolAllowed && this.symbolId !== undefined) {
      const suit = Card.SUITS[this.symbolId];
      return `${this.value} (${suit})`;
    }

    return `${this.value}`;
  }
}
